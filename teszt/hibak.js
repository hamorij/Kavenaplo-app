// Korábban javított hibák ellenőrzése, utánzott GitHub API-val és kitalált adatokkal. Futtatás: node teszt/hibak.js
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const gyoker = path.join(__dirname, '..'), var_ = ms => new Promise(r => setTimeout(r, ms));
const alap = () => Object.fromEntries([...Array(14)].map((_, i) => ['p' + i, { nev: 'Próba ' + (i + 1), marka: i % 2 ? 'Minta' : 'Teszt', arabica: 100, szint: 'Sötét', orles: 20 + i, g2: 18, g1: null, hely: 'Itt', koffeinmentes: false, mod: 1000 - i, ekstra: 'marad' }]));
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
async function nyit(b, adat = alap(), szeles = 390) {
  const c = await b.newContext({ viewport: { width: szeles, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(8000);
  const s = { d: adat, sha: 1, mod: 'ok', kes: 0, ment: [], hibak: [] };
  p.on('pageerror', e => s.hibak.push(e.message));
  await c.addInitScript(() => { if (!sessionStorage.volt) { sessionStorage.volt = 1; localStorage.setItem('kavenaplo_kulcs', 'proba'); } });
  await c.route('**/*', async r => {
    const q = r.request(), u = q.url();
    if (u.startsWith('https://x.test/')) return r.fulfill({ path: path.join(gyoker, u.slice(15) || 'index.html') });
    if (!u.startsWith('https://api.github.com/')) return r.abort();
    if (q.method() == 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    if (s.mod == 'all') return; if (s.mod == 'nincs') return r.abort();
    if (s.kes) await var_(s.kes);
    if (!u.endsWith('kavek.json')) return r.fulfill({ status: 404, headers: H, body: '{}' });
    if (q.method() == 'GET') return r.fulfill({ headers: H, json: { sha: '' + s.sha, content: Buffer.from(JSON.stringify(s.d)).toString('base64') } });
    const t = q.postDataJSON(); s.d = JSON.parse(Buffer.from(t.content, 'base64')); s.ment.push(t.message); s.sha++; return r.fulfill({ headers: H, json: {} });
  });
  await p.goto('https://x.test/'); await p.waitForSelector('article'); await var_(300);
  return { p, s, uzenet: () => p.locator('#toast span').innerText(), nyitva: i => p.locator(i).evaluate(d => d.open) };
}
const proba = {
  async 'a szerkesztő csak az átírt mezőt menti'(b) {
    const { p, s } = await nyit(b); await p.click('[data-id="p0"]'); s.d.p0.g2 = 99; s.d.p0.hely = 'Másik';
    await p.click('#tov summary'); await p.fill('#jegyzet', 'új'); await p.fill('#g1', '9,5'); await p.click('#save'); await var_(700);
    assert.deepEqual([s.d.p0.g2, s.d.p0.hely, s.d.p0.jegyzet, s.d.p0.g1, s.d.p0.ekstra], [99, 'Másik', 'új', 9.5, 'marad']);
  },
  async 'a mező törölhető, az őrlés naplózódik'(b) {
    const { p, s } = await nyit(b); await p.click('[data-id="p0"]'); await p.click('#tov summary'); await p.fill('#hely', ''); await p.fill('#orles', '15'); await p.check('#specialty'); await p.click('#save'); await var_(700);
    assert.deepEqual([s.d.p0.hely, s.d.p0.orles, s.d.p0.specialty, s.d.p0.naplo.length], ['', 15, true, 2]);
  },
  async 'az őrlés bezárás után is elmentődik'(b) {
    const { p, s } = await nyit(b); await p.click('[data-i="p0"][data-s="1"]'); await p.reload(); await var_(1200);
    assert.equal(s.d.p0.orles, 21); assert.equal(await p.evaluate(() => localStorage.kn_orles), undefined);
    await p.reload(); await var_(600); assert.equal(s.ment.length, 1);
  },
  async 'a visszatöltött őrlés nem írja felül a másik eszközt'(b) {
    const { p, s } = await nyit(b); await p.click('[data-i="p0"][data-s="1"]'); s.d.p0.orles = 5; await p.reload(); await var_(1200);
    assert.equal(s.d.p0.orles, 5); assert.equal(await p.locator('[data-a="p0"] output').innerText(), '5'); assert.equal(s.ment.length, 0);
  },
  async 'beragadt hálózatnál üzenet jön'(b) {
    const { p, s, nyitva } = await nyit(b); await p.click('[data-id="p0"]'); await p.click('#tov summary'); await p.fill('#jegyzet', 'x'); s.mod = 'all'; await p.click('#save'); await var_(16000);
    assert.match(await p.locator('#err').innerText(), /nem válaszolt/); assert.equal(await p.locator('#save').isEnabled(), true);
    s.mod = 'ok'; await p.click('#save'); await var_(700); assert.equal(s.d.p0.jegyzet, 'x'); assert.equal(await nyitva('#dlg'), false);
  },
  async 'mentés után a kávé látszik'(b) {
    const { p } = await nyit(b); await p.click('[data-m="p12"]'); await var_(700); await p.click('[data-a="p12"] [data-id]'); await p.click('#tov summary'); await p.fill('#jegyzet', 'x'); await p.click('#save'); await var_(1800);
    const t = await p.evaluate(() => [document.querySelector('[data-a="p12"]').getBoundingClientRect().top, document.querySelector('[data-a]').dataset.a]);
    assert.ok(t[0] >= 0 && t[0] < 500, 'hol van: ' + t); assert.equal(t[1], 'p12');
  },
  async 'net nélkül nem írja, hogy Frissítve'(b) {
    const { p, s, uzenet } = await nyit(b); s.mod = 'nincs'; await p.click('#t4'); await p.click('#rf'); await var_(500); assert.match(await uzenet(), /Nincs kapcsolat/);
    s.mod = 'ok'; await p.click('#t4'); await p.click('#rf'); await var_(500); assert.equal(await uzenet(), 'Frissítve');
  },
  async 'gyors állítások nem villognak'(b) {
    const { p, s } = await nyit(b); s.kes = 300; await p.click('[data-k="p0"][data-r="4"]'); await p.click('[data-ho="p1"]'); await p.click('#hqy');
    for (let i = 0; i < 20; i++) { assert.equal(await p.locator('[data-ho="p1"]').innerText(), 'Itthon van'); await var_(100); }
    assert.equal(s.d.p0.ertekeles, 4); assert.equal(s.d.p1.itthon, true);
  },
  async 'sikertelen gyors állítás visszaáll'(b) {
    const { p, s, uzenet } = await nyit(b); s.mod = 'nincs'; await p.click('[data-ho="p1"]'); await p.click('#hqy'); await p.click('[data-ho="p1"]'); await p.click('#hqy'); await p.click('[data-ho="p1"]'); await p.click('#hqy'); await p.click('[data-k="p0"][data-r="4"]'); await var_(700);
    assert.equal(await p.locator('[data-ho="p1"]').innerText(), 'Nincs itthon'); assert.equal(await p.getAttribute('[data-k="p0"][data-r="4"]', 'aria-pressed'), 'false'); assert.match(await uzenet(), /Nincs kapcsolat/);
  },
  async 'a szerkesztő rákérdez bezárás előtt'(b) {
    const { p, nyitva } = await nyit(b); let n = 0, igen = false; p.on('dialog', d => { n++; igen ? d.accept() : d.dismiss(); });
    await p.click('#new'); await p.click('#cancel'); assert.deepEqual([n, await nyitva('#dlg')], [0, false]);
    await p.click('#new'); await p.fill('#nev', 'Valami'); await p.click('#dlg .x'); assert.deepEqual([n, await nyitva('#dlg')], [1, true]);
    await p.keyboard.press('Escape'); await var_(100); assert.deepEqual([n, await nyitva('#dlg')], [2, true]);
    igen = true; await p.click('#cancel'); assert.deepEqual([n, await nyitva('#dlg')], [3, false]);
  },
  async 'új kávé egyszer kerül be'(b) {
    const { p, s } = await nyit(b); await p.click('#new'); await p.fill('#nev', 'Új kávé'); await p.click('#save'); await var_(700); assert.equal(Object.values(s.d).filter(k => k.nev == 'Új kávé').length, 1);
  },
  async 'közben törölt kávé: üzenet'(b) {
    const { p, s } = await nyit(b); await p.click('.gn[data-g="p0"]'); delete s.d.p0; await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await var_(500); await p.click('#gs');
    assert.match(await p.locator('#gerr').innerText(), /törölték/);
  },
  async 'hiányos vagy hibás recept'(b) {
    const d = alap(); d.p0.recept = { adag: 18, ital: [36, 40] }; d.p1.recept = { adag: '<i id="rossz">', ital: ['<i id="rossz">'], ido: [25], hofok: ['x'] };
    const { p, nyitva } = await nyit(b, d); await p.click('[data-ko="p0"]'); assert.equal(await nyitva('#kd'), true); assert.match(await p.locator('#kout').innerText(), /18 g kávéból 36–40 g ital\./);
    await p.click('#kc'); await p.click('[data-ko="p1"]'); assert.equal(await nyitva('#kd'), true); assert.equal(await p.locator('#rossz').count(), 0);
  },
  async 'kijelentkezés után nem marad adat'(b) {
    const { p, s } = await nyit(b); s.kes = 500; await p.click('#t4'); await p.click('#rf'); await p.click('#t4'); await p.click('#gh'); await p.click('#cout'); await var_(1800);
    assert.deepEqual(await p.evaluate(() => [...["kulcs", "adat", "logok"].map(x => localStorage.getItem("kavenaplo_" + x)), document.querySelectorAll('[data-a]').length]), [null, null, null, 0]);
  },
  async 'színséma és sötét mód megmarad'(b) {
    const { p, s } = await nyit(b); const hatter = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor), regi = await hatter();
    await p.click('#t4'); await p.click('[data-se="kek"]'); const kek = await hatter(); await p.click('[data-vs="dark"]'); const sotet = await hatter();
    assert.equal(new Set([regi, kek, sotet]).size, 3); await p.reload(); await p.waitForSelector('article'); assert.equal(await hatter(), sotet);
    await p.click('#t4'); await p.click('[data-vs=""]'); await p.click('[data-se=""]'); assert.equal(await hatter(), regi); assert.deepEqual(s.ment, []); assert.deepEqual(s.hibak, []);
  },
  async 'a kártya részletei nyitva maradnak, a szimpla adag felülre kerül'(b) {
    const d = alap(); d.p0.g2 = null; d.p0.g1 = 9; d.p0.jegyzet = 'jegyzet'; const { p } = await nyit(b, d), a = p.locator('[data-a="p0"]');
    assert.match(await a.locator('.tiles').first().innerText(), /Szimpla adag\s+9 g/); await a.locator('summary').click(); await p.click('[data-k="p0"][data-r="3"]'); await var_(400);
    assert.equal(await a.locator('.note').isVisible(), true);
  },
  async 'az űrlapon a mentés mindig látszik, a rejtett hibás mező kinyílik'(b) {
    const { p, s } = await nyit(b); await p.click('#new'); const lent = () => p.evaluate(() => { const r = document.querySelector('#save').getBoundingClientRect(), d = document.querySelector('#dlg').getBoundingClientRect(); const f = document.querySelector('.foot').getBoundingClientRect(); return r.top > d.top && r.bottom <= d.bottom && Math.abs(f.bottom - d.bottom) < 2; });
    assert.ok(await lent()); await p.fill('#nev', 'X'); await p.click('#tov summary'); assert.ok(await lent()); await p.fill('#arabica', '200'); await p.click('#tov summary'); await p.click('#save');
    assert.equal(await p.locator('#arabica').isVisible(), true); assert.match(await p.locator('#err').innerText(), /0 és 100/); await p.fill('#arabica', '80'); await p.click('#save'); await var_(600);
    assert.equal(Object.values(s.d).find(k => k.nev == 'X').arabica, 80);
  },
  async 'itthon van: kérdez, minden méretben egyforma, a kép nem ugrik el'(b) {
    const d = alap(); d.p13.itthon = true; const { p, s, nyitva, uzenet } = await nyit(b, d), gomb = i => p.locator(`[data-ho="${i}"]`);
    assert.deepEqual(await p.evaluate(() => [...new Set([...document.querySelectorAll('.ho')].map(x => x.innerText))].sort()), ['Itthon van', 'Nincs itthon']);
    await gomb('p5').click(); assert.equal(await p.locator('#hqt').innerText(), 'Biztosan itthon van?'); await p.click('#hqn'); await var_(300); assert.equal(await nyitva('#hq'), false); assert.equal(s.ment.length, 0);
    await p.evaluate(() => { document.querySelector('#pg').scrollTop = document.querySelector('[data-a="p10"]').offsetTop - 300; }); await var_(200);
    const y = () => p.evaluate(() => document.querySelector('[data-a="p12"]').getBoundingClientRect().top), elott = await y();
    await gomb('p10').click(); await p.click('#hqy'); await var_(900); assert.ok(Math.abs(await y() - elott) < 3, elott + ' -> ' + await y()); assert.equal(s.d.p10.itthon, true); assert.equal(await gomb('p10').innerText(), 'Itthon van');
    await p.click('#toast button'); await var_(700); assert.equal(s.d.p10.itthon, false); assert.equal(await gomb('p10').innerText(), 'Nincs itthon');
    await gomb('p0').click(); await p.click('#hqy'); await var_(600); await gomb('p0').click(); assert.equal(await p.locator('#hqt').innerText(), 'Tényleg elfogyott?'); await p.click('#hqy'); await var_(600); assert.equal(s.d.p0.itthon, false); assert.match(await uzenet(), /elfogyott/);
  },
  async 'a szöveg nem jelölhető ki, a mezőkben igen'(b) {
    const { p } = await nyit(b), ki = () => p.evaluate(() => String(getSelection()).trim());
    await p.locator('article h2').first().dblclick(); assert.equal(await ki(), ''); await p.keyboard.press('Control+A'); assert.equal(await ki(), '');
    await p.click('.gn[data-g="p0"]'); await p.locator('#gt').dblclick(); assert.equal(await ki(), '');
    await p.fill('#gj', 'próba szöveg'); await p.locator('#gj').selectText(); assert.equal(await p.evaluate(() => { const e = document.querySelector('#gj'); return e.selectionEnd - e.selectionStart; }), 12);
    await p.keyboard.type('más'); assert.equal(await p.inputValue('#gj'), 'más');
  },
  async 'kis kijelzőn nem csúszik össze a fejléc'(b) {
    const { p } = await nyit(b, alap(), 320);
    const r = await p.evaluate(() => { const g = document.createRange(); g.selectNodeContents(document.querySelector('h1')); return [g.getBoundingClientRect().right, document.querySelector('#brew').getBoundingClientRect().left, document.documentElement.scrollWidth]; });
    assert.ok(r[0] <= r[1], String(r)); assert.equal(r[2], 320); await p.click('.gn[data-g="p0"]'); assert.equal(await p.locator('#gd').evaluate(d => d.scrollWidth - d.clientWidth), 0);
  },
};
(async () => {
  const b = await chromium.launch(), sor = Object.entries(proba); let rossz = 0;
  const munkas = async () => { for (let x; (x = sor.shift());) { try { await x[1](b); console.log('jó   ', x[0]); } catch (e) { rossz++; console.log('HIBA ', x[0], '\n', e.message.slice(0, 400)); } } };
  await Promise.all([1, 2, 3, 4].map(munkas)); await b.close(); console.log(rossz ? rossz + ' hiba' : 'Minden rendben'); process.exit(rossz ? 1 : 0);
})();
