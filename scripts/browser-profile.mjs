// Drives the real Profile page UI to confirm a partial profile edit (just age)
// saves successfully for a brand-new user (empty email/name) — the case that
// previously failed with "Email is required" / 400.
//
//   PW_PATH=/private/tmp/pwlib/node_modules/playwright/index.js node scripts/browser-profile.mjs

const pw = await import(process.env.PW_PATH || 'playwright');
const chromium = pw.chromium || pw.default?.chromium;

const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:3001';
const AUTH = process.env.AUTH_URL || 'http://localhost:8080';
const USER = `profile_${Date.now()}`;
const PASS = 'Test123!';

async function mintToken() {
  await fetch(`${AUTH}/api/auth/signup`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  const res = await fetch(`${AUTH}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  const data = await res.json();
  if (!data.token) throw new Error(`login failed: ${JSON.stringify(data)}`);
  return data;
}

const { token, userId, username } = await mintToken();
console.log(`Fresh user ${username} (empty identity — the failing state)`);

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
await context.addInitScript(([t, u, n]) => {
  localStorage.setItem('authToken', t);
  localStorage.setItem('userId', u);
  localStorage.setItem('username', n);
}, [token, userId, username]);

const page = await context.newPage();

let updateStatus = null;
page.on('response', (res) => {
  if (res.url().includes('/profile/update')) {
    updateStatus = res.status();
    console.log(`  [PUT /profile/update -> HTTP ${res.status()}]`);
  }
});

await page.goto(`${FRONTEND}/profile`, { waitUntil: 'networkidle', timeout: 20000 });
await page.waitForTimeout(1500);

// Open the age editor, type 30, save.
await page.getByRole('button', { name: 'Edit age' }).click({ timeout: 8000 });
await page.locator('.stat-edit-input').fill('30');
await page.locator('.stat-save-btn').click();
await page.waitForTimeout(2500);

// Was a "Failed to save" error shown?
const errText = await page.locator('.stat-error-msg').first().textContent().catch(() => null);
await page.screenshot({ path: 'scripts/shot-profile.png', fullPage: true }).catch(() => {});

// Re-read persisted age from the API.
const after = await fetch(`http://localhost:5300/profile`, {
  headers: { Authorization: `Bearer ${token}` },
}).then((r) => r.json());

await browser.close();

console.log('\n========================================');
console.log(`On-screen error: ${errText ? JSON.stringify(errText) : 'none'}`);
console.log(`Persisted age:   ${after.age}`);
if (updateStatus === 200 && !errText && after.age === 30) {
  console.log('RESULT: PASS — age saved through the UI (HTTP 200), no "Failed to save", persisted age=30.');
  process.exit(0);
} else {
  console.log('RESULT: FAIL — profile save did not behave as expected.');
  process.exit(1);
}
