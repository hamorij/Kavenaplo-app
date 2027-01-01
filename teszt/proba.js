// Alapműködés ellenőrzése telefonméretben, utánzott GitHub API-val és kitalált adatokkal.
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const gyoker = path.join(__dirname, '..');
const kave = (nev, marka, orles, mod) => ({ nev, marka, arabica: 100, szint: 'Sötét', orles, g2: 18, g1: null, koffeinmentes: false, mod });
const fajlok = { 'kavek.json': Buffer.from(JSON.stringify(Object.fromEntries([...Array(14)].map((_, i) => ['p' + i, kave('Próba ' + (i + 1), i % 2 ? 'Minta' : 'Teszt', 20 + i, 1000 - i)])))) };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage();
  const hibak = []; p.on('pageerror', e => hibak.push(e.message));
  let sha = 1; const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  await c.addInitScript(() => localStorage.setItem('kavenaplo_kulcs', 'proba'));
  await c.route('**/*', r => {
    const q = r.request(), u = q.url();
    if (u.startsWith('https://api.github.com/')) {
      const f = u.split('/').pop();
      if (q.method() == 'OPTIONS') return r.fulfill({ status: 204, headers: H });
      if (q.method() == 'GET') return fajlok[f] ? r.fulfill({ headers: H, json: { sha: '' + sha, content: fajlok[f].toString('base64') } }) : r.fulfill({ status: 404, headers: H, body: '{}' });
      fajlok[f] = Buffer.from(q.postDataJSON().content, 'base64'); sha++; return r.fulfill({ headers: H, json: {} });
    }
    if (u.startsWith('https://x.test/')) return r.fulfill({ path: path.join(gyoker, u.slice(15) || 'index.html') });
    return r.abort();
  });
  const adat = i => JSON.parse(fajlok['kavek.json'])[i];
  await p.goto('https://x.test/'); await p.waitForSelector('article');
  assert.equal(await p.locator('article').count(), 3); assert.equal(await p.locator('.mi').count(), 6); assert.equal(await p.locator('.ro').count(), 5);
  await p.locator('article').first().locator('[data-s="-1"]').click(); await p.waitForTimeout(1400);
  assert.equal(adat('p0').orles, 19); assert.equal(adat('p0').naplo.length, 2);
  await p.locator('[data-ho="p5"]').click(); await p.click('#hqy'); await p.waitForTimeout(500);
  assert.equal(adat('p5').itthon, true); assert.equal(await p.locator('.lh').first().innerText(), 'Itthon van');
  await p.locator('article').first().getByText('Szerkesztés').click(); await p.click('#save'); await p.waitForSelector('#dlg:not([open])', { state: 'attached' });
  assert.equal(adat('p5').itthon, true);
  await p.click('#t4'); await p.click('#mn .x'); assert.equal(await p.locator('dialog[open]').count(), 0);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390); assert.deepEqual(hibak, []);
  await b.close(); console.log('Minden rendben');
})().catch(e => { console.error(e); process.exit(1); });
