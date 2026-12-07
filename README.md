# Playwright Testing Suite

A Playwright (JavaScript, ES modules) test-automation suite for two public
demo targets, plus a k6 load-test profile.

- **E2E (UI):** [Advantage Online Shopping](https://advantageonlineshopping.com)
  — login and registration flows, run against Chromium, Firefox, WebKit and
  Mobile-Chrome.
- **API:** [JSONPlaceholder](https://jsonplaceholder.typicode.com) — CRUD
  checks for users and posts, run in the `APITests` project.
- **Load:** a k6 profile against the JSONPlaceholder API
  (`tests/performance/`). It is not run by `npm test`; k6 must be installed
  separately.

24 tests in total: 7 login, 5 registration, 12 API. `npm test` runs each E2E
test in the four browser projects plus the API tests, so 60 runs.

## Install

```bash
npm ci
npx playwright install        # browser binaries
npx playwright install-deps   # system libraries (Linux; needs sudo)
```

Requires Node 18+ (tested on Node 24).

## Run

```bash
npm test                      # full suite: API + E2E in all browsers
npm run test:chrome           # E2E on Chromium only
npm run test:headed           # headed mode, all browsers
npm run test:headed:chromium  # headed, Chromium only
npm run test:parallel         # 4 workers (default is half the CPU cores)
npm run test:tag              # smoke tests only (@smoke)
npm run test:tag1             # regression tests only (@regression)
npm run test:dev              # against the dev URL
npm run test:staging          # against the staging URL
npm run test:prod             # against the prod URL
```

Run a single project or file directly:

```bash
npx playwright test --project=webkit
npx playwright test tests/api/api.spec.js
npx playwright test -g "Successful login"
```

### Load tests (k6)

```bash
npm run test:load             # default profile
npm run test:load:json        # also writes test-results/k6-results.json
k6 run -e TEST_TYPE=stress tests/performance/loadtest.js
```

k6 is a separate binary and is not installed by `npm ci`. See
`tests/performance/README.md` for the profiles and reports.

## Environment and configuration

Copy `.env.example` to `.env` and fill in the values. The E2E target is
selected by `ENV` (`dev`, `staging`, `prod`); without `ENV`, `BASE_URL` is
used (default `https://advantageonlineshopping.com`). The API target is
`API_URL` (default `https://jsonplaceholder.typicode.com`).

| Variable                             | Purpose                                               |
| ------------------------------------ | ----------------------------------------------------- |
| `ENV`                                | `dev` / `staging` / `prod` — selects the E2E base URL |
| `DEV_URL`, `STAGING_URL`, `PROD_URL` | Base URL per environment                              |
| `BASE_URL`                           | Base URL when `ENV` is not set                        |
| `API_URL`                            | API base URL (default JSONPlaceholder)                |
| `TEST_USERNAME`, `TEST_PASSWORD`     | Optional test credentials                             |

The login test registers a fresh account on the live site and then logs in
with it, so it does not depend on a hard-coded account existing. The
registration test does the same with a timestamped username.

**Proxy:** if `HTTPS_PROXY` (or `https_proxy`, `HTTP_PROXY`, `http_proxy`)
is set, Playwright routes browser and API traffic through it. This is for
corporate networks and sandboxed runners. Never hard-code a proxy URL or
credentials in the config.

## Layout

```
playwright-testing-suite/
├── src/
│   ├── pages/                 # Page objects (BasePage, LoginPage, RegistrationPage)
│   ├── fixtures/
│   │   └── testFixtures.js    # loginPage + registrationPage fixtures
│   ├── utils/
│   │   ├── ApiHelper.js       # JSONPlaceholder client used by the API tests
│   │   └── FileHelper.js      # readJSON helper
│   └── config/
│       └── environments.js    # ENV / BASE_URL / API_URL resolution
├── tests/
│   ├── e2e/
│   │   ├── login.spec.js
│   │   └── registration.spec.js
│   ├── api/
│   │   └── api.spec.js
│   ├── data/
│   │   └── testData.json
│   └── performance/           # k6 load-test profiles + README
├── .github/workflows/ci.yml   # CI: install, lint, format check, full suite
├── playwright.config.js
├── eslint.config.js           # ESLint 10 flat config
├── .prettierrc.json
├── .env.example
└── package.json
```

## Lint and format

```bash
npm run lint          # ESLint (warnings allowed)
npm run lint:ci       # ESLint, zero warnings (used by CI)
npm run format        # Prettier, rewrite in place
npm run format:check  # Prettier, check only (used by CI)
```

ESLint 10 (flat config in `eslint.config.js`) and Prettier 3. CI runs lint,
the format check and the full test suite on every push and pull request.

## Notes

- The suite tests live public demo sites, so a test can fail if the site is
  down or changes. That is a test-environment failure, not a code failure —
  re-run before treating it as a regression.
- The Advantage site is an AngularJS SPA. The login form is rendered
  dynamically after the user icon is clicked, so `LoginPage` waits for it
  rather than clicking with `force` (a forced click can fire before Angular
  is ready and the form never opens).
- After a successful registration the site navigates to `about:blank`; the
  registration test asserts it left the register page, and the login test
  navigates home before logging in.
