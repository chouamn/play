import fs from 'fs';
import { spawnSync } from 'child_process';
import { ReportGenerator, JSON_REPORT, HTML_REPORT, PDF_REPORT } from './ReportGenerator';

/**
 * RunTests
 * --------
 * Runs the tests, then ALWAYS builds the HTML and PDF reports – also when tests fail.
 * At the end it exits with Cucumber's own result, so a failed test run still counts as failed.
 *
 * Used by the npm scripts, e.g.:
 *   npm test                 -> all tests
 *   npm run test:verify      -> only @verify
 *   npm test -- --tags "@regression and not @popcount"
 */
async function main(): Promise<void> {
  // Everything after "RunTests.ts" in the npm script is passed on to Cucumber, e.g. --tags @verify
  const cucumberArgs = process.argv.slice(2);
  // The tag expression, from "--tags @verify" or from "--tags=@verify"
  const tagIndex = cucumberArgs.indexOf('--tags');
  const tagsEquals = cucumberArgs.find(arg => arg.startsWith('--tags='));
  const tagsRun = tagIndex >= 0 ? cucumberArgs[tagIndex + 1] ?? 'all'
    : tagsEquals ? tagsEquals.slice('--tags='.length)
      : 'all';

  // 1. Delete the results AND the reports of the last run, so an old report can
  //    never look like a new one (even if this run writes no results)
  [JSON_REPORT, HTML_REPORT, PDF_REPORT].forEach(file => fs.rmSync(file, { force: true }));

  // 2. Run the tests. Values with spaces get their quotes back
  //    (e.g. "@regression and not @popcount"), because shell: true joins everything into one line.
  const quotedArgs = cucumberArgs.map(arg => (arg.includes(' ') ? `"${arg}"` : arg));
  // The time just before the tests start, so the report's TEST RUN DATE shows when the tests ran
  const startedAt = new Date();
  const result = spawnSync('npx', ['cucumber-js', ...quotedArgs], { stdio: 'inherit', shell: true });
  // Cucumber could not be started at all (e.g. npx not found): say so, instead of failing silently
  if (result.error) {
    console.error(`Could not start Cucumber: ${result.error.message}`);
  }

  // 3. Build the reports, whatever the result
  try {
    // RUN SELECTION in the report: the real arguments (feature files, :line, --tags), or 'all' when none were given
    const selection = quotedArgs.length ? quotedArgs.join(' ') : 'all';
    await ReportGenerator.generate(tagsRun, { startedAt, selection });
  } catch (error) {
    console.error('The report could not be built:', (error as Error).message);
  }

  // 4. Finish with the same result as Cucumber (0 = all passed)
  process.exit(result.status ?? 1);
}

main();
