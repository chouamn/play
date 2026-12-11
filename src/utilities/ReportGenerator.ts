import fs from 'fs';
import { execFileSync } from 'child_process';
import { pathToFileURL } from 'url';
import { chromium } from '@playwright/test';
import { ConfigReader } from './ConfigReader';

/**
 * ReportGenerator
 * ---------------
 * Builds the team's test report from Cucumber's JSON results:
 *   reports/ISR_Test_Report.html  – light, interactive (filters), for the team
 *   reports/ISR_Test_Report.pdf   – light, every scenario open, no filters, for printing and evidence
 *
 * The team never edits this file. It is run by RunTests.ts after every test run,
 * or by hand with: npm run report
 */

export const JSON_REPORT = 'reports/cucumber-report.json';
export const HTML_REPORT = 'reports/ISR_Test_Report.html';
export const PDF_REPORT = 'reports/ISR_Test_Report.pdf';
const LOGO_FILE = 'resources/assets/census-logo.svg';
const TRACE_DIR = 'reports/traces';
const REPORT_TITLE = 'ISR 2027 · UI Test Report';
const CONFIDENTIALITY = 'Internal: contains UAT test data. Do not share outside the team.';

// ConfigReader always loads resources/environment/.env.uat, so every run is a UAT run.
// If ConfigReader ever loads another environment file, change this value with it.
const ENVIRONMENT = 'UAT (.env.uat)';

// Scenarios with one of these tags that fail are "known failures", not unexpected failures.
const KNOWN_FAILURE_TAGS = ['@known-failure', '@pending-locator'];
// Language: @spanish means ES. Every other scenario counts as EN (there is no @english tag).
const SPANISH_TAG = '@spanish';
// A report built more than this long after the JSON was written is flagged as built from older results.
const FRESH_LIMIT_MS = 15 * 60 * 1000;

// ---------- the shape of Cucumber's JSON report (only the parts we use) ----------
// Before/After hooks are in "steps" too, marked hidden: true.
type CucumberStep = {
  keyword: string;
  name?: string;
  hidden?: boolean;
  result: { status: string; duration?: number; error_message?: string };
  embeddings?: { mime_type: string; data: string }[];
};
type CucumberScenario = {
  type: string;
  name: string;
  tags: { name: string }[];
  steps: CucumberStep[];
};
type CucumberFeature = { name: string; uri: string; elements: CucumberScenario[] };

// ---------- one scenario, ready to show ----------
type ScenarioStatus = 'passed' | 'failed' | 'known' | 'skipped' | 'pending' | 'undefined';
type FailureType = 'assertion' | 'automation' | 'unknown' | 'none';
type Language = 'EN' | 'ES';
type HookError = { hook: string; message: string };
type TraceInfo = { file: string; path: string; state: 'matches' | 'unverified' | 'missing'; note: string };

type ScenarioResult = {
  feature: string;
  file: string;
  name: string;
  tags: string[];
  status: ScenarioStatus;
  language: Language;
  failureType: FailureType;
  steps: CucumberStep[];       // the visible steps (Given/When/Then)
  hookErrors: HookError[];     // errors from failed Before/After hooks
  screenshots: string[];       // data URLs
  durationMs: number;
  trace?: TraceInfo;           // only for failed scenarios (Hooks.ts saves traces only on failure)
};

// ---------- facts about the run and the report ----------
type GitInfo = { branch: string; commit: string; dirty: boolean };
// What RunTests.ts records about the run itself. Missing when the report is rebuilt by hand (npm run report).
export type RunDetails = {
  startedAt: Date;      // just before cucumber-js started
  selection: string;    // the command-line arguments (feature files, :line, --tags), or 'all'
};
type RunInfo = {
  details?: RunDetails;
  jsonModified: Date;   // when cucumber-report.json was last written – NOT a guaranteed run time
  generated: Date;      // when this report is built
  git: GitInfo | null;  // read when the report is built
  browser: string;      // read from .env.uat when the report is built
  headless: string;     // read from .env.uat when the report is built
};

const STATUS_LABEL: Record<ScenarioStatus, string> = {
  passed: 'PASSED',
  failed: 'FAILED',
  known: 'KNOWN FAILURE',
  skipped: 'SKIPPED',
  pending: 'PENDING',
  undefined: 'UNDEFINED',
};
const FAILURE_LABEL: Record<FailureType, string> = {
  assertion: 'ASSERTION',
  automation: 'AUTOMATION / EXECUTION',
  unknown: 'UNKNOWN',
  none: '',
};

export class ReportGenerator {
  /**
   * Builds the HTML report and then the PDF report.
   * RunTests.ts passes the tag selection of the run ('all' when no --tags was given), the time the
   * tests started and the run selection. Without them (npm run report) these are unknown, and the report says so.
   */
  static async generate(tagsRun?: string, details?: RunDetails): Promise<void> {
    const tags = tagsRun ?? 'NOT RECORDED (REPORT REBUILT BY HAND)';
    if (!fs.existsSync(JSON_REPORT)) {
      console.log(`No test results found (${JSON_REPORT}). Run the tests first.`);
      return;
    }
    // An empty or broken run can leave an empty file: show it as "no test results" instead of crashing.
    const content = fs.readFileSync(JSON_REPORT, 'utf8').trim();
    // A run that was stopped half-way can leave a cut-off file: say so clearly instead of a parser error.
    let parsed: unknown;
    try {
      parsed = content ? JSON.parse(content) : [];
    } catch {
      console.log(`${JSON_REPORT} is not valid JSON – was the run interrupted? Run the tests again.`);
      return;
    }
    const features: CucumberFeature[] = Array.isArray(parsed) ? parsed : [];

    const run: RunInfo = {
      details,
      jsonModified: fs.statSync(JSON_REPORT).mtime,
      generated: new Date(),
      git: this.gitInfo(),
      browser: this.setting('BROWSER'),
      headless: this.setting('HEADLESS'),
    };
    const scenarios = this.collectScenarios(features, run);

    const html = this.buildHtml(features, scenarios, tags, run);
    fs.writeFileSync(HTML_REPORT, html);
    console.log(`HTML report: ${HTML_REPORT}`);

    // The HTML is already written: a PDF problem (e.g. the browser cannot start) must not lose it.
    try {
      await this.buildPdf();
      console.log(`PDF report:  ${PDF_REPORT}`);
    } catch (error) {
      console.log(`PDF report could not be built (${(error as Error).message}). The HTML report is complete.`);
    }
  }

  // Turns Cucumber's JSON into one simple object per scenario.
  private static collectScenarios(features: CucumberFeature[], run: RunInfo): ScenarioResult[] {
    const results: ScenarioResult[] = [];
    for (const feature of features) {
      for (const scenario of (feature.elements ?? []).filter(e => e.type === 'scenario')) {
        const allSteps = scenario.steps ?? [];
        const visibleSteps = allSteps.filter(s => !s.hidden);
        const tags = (scenario.tags ?? []).map(t => t.name);
        const status = this.scenarioStatus(allSteps, visibleSteps, tags);
        results.push({
          feature: feature.name,
          file: feature.uri,
          name: scenario.name,
          tags,
          status,
          language: tags.includes(SPANISH_TAG) ? 'ES' : 'EN',
          failureType: status === 'failed' || status === 'known' ? this.failureType(allSteps) : 'none',
          steps: visibleSteps,
          hookErrors: this.hookErrors(allSteps, visibleSteps),
          screenshots: allSteps.flatMap(s => (s.embeddings ?? [])
            .filter(e => e.mime_type.startsWith('image/'))
            .map(e => `data:${e.mime_type};base64,${e.data}`)),
          durationMs: allSteps.reduce((sum, s) => sum + (s.result.duration ?? 0) / 1e6, 0),
        });
      }
    }

    // Traces: only failed scenarios have one (see Hooks.ts). The run's time window starts when the
    // tests started (from RunTests.ts) or, when that is not known, is estimated from the JSON time and
    // the total duration – so a trace left over from an older run is not trusted.
    const totalMs = results.reduce((sum, s) => sum + s.durationMs, 0);
    const window = {
      start: run.details
        ? run.details.startedAt.getTime() - 60 * 1000
        : run.jsonModified.getTime() - totalMs - 5 * 60 * 1000,
      end: run.jsonModified.getTime() + 60 * 1000,
    };
    const failed = results.filter(s => s.status === 'failed' || s.status === 'known');
    const fileCount = new Map<string, number>();
    failed.forEach(s => fileCount.set(this.traceFile(s.name), (fileCount.get(this.traceFile(s.name)) ?? 0) + 1));
    failed.forEach(s => { s.trace = this.traceFor(s.name, window, (fileCount.get(this.traceFile(s.name)) ?? 0) > 1); });

    return results;
  }

  // PASSED only when at least one visible step passed and nothing failed.
  // All skipped (e.g. --dry-run) is SKIPPED, never PASSED.
  private static scenarioStatus(allSteps: CucumberStep[], visibleSteps: CucumberStep[], tags: string[]): ScenarioStatus {
    const statuses = allSteps.map(s => s.result.status);
    if (statuses.some(st => st === 'failed' || st === 'ambiguous')) {
      return tags.some(t => KNOWN_FAILURE_TAGS.includes(t)) ? 'known' : 'failed';
    }
    if (statuses.includes('undefined')) return 'undefined';
    if (statuses.includes('pending')) return 'pending';
    if (visibleSteps.some(s => s.result.status === 'passed')) return 'passed';
    return 'skipped';
  }

  // Conservative: ASSERTION only for validateText's own messages. AUTOMATION / EXECUTION only for
  // a failed Before/After hook, a browser that could not be launched, or a page, context or browser
  // that was closed. Everything else is UNKNOWN.
  // Timeouts ("Timeout …ms exceeded" from a locator action or an expect) are NOT AUTOMATION:
  // an element that never appears can be a real application defect, not a test problem.
  private static failureType(allSteps: CucumberStep[]): FailureType {
    const isFailure = (s: CucumberStep) => s.result.status === 'failed' || s.result.status === 'ambiguous';
    const failedStep = allSteps.find(s => !s.hidden && isFailure(s));
    if (!failedStep) return allSteps.some(s => s.hidden && isFailure(s)) ? 'automation' : 'unknown';

    const message = failedStep.result.error_message ?? '';
    // Cucumber's error_message starts with the error name, e.g. "Error: Text or spacing on screen ..."
    if (/^(?:Error: )?(Text or spacing on screen|Bold text on screen) is different from Excel row/m.test(message)) return 'assertion';
    if (/browserType\.launch|Target page, context or browser has been closed/.test(message)) return 'automation';
    return 'unknown';
  }

  // Errors of failed Before/After hooks, so e.g. a browser that did not open is explained.
  // A message already shown on a visible step is not repeated.
  private static hookErrors(allSteps: CucumberStep[], visibleSteps: CucumberStep[]): HookError[] {
    const shown = new Set(visibleSteps.map(s => s.result.error_message).filter(Boolean));
    const errors: HookError[] = [];
    for (const step of allSteps.filter(s => s.hidden && s.result.status === 'failed')) {
      const message = step.result.error_message ?? '(the hook failed without an error message)';
      if (shown.has(message)) continue;
      shown.add(message);
      errors.push({ hook: step.keyword.trim() || 'Hook', message });
    }
    return errors;
  }

  // Same file name rule as Hooks.ts: every character that is not a letter or a number becomes "_".
  private static traceFile(scenarioName: string): string {
    return `${scenarioName.replace(/[^a-zA-Z0-9]/g, '_')}.zip`;
  }

  private static traceFor(scenarioName: string, window: { start: number; end: number }, sharedName: boolean): TraceInfo {
    const file = this.traceFile(scenarioName);
    const path = `${TRACE_DIR}/${file}`;
    if (!fs.existsSync(path)) {
      return { file, path, state: 'missing', note: 'No trace file with this scenario\'s name was found.' };
    }
    if (sharedName) {
      return { file, path, state: 'unverified', note: 'Another failed scenario has the same trace file name, so this file may belong to either.' };
    }
    const modified = fs.statSync(path).mtimeMs;
    if (modified >= window.start && modified <= window.end) {
      return { file, path, state: 'matches', note: 'The file time is inside this run\'s estimated time window.' };
    }
    return {
      file, path, state: 'unverified',
      note: `The file time (${this.formatDate(new Date(modified))}) is outside this run's estimated time window, so it may be from an older run.`,
    };
  }

  // Branch, commit and uncommitted changes at the time the report is built. Never stops the report.
  private static gitInfo(): GitInfo | null {
    try {
      const git = (args: string[]) =>
        execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
      return {
        branch: git(['rev-parse', '--abbrev-ref', 'HEAD']),
        commit: git(['rev-parse', '--short', 'HEAD']),
        dirty: git(['status', '--porcelain']) !== '',
      };
    } catch {
      return null;
    }
  }

  // A value from .env.uat, or "unavailable" – a missing setting must not stop the report.
  private static setting(key: string): string {
    try {
      return ConfigReader.get(key);
    } catch {
      return 'unavailable';
    }
  }

  // Opens the HTML report in a hidden browser and saves it as a PDF (light theme, all scenarios open).
  private static async buildPdf(): Promise<void> {
    const browser = await this.launchBrowser();
    try {
      const page = await browser.newPage();
      // pathToFileURL builds a correct file:// address on Windows too
      await page.goto(pathToFileURL(HTML_REPORT).href);
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true)));
      await page.pdf({
        path: PDF_REPORT,
        format: 'A4',
        landscape: true,
        printBackground: true,
        margin: { top: '10mm', bottom: '14mm', left: '8mm', right: '8mm' },
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate:
          '<div style="font-size:8px;width:100%;padding:0 8mm;color:#555;display:flex;justify-content:space-between">' +
          `<span>${CONFIDENTIALITY}</span>` +
          '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
      });
    } finally {
      await browser.close();
    }
  }

  // Same browser choice as Hooks.ts (chromium, chrome or edge), always hidden.
  private static async launchBrowser() {
    const browserName = this.setting('BROWSER');
    if (browserName === 'chrome') return chromium.launch({ channel: 'chrome' });
    if (browserName === 'edge') return chromium.launch({ channel: 'msedge' });
    return chromium.launch();
  }

  // ---------- HTML ----------
  private static buildHtml(features: CucumberFeature[], scenarios: ScenarioResult[], tagsRun: string, run: RunInfo): string {
    const count = (list: ScenarioResult[], status: ScenarioStatus) => list.filter(s => s.status === status).length;
    const total = scenarios.length;
    const passed = count(scenarios, 'passed');
    const failed = count(scenarios, 'failed');
    const known = count(scenarios, 'known');
    const skipped = count(scenarios, 'skipped');
    const pending = count(scenarios, 'pending');
    const undefinedCount = count(scenarios, 'undefined');
    const notRun = skipped + pending + undefinedCount;

    const steps = scenarios.flatMap(s => s.steps);
    const stepsPassed = steps.filter(s => s.result.status === 'passed').length;
    const stepsFailed = steps.filter(s => s.result.status === 'failed' || s.result.status === 'ambiguous').length;
    const passRate = total ? `${Math.round((passed / total) * 100)}%` : '—';
    const durationSec = (scenarios.reduce((sum, s) => sum + s.durationMs, 0) / 1000).toFixed(2);
    const status = this.runStatus(total, passed, failed, known, skipped, pending + undefinedCount);
    const fileCount = new Set(features.map(f => f.uri)).size;

    const logo = fs.existsSync(LOGO_FILE)
      ? `<div class="plate"><img src="data:image/svg+xml;base64,${fs.readFileSync(LOGO_FILE).toString('base64')}" alt="Logo"></div>`
      : '';

    // ----- run and report facts -----
    const ageMs = run.generated.getTime() - run.jsonModified.getTime();
    const freshness = ageMs < -60 * 1000
      ? { text: 'SOURCE JSON IS NEWER THAN THE REPORT TIME – check the computer clock', cls: 'warn' }
      : ageMs > FRESH_LIMIT_MS
        ? { text: `BUILT FROM OLDER RESULTS – the source JSON is ${this.formatAge(ageMs)} older than this report`, cls: 'warn' }
        : { text: 'BUILT RIGHT AFTER THE SOURCE JSON WAS WRITTEN', cls: 'ok' };
    const git = run.git
      ? [
        ['BRANCH (AT REPORT TIME)', this.escape(run.git.branch), ''],
        ['COMMIT (AT REPORT TIME)', this.escape(run.git.commit), ''],
        ['WORKING TREE', run.git.dirty ? 'DIRTY' : 'CLEAN', run.git.dirty ? 'warn' : ''],
      ]
      : [['GIT INFORMATION', 'UNAVAILABLE', 'warn']];
    const headless = run.headless === 'true' ? 'Headless' : run.headless === 'unavailable' ? 'Unavailable' : 'Headed';
    const meta = [
      ['ENVIRONMENT', this.escape(ENVIRONMENT), ''],
      ['BROWSER', this.escape(run.browser), ''],
      ['MODE', headless, ''],
      ['TAGS', this.escape(tagsRun), ''],
      ['RUN SELECTION', this.escape(run.details?.selection ?? 'NOT RECORDED (REPORT REBUILT BY HAND)'), ''],
      ['DURATION (SUM OF SCENARIOS)', `${durationSec} s`, ''],
      run.details
        ? ['TEST RUN DATE', `${this.formatDate(run.details.startedAt)} (start)`, '']
        : ['TEST RUN DATE', 'Unavailable', 'warn'],
      ['SOURCE JSON MODIFIED', this.formatDate(run.jsonModified), ''],
      ['REPORT GENERATED', this.formatDate(run.generated), ''],
      ['REPORT STATUS', freshness.text, freshness.cls],
      ...git,
      ['PROJECT', 'isr-2027-automation', ''],
    ].map(([label, value, cls]) => `<div><span>${label}</span><b class="${cls}">${value}</b></div>`).join('');

    // ----- features, grouped by file -----
    const uris = Array.from(new Set(features.map(f => f.uri)));
    const featureRows = uris.map(uri => {
      const feature = features.find(f => f.uri === uri);
      const list = scenarios.filter(s => s.file === uri);
      const ok = count(list, 'passed');
      const ko = count(list, 'failed');
      const kn = count(list, 'known');
      const sk = count(list, 'skipped') + count(list, 'pending') + count(list, 'undefined');
      // One segment per outcome, its width the share of the feature's scenarios (empty bar when there are none).
      const segments = ([[ok, 'ok-bg'], [ko, 'ko-bg'], [kn, 'kn-bg'], [sk, 'sk-bg']] as [number, string][])
        .filter(([value]) => value > 0 && list.length > 0)
        .map(([value, cls]) => `<span class="${cls}" style="width:${(value / list.length) * 100}%"></span>`).join('');
      return `<tr><td>${this.escape(feature?.name)}</td><td class="mono">${this.escape(uri.split(/[\\/]/).pop())}</td>` +
        `<td class="mono ok">${ok}</td><td class="mono ko">${ko}</td>` +
        `<td class="mono kn">${kn}</td><td class="mono sk">${sk}</td>` +
        `<td><div class="bar">${segments}</div></td></tr>`;
    }).join('');

    // ----- languages -----
    const languageRows = (['EN', 'ES'] as Language[]).map(language => {
      const list = scenarios.filter(s => s.language === language);
      return `<tr><td class="mono">${language}</td><td class="mono">${list.length}</td>` +
        `<td class="mono ok">${count(list, 'passed')}</td><td class="mono ko">${count(list, 'failed')}</td>` +
        `<td class="mono kn">${count(list, 'known')}</td>` +
        `<td class="mono sk">${count(list, 'skipped') + count(list, 'pending') + count(list, 'undefined')}</td></tr>`;
    }).join('');

    const scenarioSection = total
      ? this.filterBar(scenarios) + scenarios.map(s => this.scenarioCard(s)).join('')
      : '<p class="none">No scenarios in the results.</p>';

    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${REPORT_TITLE}</title>
<style>${STYLES}</style></head><body>
<header>${logo}<div><h1>${REPORT_TITLE}</h1><div class="sub">Playwright · Cucumber · TypeScript</div></div>
<div class="status ${status.cls}">${status.label}</div></header>
<main>
<div class="meta">${meta}</div>
<p class="note">${run.details
    ? 'TEST RUN DATE is when RunTests.ts started the tests.'
    : 'This report was rebuilt by hand and Cucumber\'s JSON has no run time, so TEST RUN DATE is unavailable.'} SOURCE JSON MODIFIED is when
<code>${JSON_REPORT}</code> was last written – usually the end of the run, but not guaranteed. Browser, mode and Git
are read when this report is built, not recorded during the run: when RunTests.ts builds the report right after the run
they describe that run, otherwise they may not. This page cannot detect results that are newer than itself – compare
SOURCE JSON MODIFIED with the file on disk.</p>
<div class="grid">
  <div class="kpi"><span>SCENARIOS</span><b>${total}</b><small>${fileCount} ${fileCount === 1 ? 'feature' : 'features'}</small></div>
  <div class="kpi ok"><span>PASSED</span><b>${passed}</b><small>${stepsPassed} ${stepsPassed === 1 ? 'step' : 'steps'} passed</small></div>
  <div class="kpi ko"><span>FAILED</span><b>${failed}</b><small>unexpected · ${stepsFailed} ${stepsFailed === 1 ? 'step' : 'steps'} failed</small></div>
  <div class="kpi kn"><span>KNOWN FAILURES</span><b>${known}</b><small>${KNOWN_FAILURE_TAGS.join(' / ')}</small></div>
  <div class="kpi sk"><span>NOT RUN</span><b>${notRun}</b><small>${skipped} skipped · ${pending} pending · ${undefinedCount} undefined</small></div>
  <div class="chart">${this.donut(passed, failed, known, notRun, passRate)}
    <div class="legend"><div><i class="dot ok-bg"></i>Passed ${passed}</div><div><i class="dot ko-bg"></i>Failed ${failed}</div>
    <div><i class="dot kn-bg"></i>Known ${known}</div><div><i class="dot sk-bg"></i>Not run ${notRun}</div></div></div>
</div>
<h2>Features</h2>
<div class="tablewrap"><table><tr><th>FEATURE</th><th>FILE</th><th>PASSED</th><th>FAILED</th><th>KNOWN</th><th>NOT RUN</th><th>RESULT</th></tr>${featureRows}</table></div>
<h2>Languages</h2>
<div class="tablewrap"><table><tr><th>LANGUAGE</th><th>SCENARIOS</th><th>PASSED</th><th>FAILED</th><th>KNOWN</th><th>NOT RUN</th></tr>${languageRows}</table></div>
<p class="note">ES = scenarios tagged ${SPANISH_TAG}. EN is inferred: every scenario without ${SPANISH_TAG} (there is no @english tag).</p>
<h2>Scenarios</h2>${scenarioSection}
</main>
<footer><span>${CONFIDENTIALITY}</span><span>Report generated ${this.formatDate(run.generated)}</span></footer>
<script>${FILTER_SCRIPT}</script>
</body></html>`;
  }

  // The overall result, never PASSED when nothing passed.
  private static runStatus(total: number, passed: number, failed: number, known: number, skipped: number, incomplete: number) {
    if (total === 0) return { label: 'NO TEST RESULTS', cls: 'st-none' };
    if (failed > 0) return { label: 'FAILED', cls: 'st-ko' };
    if (passed === 0 && skipped === total) return { label: 'SKIPPED — NO TESTS EXECUTED SUCCESSFULLY', cls: 'st-none' };
    if (incomplete > 0) return { label: 'INCOMPLETE — PENDING OR UNDEFINED STEPS', cls: 'st-warn' };
    if (passed === 0) return { label: 'NO TESTS PASSED', cls: 'st-warn' };
    if (known > 0) return { label: 'PASSED WITH KNOWN FAILURES', cls: 'st-warn' };
    if (skipped > 0) return { label: 'PASSED WITH SKIPPED SCENARIOS', cls: 'st-warn' };
    return { label: 'PASSED', cls: 'st-ok' };
  }

  // Status, language, tag, failure type and title search. Hidden in the PDF.
  private static filterBar(scenarios: ScenarioResult[]): string {
    const option = (value: string, label: string) => `<option value="${this.escape(value)}">${this.escape(label)}</option>`;
    const statuses = (Object.keys(STATUS_LABEL) as ScenarioStatus[])
      .map(st => option(st, `${STATUS_LABEL[st]} (${scenarios.filter(s => s.status === st).length})`)).join('');
    const languages = (['EN', 'ES'] as Language[])
      .map(l => option(l, `${l} (${scenarios.filter(s => s.language === l).length})`)).join('');
    const tags = Array.from(new Set(scenarios.flatMap(s => s.tags))).sort()
      .map(t => option(t, `${t} (${scenarios.filter(s => s.tags.includes(t)).length})`)).join('');
    const failureTypes = (['assertion', 'automation', 'unknown'] as FailureType[])
      .map(f => option(f, `${FAILURE_LABEL[f]} (${scenarios.filter(s => s.failureType === f).length})`)).join('');

    return `<div class="filters" role="search" aria-label="Filter scenarios">
<label>STATUS<select id="f-status"><option value="">All</option>${statuses}</select></label>
<label>LANGUAGE<select id="f-lang"><option value="">All</option>${languages}</select></label>
<label>TAG<select id="f-tag"><option value="">All</option>${tags}</select></label>
<label>FAILURE TYPE<select id="f-ftype"><option value="">All</option>${failureTypes}</select></label>
<label class="grow">SEARCH TITLE<input id="f-q" type="search" placeholder="Part of the title or Excel row name, e.g. CONFIRM_Question_Text"></label>
<button type="button" id="f-reset">Reset</button>
<span id="f-count" class="fcount" aria-live="polite"></span>
<span class="fnote">Filters only hide cards. The summary above always shows the full run.</span>
</div>
<p id="f-none" class="none" hidden>No scenarios match these filters. Press Reset to show all scenarios.</p>`;
  }

  // One scenario: title line, its steps, the errors (if any), the trace and the screenshot (if any).
  private static scenarioCard(s: ScenarioResult): string {
    const stepRows = s.steps.map(step => {
      const st = step.result.status;
      const icon = st === 'passed' ? '<b class="ok">✔</b>'
        : st === 'skipped' ? '<b class="sk">–</b>'
          : st === 'pending' ? '<b class="kn">…</b>'
            : st === 'undefined' ? '<b class="kn">?</b>'
              : '<b class="ko">✖</b>';
      const ms = Math.round((step.result.duration ?? 0) / 1e6);
      const error = step.result.error_message ? this.errorBlock(step.result.error_message) : '';
      return `<li class="${this.escape(st)}">${icon}<span class="kw">${this.escape(step.keyword.trim())}</span> ` +
        `${this.escape(step.name)}<span class="t">${ms} ms</span>${error}</li>`;
    }).join('');
    const hookErrors = s.hookErrors
      .map(h => `<div class="hookerr"><div class="cap">${this.escape(h.hook.toUpperCase())} HOOK FAILED</div>${this.errorBlock(h.message)}</div>`)
      .join('');
    const shots = s.screenshots
      .map(src => `<div class="shot"><div class="cap">SCREENSHOT AT FAILURE</div><img src="${this.escape(src)}" alt="Screenshot at failure"></div>`)
      .join('');
    const failure = s.failureType !== 'none'
      ? `<div class="feat">Failure type: <b>${FAILURE_LABEL[s.failureType]}</b> (classified from the error text; UNKNOWN when it is not clear)</div>`
      : '';
    const open = s.status === 'passed' || s.status === 'skipped' ? '' : 'open';

    return `<details class="card ${s.status}" ${open} data-status="${s.status}" data-lang="${s.language}" ` +
      `data-tags="${this.escape(s.tags.join(' '))}" data-ftype="${s.failureType}" data-title="${this.escape(s.name.toLowerCase())}"><summary>` +
      `<span class="pill ${s.status}">${STATUS_LABEL[s.status]}</span><span class="pill lang">${s.language}</span>` +
      `<span class="scn">${this.escape(s.name)}</span>` +
      `<span class="tags">${s.tags.map(t => `<i>${this.escape(t)}</i>`).join('')}</span>` +
      `<span class="dur">${(s.durationMs / 1000).toFixed(2)} s</span></summary>` +
      `<div class="feat">${this.escape(s.feature)} · <code>${this.escape(s.file)}</code></div>${failure}` +
      `<ol class="steps">${stepRows}</ol>${hookErrors}${this.traceBlock(s.trace)}${shots}</details>`;
  }

  private static traceBlock(trace: TraceInfo | undefined): string {
    if (!trace) return '';
    if (trace.state === 'missing') {
      return `<div class="trace"><div class="cap">TRACE: NOT AVAILABLE</div><div>${this.escape(trace.note)}</div></div>`;
    }
    const title = trace.state === 'matches' ? 'TRACE' : 'TRACE: UNVERIFIED';
    return `<div class="trace ${trace.state}"><div class="cap">${title}</div>` +
      `<div>File: <code>${this.escape(trace.file)}</code> · Path: <code>${this.escape(trace.path)}</code></div>` +
      `<div>Open with: <code>npx playwright show-trace ${this.escape(trace.path)}</code></div>` +
      '<div class="dim">Trace files contain UAT test data (Census IDs, addresses). Open them locally; never attach or share them.</div>' +
      `<div class="dim">${this.escape(trace.note)}</div></div>`;
  }

  // The error message, without the code location lines, with "Excel" / "Screen" lines coloured.
  private static errorBlock(message: string): string {
    // Playwright's messages carry terminal colour codes (e.g. [31m) – remove them first
    const clean = message.replace(/\u001b\[[0-9;]*m/g, '');
    const lines = clean.split('\n').filter(line => !line.trim().startsWith('at '));
    const coloured = lines.map(line => {
      const safe = this.escape(line);
      if (line.includes('Excel has:') || line.includes('Excel text:') || line.includes('Bold in Excel')) {
        return `<span class="exp">${safe}</span>`;
      }
      if (line.includes('Screen has:') || line.includes('Screen text:') || line.includes('Bold on screen')) {
        return `<span class="act">${safe}</span>`;
      }
      return safe;
    });
    return `<pre class="err">${coloured.join('\n')}</pre>`;
  }

  // The result ring: passed, failed, known and not run, with the pass rate in the middle.
  private static donut(passed: number, failed: number, known: number, notRun: number, passRate: string): string {
    const r = 54, circle = 2 * Math.PI * r;
    const total = passed + failed + known + notRun;
    let offset = 0;
    const segments = total === 0 ? '' : ([[passed, 'ring-ok'], [failed, 'ring-ko'], [known, 'ring-kn'], [notRun, 'ring-sk']] as [number, string][])
      .filter(([value]) => value > 0)
      .map(([value, cls]) => {
        const length = (value / total) * circle;
        const arc = `<circle r="${r}" cx="70" cy="70" fill="none" class="${cls}" stroke-width="14" ` +
          `stroke-dasharray="${length} ${circle - length}" stroke-dashoffset="${-offset}" transform="rotate(-90 70 70)"/>`;
        offset += length;
        return arc;
      }).join('');
    return `<svg width="140" height="140" viewBox="0 0 140 140">` +
      `<circle r="${r}" cx="70" cy="70" fill="none" class="ring-empty" stroke-width="14"/>${segments}` +
      `<text x="70" y="66" text-anchor="middle" class="dn">${passRate}</text>` +
      `<text x="70" y="86" text-anchor="middle" class="dl">PASS RATE</text></svg>`;
  }

  // Date and time with the time zone, e.g. "Dec 10, 2026, 11:09 PM EST".
  private static formatDate(date: Date): string {
    return date.toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
    });
  }

  // "3 days", "5 hours", "20 minutes"
  private static formatAge(ms: number): string {
    const minutes = Math.round(ms / 60000);
    if (minutes < 120) return `${minutes} minutes`;
    const hours = Math.round(minutes / 60);
    if (hours < 48) return `${hours} hours`;
    return `${Math.round(hours / 24)} days`;
  }

  // Makes text safe to put inside HTML and inside attribute values.
  private static escape(text: string | undefined): string {
    return String(text ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
}

// ---------- the filters: plain JavaScript in the HTML report, no libraries ----------
// Each card carries data-status, data-lang, data-tags, data-ftype and data-title (lower case).
// Filtering only hides cards; it never changes a result.
const FILTER_SCRIPT = `
(function () {
  function byId(id) { return document.getElementById(id); }
  var status = byId('f-status'), lang = byId('f-lang'), tag = byId('f-tag'), ftype = byId('f-ftype');
  var search = byId('f-q'), reset = byId('f-reset'), count = byId('f-count'), none = byId('f-none');
  if (!status || !lang || !tag || !ftype || !search || !reset || !count || !none) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('details.card'));

  function apply() {
    var query = search.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var d = card.dataset;
      var match = (!status.value || d.status === status.value) &&
        (!lang.value || d.lang === lang.value) &&
        (!tag.value || (' ' + d.tags + ' ').indexOf(' ' + tag.value + ' ') !== -1) &&
        (!ftype.value || d.ftype === ftype.value) &&
        (!query || (d.title || '').indexOf(query) !== -1);
      card.hidden = !match;
      if (match) shown++;
    });
    count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' scenarios';
    none.hidden = shown !== 0;
  }

  [status, lang, tag, ftype].forEach(function (el) { el.addEventListener('change', apply); });
  search.addEventListener('input', apply);
  reset.addEventListener('click', function () {
    status.value = ''; lang.value = ''; tag.value = ''; ftype.value = ''; search.value = '';
    apply();
  });
  apply();
})();
`;

// ---------- look of the report: light on screen and in the PDF ----------
const STYLES = `
:root{--bg:#f6f8fa;--panel:#ffffff;--line:#d0d7de;--text:#1f2328;--dim:#57606a;--head:#0b0f14;--accent:#0969da;--ok:#1a7f37;--ko:#cf222e;--kn:#9a6700;--sk:#64748b;--errbg:#fff5f5;--errtx:#82071e;--exp:#1a7f37}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 "Segoe UI",system-ui,sans-serif}
[hidden]{display:none!important}
.mono,code,pre,.t,.dur,.kpi b,.meta b,.status,.pill{font-family:"JetBrains Mono",Consolas,monospace}
header{display:flex;align-items:center;gap:18px;padding:18px 40px;border-bottom:1px solid var(--line);background:var(--panel)}
.plate{background:#fff;border:1px solid var(--line);border-radius:8px;padding:6px 12px;display:flex;align-items:center}.plate img{height:48px;display:block}
header h1{margin:0;font-size:20px;color:var(--head)}header .sub{color:var(--dim);font-size:12px;letter-spacing:2px;text-transform:uppercase}
.status{margin-left:auto;padding:8px 18px;border-radius:6px;font-weight:700;letter-spacing:2px;border:1px solid;text-align:center}
.status.st-ko{color:var(--ko);border-color:var(--ko)}.status.st-ok{color:var(--ok);border-color:var(--ok)}
.status.st-warn{color:var(--kn);border-color:var(--kn)}.status.st-none{color:var(--sk);border-color:var(--sk)}
main{padding:28px 40px;max-width:1360px;margin:auto}
.meta{display:flex;flex-wrap:wrap;gap:16px 28px;padding:14px 18px;border:1px solid var(--line);border-radius:8px;background:var(--panel);margin-bottom:8px}
.meta span{display:block;color:var(--dim);font-size:11px;letter-spacing:1.5px}.meta b{color:var(--head);font-weight:500}
.meta b.warn{color:var(--kn);font-weight:700}.meta b.ok{color:var(--ok)}
.note{color:var(--dim);font-size:12px;margin:0 0 22px}
.grid{display:grid;grid-template-columns:repeat(5,1fr) 1.4fr;gap:16px;margin-bottom:22px}
.kpi,.chart{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px 18px;position:relative;overflow:hidden}
.kpi:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--accent)}.kpi.ok:before{background:var(--ok)}.kpi.ko:before{background:var(--ko)}
.kpi.kn:before{background:var(--kn)}.kpi.sk:before{background:var(--sk)}
.kpi span{color:var(--dim);font-size:11px;letter-spacing:1.5px}.kpi b{display:block;font-size:34px;font-weight:600;color:var(--head);margin-top:6px}.kpi small{color:var(--dim)}
.chart{display:flex;align-items:center;gap:18px}.ring-ok{stroke:var(--ok)}.ring-ko{stroke:var(--ko)}.ring-kn{stroke:#d4a72c}.ring-sk{stroke:#afb8c1}.ring-empty{stroke:#eaeef2}
.dn{font:700 24px "JetBrains Mono",Consolas,monospace;fill:var(--head)}.dl{font-size:9px;letter-spacing:1.5px;fill:var(--dim)}
.legend div{font-size:12px;color:var(--dim);margin:4px 0;white-space:nowrap}.dot{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:8px}
.ok-bg{background:var(--ok)}.ko-bg{background:var(--ko)}.kn-bg{background:#d4a72c}.sk-bg{background:#afb8c1}
h2{font-size:12px;letter-spacing:2px;color:var(--dim);margin:26px 0 10px;text-transform:uppercase}
.tablewrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;background:var(--panel);border:1px solid var(--line)}
th,td{padding:10px 14px;border-bottom:1px solid var(--line);text-align:left}th{font-size:11px;letter-spacing:1.5px;color:var(--dim);font-weight:600}
.bar{display:flex;height:6px;background:#eaeef2;border-radius:3px;overflow:hidden;width:180px}.bar span{display:block;height:100%}
.ok{color:var(--ok)}.ko{color:var(--ko)}.kn{color:var(--kn)}.sk{color:var(--sk)}.dim{color:var(--dim)}
.filters{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px 16px;padding:14px 18px;margin-bottom:12px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}
.filters label{display:flex;flex-direction:column;gap:4px;font-size:11px;letter-spacing:1.5px;color:var(--dim)}
.filters label.grow{flex:1 1 260px}
.filters select,.filters input,.filters button{font:13px "Segoe UI",system-ui,sans-serif;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--text);min-width:0}
.filters button{cursor:pointer;font-weight:600}.filters button:hover{border-color:var(--accent)}
.fcount{font-size:12px;color:var(--head);font-weight:600}.fnote{flex-basis:100%;font-size:11px;color:var(--dim)}
.none{padding:14px 18px;border:1px dashed var(--line);border-radius:8px;color:var(--dim);background:var(--panel)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:8px;margin-bottom:12px;box-shadow:0 1px 2px #1f232814}
.card.failed{border-color:#ef444466}.card.known{border-color:#d4a72c99}.card.pending,.card.undefined{border-color:#d4a72c66}
summary{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:14px 18px;cursor:pointer;list-style:none}
.pill{font-size:11px;font-weight:700;padding:3px 9px;border-radius:4px;letter-spacing:1px}
.pill.passed{background:#dafbe1;color:var(--ok)}.pill.failed{background:#ffebe9;color:var(--ko)}.pill.known{background:#fff8c5;color:var(--kn)}
.pill.skipped{background:#eaeef2;color:var(--sk)}.pill.pending,.pill.undefined{background:#fff1e5;color:#bc4c00}.pill.lang{background:#ddf4ff;color:var(--accent)}
.scn{color:var(--head);font-weight:600;overflow-wrap:anywhere}.tags i{font-style:normal;font-size:11px;color:var(--accent);border:1px solid var(--line);border-radius:10px;padding:1px 8px;margin-right:6px}
.dur{margin-left:auto;color:var(--dim)}.feat{padding:0 18px 6px;color:var(--dim);font-size:12px}
.steps{list-style:none;margin:0;padding:6px 18px 16px}.steps li{padding:7px 0;border-top:1px dashed var(--line)}.steps .kw{color:var(--accent);font-weight:600;margin:0 6px 0 8px}
.steps .t{float:right;color:var(--dim);font-size:12px}.steps li.skipped{color:var(--sk)}.steps li.skipped .kw{color:var(--sk)}
.err{margin:10px 0 2px 26px;padding:12px 14px;background:var(--errbg);border:1px solid #ef444455;border-left:3px solid var(--ko);border-radius:6px;color:var(--errtx);font-size:12.5px;white-space:pre-wrap;overflow-wrap:anywhere}
.err .exp{color:var(--exp)}.err .act{font-weight:700}
.hookerr,.trace{padding:0 18px 14px}.hookerr .err{margin-left:0}
.cap{font-size:11px;letter-spacing:1.5px;color:var(--dim);margin-bottom:6px}
.trace{font-size:12px;color:var(--text)}.trace code{overflow-wrap:anywhere}.trace.unverified .cap{color:var(--kn);font-weight:700}
.shot{padding:0 18px 18px}.shot img{max-width:min(520px,100%);border:1px solid var(--line);border-radius:6px}
footer{padding:20px 40px;color:var(--dim);font-size:12px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px}
@media screen and (max-width:1100px){
  .grid{grid-template-columns:repeat(3,1fr)}.chart{grid-column:span 3}
}
@media screen and (max-width:700px){
  header{flex-wrap:wrap;padding:14px 16px}.status{margin-left:0}main{padding:16px}
  .grid{grid-template-columns:1fr 1fr}.chart{grid-column:span 2}.bar{width:100px}
  .filters label{flex:1 1 140px}footer{flex-direction:column;padding:16px}
}
@media print{
  :root{--bg:#fff;--panel:#fff;--line:#d0d7de;--text:#1f2328;--dim:#57606a;--head:#0b0f14;--accent:#0969da;--ok:#1a7f37;--ko:#cf222e;--errbg:#fff5f5;--errtx:#82071e;--exp:#1a7f37}
  main{padding:14px 0;max-width:none}header{padding:10px 0;background:#fff}.plate{border:1px solid var(--line)}
  .grid{grid-template-columns:repeat(5,1fr) 1.6fr}footer,.filters,#f-none{display:none}
  .card,.err,.shot,.trace,.hookerr,.steps li,tr{break-inside:avoid}summary{break-after:avoid}h2{break-after:avoid}
  .shot img{max-width:420px}
}`;
