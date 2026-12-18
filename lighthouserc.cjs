// Lighthouse CI: loads key pages of the production build in headless Chrome
// and fails the run when a page is slower than the budget below.
// Only the sign-in pages are checked for now: every other page needs a
// signed-in user and a running backend, which CI does not have yet.
const { bundle } = require('./performance-budget.json');

const port = 4173;

module.exports = {
  ci: {
    collect: {
      startServerCommand: `npm run preview -- --port ${port} --strictPort --open false`,
      startServerReadyPattern: 'Local',
      url: ['login', 'register', 'forgot-password'].map(
        (path) => `http://localhost:${port}/${path}`
      ),
      // Three runs per page; the median is asserted to smooth out CI noise.
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        chromeFlags: '--no-sandbox --headless=new'
      }
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['warn', { minScore: 0.9 }],
        'first-contentful-paint': [
          'error',
          { maxNumericValue: 1800, aggregationMethod: 'median-run' }
        ],
        'largest-contentful-paint': [
          'error',
          { maxNumericValue: 2500, aggregationMethod: 'median-run' }
        ],
        'total-blocking-time': ['error', { maxNumericValue: 200, aggregationMethod: 'median-run' }],
        'cumulative-layout-shift': [
          'error',
          { maxNumericValue: 0.1, aggregationMethod: 'median-run' }
        ],
        // Transfer size of the JS the page loads, in bytes. Kept in step with the bundle budget.
        'resource-summary:script:size': [
          'error',
          {
            maxNumericValue: Math.round(bundle.initialJsKb * 1.1 * 1024),
            aggregationMethod: 'median-run'
          }
        ]
      }
    },
    upload: {
      // Reports stay in the CI run as an artifact instead of a public upload.
      target: 'filesystem',
      outputDir: '.lighthouseci/reports'
    }
  }
};
