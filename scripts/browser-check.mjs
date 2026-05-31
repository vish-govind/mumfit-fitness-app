// Drives the running dev frontend with Playwright to confirm there are no
// CORS errors / 4xx-5xx backend calls on the pages that hit activity-tracking.
//
//   node scripts/browser-check.mjs
//
// Requires: the frontend (http://localhost:3001), authservice (8080) and
// activity-tracking (5300) running, plus `npx playwright install chromium`.

// Allow pointing at a playwright install outside this repo (keeps the repo clean).
const pw = await import(process.env.PW_PATH || 'playwright');
const chromium = pw.chromium || pw.default?.chromium;

const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:3001';
const AUTH = process.env.AUTH_URL || 'http://localhost:8080';
const USER = `browser_${Date.now()}`;
const PASS = 'Test123!';

async function mintToken() {
  await fetch(`${AUTH}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  const res = await fetch(`${AUTH}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  const data = await res.json();
  if (!data.token) throw new Error(`login failed: ${JSON.stringify(data)}`);
  return data;
}

const problems = [];

async function visit(page, path) {
  const url = `${FRONTEND}${path}`;
  console.log(`\n--- visiting ${url} ---`);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch((e) =>
    problems.push(`navigation error on ${path}: ${e.message}`),
  );
  // give late XHRs a moment
  await page.waitForTimeout(2500);
}

const { token, userId, username } = await mintToken();
console.log(`Minted token for ${username} (userId=${userId})`);

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();

// Inject auth into localStorage before any app script runs.
await context.addInitScript(
  ([t, u, n]) => {
    localStorage.setItem('authToken', t);
    localStorage.setItem('userId', u);
    localStorage.setItem('username', n);
  },
  [token, userId, username],
);

const page = await context.newPage();

page.on('console', (msg) => {
  if (msg.type() === 'error') {
    const txt = msg.text();
    console.log(`  [console.error] ${txt}`);
    problems.push(`console.error: ${txt}`);
  }
});
page.on('pageerror', (err) => {
  console.log(`  [pageerror] ${err.message}`);
  problems.push(`pageerror: ${err.message}`);
});
page.on('requestfailed', (req) => {
  const f = req.failure();
  const line = `requestfailed: ${req.method()} ${req.url()} — ${f ? f.errorText : 'unknown'}`;
  console.log(`  [${line}]`);
  // CORS blocks surface here as 'failed' / blocked errors.
  problems.push(line);
});
const backendOk = [];
page.on('response', (res) => {
  const u = res.url();
  if (!(u.includes(':5300') || u.includes(':8080'))) return;
  const line = `HTTP ${res.status()} ${res.request().method()} ${u.replace(/^https?:\/\/[^/]+/, '')}`;
  if (res.status() >= 400) {
    console.log(`  [${line}]`);
    problems.push(line);
  } else {
    console.log(`  [ok ${line}]`);
    backendOk.push(line);
  }
});

await visit(page, '/statistics');

// Click the real water "+" control (aria-label from StatsTopCards.js) and confirm
// the increment POST succeeds end-to-end through the browser.
const waterClicked = await page
  .getByRole('button', { name: 'Add one glass of water' })
  .click({ timeout: 5000 })
  .then(() => true)
  .catch(() => false);
console.log(waterClicked ? '  (clicked "Add one glass of water")' : '  (water button not found)');
await page.waitForTimeout(2000);
await page.screenshot({ path: 'scripts/shot-statistics.png', fullPage: true }).catch(() => {});

await visit(page, '/trackExercise');
await page.screenshot({ path: 'scripts/shot-trackExercise.png', fullPage: true }).catch(() => {});

await browser.close();

console.log('\n========================================');
const backendErrors = problems.filter((p) => p.includes(':5300') || p.includes(':8080') || p.toLowerCase().includes('cors'));
console.log(`Backend calls that succeeded (2xx/3xx): ${backendOk.length}`);
if (backendErrors.length === 0 && backendOk.length > 0) {
  console.log('RESULT: PASS — backend calls succeeded, no CORS errors and no 4xx/5xx observed.');
  if (problems.length) {
    console.log('(unrelated console noise, ignored):');
    problems.forEach((p) => console.log('   - ' + p));
  }
  process.exit(0);
} else {
  console.log('RESULT: FAIL — backend/CORS problems observed:');
  backendErrors.forEach((p) => console.log('   - ' + p));
  process.exit(1);
}
