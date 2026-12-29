# SiteLens — AI Website Audit Copilot
**Designed by [Mohib Ullah Bhutta](https://mohibbhutta.com/)**

A local-first developer tool for reviewing HTML source, developed as an AI-assisted learning project. It runs 13 deterministic checks across SEO, accessibility and performance, filters findings, and exports a JSON report. Optional local model inference turns the check statuses into a suggested repair plan. No website source is sent to a third party by this app.

## Live demo
The GitHub Pages version runs static checks entirely in your browser. For local AI generation, follow the setup below.

## Quick start
- Open `index.html` directly in a browser, load the sample (or paste/upload HTML), then run the audit. No dependency required.
- To enable actual AI generation, install [Ollama](https://ollama.com/) and a suitable local model, e.g. `ollama pull llama3.2:3b`. Downloads require internet and disk space; inference uses local hardware.
- For local-only operation, disable Ollama cloud features as described in its [FAQ](https://docs.ollama.com/faq). Start Ollama if necessary, then run `node server.mjs` using Node.js 20+.
- Open **http://127.0.0.1:8787**, audit source, select the installed model, and generate the AI plan. No key or billing required for local models. The integration calls [Ollama's generate API](https://docs.ollama.com/api/generate). Model name and check statuses only are sent; input HTML is parsed into an inert template and never inserted into the live DOM.
- The app has no third-party fonts, scripts, trackers, data storage, or live website fetches. The server binds to loopback. Don't expose it publicly.

## Limits
These are static heuristics, not actual Core Web Vitals, a full accessibility scan, site crawl, backlink profile, security scanner, or search ranking forecast. Dynamic JS-rendered pages should be checked separately. Noindex or missing canonical may be intentional. AI output is advisory and must be checked. The optional model is not bundled.

## Tests
`node --test server.test.mjs` verifies input validation, local request safety, mock model success and service failure. Browser interaction tests use Playwright (optional developer dependency), see `browser-test.cjs`. Actual model inference requires an installed Ollama model.

For browser QA, install Playwright and Chromium in your development environment, then run `node browser-test.cjs`. Set `CHROMIUM_PATH` only if using an existing Chromium executable. In this private build, server contract tests passed. Browser testing could not be completed because Chromium was unavailable in the build environment; local-model inference was not run because Ollama was not installed. The browser test is included for reproducibility.
