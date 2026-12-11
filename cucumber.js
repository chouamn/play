module.exports = {
  default: {
    // Run only the feature files named on the command line; with none named, run them all.
    paths: process.argv.some(arg => arg.includes('.feature')) ? [] : ['resources/features/**/*.feature'],
    // Lets Cucumber read TypeScript files
    requireModule: ['ts-node/register'],
    // The World, the hooks and all step files
    require: [
      'src/utilities/CustomWorld.ts',
      'src/utilities/Hooks.ts',
      'src/steps/*.ts',
    ],
    // Progress in the terminal, plus the JSON results that ReportGenerator turns into the HTML and PDF reports
    format: [
      'progress',
      'json:reports/cucumber-report.json',
    ],
  },
};
