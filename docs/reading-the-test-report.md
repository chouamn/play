# Reading the test report

This guide explains the ISR 2027 UI test report: where to find it, what to check first, and what each part means.

## Where the report is

Every test run produces two files:

| File | Use it for |
|---|---|
| `reports/ISR_Test_Report.html` | Daily work. Open it in a browser. You can filter and search the scenarios. |
| `reports/ISR_Test_Report.pdf` | Evidence. Every scenario is open, and there are no filters. |

**Always run the tests with `npm test`.** For example:

```
npm test                                          (all tests)
npm run test:verify                               (only @verify)
npm test -- resources/features/login.feature:4    (one scenario)
```

`npm test` deletes the old report, runs the tests, and then builds the new report.

If you ran Cucumber directly with `npx cucumber-js`, no report is built. Build it afterwards with:

```
npm run report
```

A report built this way cannot know when the tests ran or what was selected, so it shows **TEST RUN DATE: Unavailable** and **RUN SELECTION: NOT RECORDED (REPORT REBUILT BY HAND)**.

## First check: is this my run?

Before you read any results, look at the grey box at the top of the report.

| Field | What to check |
|---|---|
| **TEST RUN DATE** | When the tests started. Is it the run you just did? |
| **RUN SELECTION** | What was run, e.g. `resources/features/login.feature:4` or `--tags @verify`. `all` means every feature file. |
| **BRANCH** and **COMMIT** | The code the report was built from. Is it the branch you are testing? |

Two warnings you may see:

- **WORKING TREE: DIRTY**: the code had changes that were not committed. The results may not match the commit shown. This is normal while you are working on a change, but evidence for a release should come from a clean working tree.
- **REPORT STATUS: BUILT FROM OLDER RESULTS**: the report was built more than 15 minutes after the test results were written. You are probably looking at an old run. Run the tests again with `npm test`.

BRANCH, COMMIT, BROWSER and MODE are read when the report is built. With `npm test` that happens right after the run, so they are correct.

## The status badge

The badge in the top-right corner gives the overall result.

| Badge | Meaning |
|---|---|
| **PASSED** | Every scenario passed. |
| **FAILED** | At least one scenario failed unexpectedly. Something needs action. |
| **PASSED WITH KNOWN FAILURES** | Nothing failed unexpectedly, but some known failures failed again. |
| **PASSED WITH SKIPPED SCENARIOS** | Nothing failed, but some scenarios did not run. |
| **INCOMPLETE — PENDING OR UNDEFINED STEPS** | Some steps are not written yet, or have no step definition. |
| **NO TESTS PASSED** | Nothing failed unexpectedly, but nothing passed either (only known failures or skipped scenarios). |
| **SKIPPED — NO TESTS EXECUTED SUCCESSFULLY** | Every scenario was skipped, e.g. after `--dry-run`. Nothing was tested. |
| **NO TEST RESULTS** | The results file has no scenarios. Check RUN SELECTION. |

## The summary cards

| Card | Meaning | What to do |
|---|---|---|
| **FAILED** | Unexpected failures. | Look at every one. |
| **KNOWN FAILURES** | Failures in scenarios tagged `@pending-locator` or `@known-failure`. | Check that they are still expected (see "Known failures" below). |
| **NOT RUN** | Scenarios that did not run: **skipped**, **pending** (the step says it is not written yet) or **undefined** (no step definition matches the step text). | Undefined usually means a typo in the step text. |

The donut chart shows the same numbers. **DURATION (SUM OF SCENARIOS)** adds up the time of all scenarios.

## Failure types

Each failed scenario shows a **Failure type**. It is a hint based on the error text, not a final answer.

| Failure type | Meaning | First step |
|---|---|---|
| **ASSERTION** | The text or the bold parts on screen are different from the Excel file. | Read the error (see the next section). Decide if the screen or the Excel file is wrong. |
| **AUTOMATION / EXECUTION** | The test itself could not run: a Before/After hook failed, the browser could not start, or the browser was closed. | Usually a setup problem, not an application defect. Re-run, then check the setup. |
| **UNKNOWN** | The report cannot tell. | Read the message and look at the screenshot. |

**A timeout is UNKNOWN on purpose.** "Timeout 10000ms exceeded" means an element did not appear in time. That can be a slow page, a changed locator, or a real defect: the button or text may be missing from the application.

## Reading a text failure

A text failure shows where the screen and the Excel file first differ. Invisible characters are made visible:

- `·` is a space
- `⏎` is a line break

Example:

```
Error: Text or spacing on screen is different from Excel row "LOGIN_Intro_Text"
First difference: line 2, character 15
  Excel has:  a space
  Screen has: a line break
  Excel text:  ...your·address·is·123·MAIN·ST·...
  Screen text: ...your·address⏎is·123·MAIN·ST·...
  (a space is shown as · and a line break as ⏎)
```

How to read it:

- **Excel has / Screen has** (green / bold): the first character that is different. Here the Excel file has a space, but the screen has a line break.
- **Excel text / Screen text**: about 25 characters before and after that place, so you can find it.

A bold failure lists the parts that are bold in Excel but not on screen, and the other way round.

## Known failures

When a scenario is known to fail, for example because a locator is not ready yet, tag it in the feature file:

- `@pending-locator`: the locator for an element is not available yet
- `@known-failure`: any other failure that is known and accepted for now

**Always add a comment above the tag that says why, and until when.** For example:

```gherkin
  # Help link has no stable locator yet. Remove the tag when the locator ticket is fixed (target: sprint 14).
  @pending-locator
  Scenario: ISR Verify Address Help link
```

These scenarios count as **KNOWN FAILURES**, not FAILED. A known failure never counts as passed.

Review the list of tagged scenarios whenever locators are fixed, and remove tags that are no longer needed. Otherwise a real failure can hide behind an old tag.

## Screenshots and traces

When a scenario fails, the report shows:

- a **screenshot** of the page at the moment of failure, inside the report;
- a **trace** reference with the file name, the path and the command to open it.

To open a trace:

```
npx playwright show-trace reports/traces/<file name>.zip
```

The trace shows every step, the page at each moment, and the network calls.

**TRACE: UNVERIFIED** means that the trace file may be from an older run. **TRACE: NOT AVAILABLE** means that no trace was saved (for example, the browser never opened).

**Traces and screenshots contain UAT test data (such as Census IDs and addresses). Open them on your own machine only. Never attach them to tickets, emails or chats, and never share them.**

## Sharing the report

The report contains UAT test data. Every page says:

> Internal: contains UAT test data. Do not share outside the team.

Keep the HTML and PDF inside the team. Do not forward them outside the team.
