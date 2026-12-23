const { chromium } = require('playwright');
const { execSync } = require('child_process');
/**
 * Test cap-coadă (Playwright) al fluxurilor publice EstateHub, pe aplicația reală.
 * Necesită API-ul și SPA-ul pornite și datele demo (`npm run seed` în backend/).
 * Rulare: npm install && npx playwright install chromium && npm test
 */
const path = require('path');
const B = process.env.BASE_URL ?? 'http://localhost:5173';
const API = process.env.API_URL ?? 'http://localhost:5000/api';
const BACKEND_DIR = path.join(__dirname, '..', 'backend');
const out = path.join(__dirname, 'screenshots') + path.sep;
require('fs').mkdirSync(out, { recursive: true });
let n = 0, fails = 0;
const ok = (cond, msg) => { n++; if (!cond) fails++; console.log(`${cond ? '✓' : '✗'} ${msg}`); };
(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text()));

  // 1. Filtre pe server
  await page.goto(B + '/properties');
  await page.waitForSelector('article');
  const total = Number((await page.textContent('[aria-live=polite]')).match(/\d+/)[0]);
  ok(total === 42, `lista arată doar anunțurile publicate (${total}/42)`);
  const panel = page.getByRole('form', { name: 'Filtre de căutare' }).first();
  await panel.getByText('Vânzare', { exact: true }).click();
  await panel.getByLabel('Oraș').selectOption('Cluj-Napoca');
  await panel.getByLabel('Camere minim').fill('2');
  await panel.getByRole('button', { name: 'Aplică filtrele' }).click();
  await page.waitForURL(/city=Cluj/);
  await page.waitForTimeout(600);
  const url = page.url();
  ok(/transactionType=sale/.test(url) && /minRooms=2/.test(url), 'filtrele ajung în URL');
  const api = await (await fetch(`${API}/properties?transactionType=sale&city=Cluj-Napoca&minRooms=2`)).json();
  const shown = Number((await page.textContent('[aria-live=polite]')).match(/\d+/)[0]);
  ok(shown === api.pagination.total, `numărul de rezultate = totalul din API (${shown})`);
  await page.getByLabel('Sortare').selectOption('price_asc');
  await page.waitForTimeout(700);
  const prices = await page.$$eval('article p.text-xl', els => els.map(e => Number(e.textContent.replace(/\D/g, ''))));
  ok(prices.every((p, i) => i === 0 || p >= prices[i - 1]), `sortare preț crescător: ${prices.join(', ')}`);

  // 2. Validare pe client
  await panel.getByLabel('Preț minim').fill('500000');
  await panel.getByLabel('Preț maxim').fill('1000');
  await panel.getByRole('button', { name: 'Aplică filtrele' }).click();
  ok(await page.getByText('Prețul minim nu poate depăși maximul').isVisible(), 'validare min > max blocată pe client');

  // 3. Favorite fără cont -> redirect login
  await page.goto(B + '/properties');
  await page.waitForSelector('article');
  await page.getByRole('button', { name: 'Adaugă la favorite' }).first().click();
  await page.waitForURL(/\/login$/);
  ok(true, 'favorite fără cont → redirect la login');
  await page.getByLabel('Adresă de email').fill('demo@estatehub.ro');
  await page.getByLabel('Parolă', { exact: true }).fill('Parola123');
  await page.locator('form button[type=submit]').click();
  await page.waitForURL(/\/properties/);
  ok(true, 'login demo + revenire pe pagina inițială');

  // 4. Favorite: adaugă
  await page.waitForSelector('article');
  const firstTitle = await page.locator('article h3').first().textContent();
  const favBtn = page.locator('article').first().getByRole('button', { name: /favorite/ });
  const wasFav = (await favBtn.getAttribute('aria-pressed')) === 'true';
  if (!wasFav) await favBtn.click();
  await page.waitForTimeout(500);
  await page.goto(B + '/favorites');
  await page.waitForSelector('h1');
  await page.waitForTimeout(600);
  ok(await page.getByText(firstTitle, { exact: true }).isVisible(), `„${firstTitle}” apare la favorite`);

  // 5. Detalii + contact agent
  await page.goto(B + '/properties');
  await page.waitForSelector('article');
  await page.locator('article h3 a').first().click();
  const seen = (sel, t = 8000) => page.waitForSelector(sel, { timeout: t }).then(() => true, () => false);
  ok(await seen('text=/Preț pe m²/'), 'detalii: preț pe m² afișat');
  ok(await seen('.leaflet-container .price-pin'), 'detalii: harta Leaflet încărcată, cu marcaj');
  ok(await seen('text=Istoricul prețului'), 'detalii: istoricul prețului');
  await page.getByLabel(/Telefon/).fill('0722 123 456');
  await page.getByRole('button', { name: 'Trimite mesajul' }).click();
  ok(await page.getByText('Mesaj trimis!').isVisible({ timeout: 5000 }).catch(() => false) || await page.waitForSelector('text=Mesaj trimis!').then(() => true), 'formular contact agent trimis (201)');

  // 6. Salvează căutare + refolosește
  await page.goto(B + '/properties?transactionType=rent&city=Ia%C8%99i');
  await page.waitForSelector('article');
  await page.getByRole('button', { name: 'Salvează căutarea' }).click();
  await page.fill('#saved-search-name', 'Chirii Iași e2e');
  await page.getByRole('dialog').getByRole('button', { name: 'Salvează' }).click();
  await page.waitForSelector('text=Căutarea a fost salvată');
  await page.goto(B + '/saved-searches');
  await page.waitForSelector('text=Chirii Iași e2e');
  await page.locator('li', { hasText: 'Chirii Iași e2e' }).getByRole('button', { name: 'Aplică' }).click();
  await page.waitForURL(/transactionType=rent/);
  ok(/city=Ia/.test(page.url()), 'căutare salvată → aplicată din nou');

  // 7. Comparare
  await page.goto(B + '/properties?transactionType=sale');
  await page.waitForSelector('article');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Compară', exact: true }).first().click();
  await page.getByRole('button', { name: 'Compară', exact: true }).first().click();
  ok(await page.getByText('Puteți compara maximum 3 proprietăți').isVisible(), 'a 4-a proprietate la comparare este refuzată');
  await page.getByRole('link', { name: 'Compară acum' }).click();
  await page.waitForSelector('table');
  ok(await page.locator('thead th a[href^="/properties/"]').count() === 3, 'comparare: 3 coloane');
  await page.screenshot({ path: out + 'e2e-compare.png' });

  // 8. Calculator
  await page.goto(B + '/mortgage-calculator?price=100000');
  await page.fill('#m-downPayment', '0');
  await page.fill('#m-annualRate', '6');
  await page.selectOption('#m-years', '30');
  const rate = await page.textContent('[data-testid=monthly-payment]');
  ok(/600/.test(rate.replace(/\D/g, '')), `calculator: 100 000 €, 6%, 30 ani → ${rate.trim()} (referință 599,55)`);

  // 9. Scădere de preț → notificare
  execSync('npm run demo:price-drop --silent', { cwd: BACKEND_DIR });
  await page.goto(B + '/');
  const bell = page.getByRole('button', { name: /Notificări/ });
  await page.waitForTimeout(1200);
  ok(/necitite/.test(await bell.getAttribute('aria-label')), 'notificare de scădere a prețului la clopoțel');
  await bell.click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: out + 'e2e-bell.png' });

  // 10. 404
  await page.goto(B + '/ceva-inexistent');
  ok(await page.waitForSelector('text=Pagina nu a fost găsită', { timeout: 8000 }).then(() => true, () => false), 'pagina 404');

  ok(errs.length === 0, `fără erori JS în consolă${errs.length ? ': ' + errs.join(' | ') : ''}`);
  console.log(`\n${n - fails}/${n} verificări trecute`);
  await b.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('EȘEC:', e.message); process.exit(1); });
