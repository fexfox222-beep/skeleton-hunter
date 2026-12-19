// اختبار دخان: يفتح اللعبة بمتصفح حقيقي (three.js حقيقي) ويصور لقطات
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const outDir = path.join(__dirname, '..', 'ci-report'); fs.mkdirSync(outDir, { recursive: true });
  const log = [];
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 960, height: 440 } });
  pg.on('pageerror', e => log.push('PAGEERROR ' + e.message));
  pg.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push(m.type() + ': ' + m.text()); });
  await pg.goto('file://' + path.join(__dirname, '..', 'www', 'index.html'));
  try { await pg.waitForSelector('#loading', { state: 'hidden', timeout: 90000 }); log.push('loaded OK'); } catch (e) { log.push('LOAD TIMEOUT'); }
  await pg.waitForTimeout(1500);
  log.push('ERRBOX: ' + (await pg.evaluate(() => document.getElementById('err').textContent)));
  await pg.screenshot({ path: path.join(outDir, '1-menu.png') });
  await pg.evaluate(() => document.getElementById('bShop').click()); await pg.waitForTimeout(400);
  await pg.screenshot({ path: path.join(outDir, '2-shop.png') });
  await pg.evaluate(() => document.getElementById('shopBack').click());
  await pg.evaluate(() => { const g = window.__game; g.save.coins = 99999; });
  await pg.evaluate(() => document.getElementById('bPlay').click()); await pg.waitForTimeout(800);
  await pg.screenshot({ path: path.join(outDir, '3-play-start.png') });
  for (const [i, lv] of [[1, 1], [2, 3]]) {
    await pg.evaluate(l => { const g = window.__game; g.setLevel(l); g.startPlay(); g.inp.right = true; g.inp.fire = true; }, lv);
    for (let k = 0; k < 6; k++) {
      await pg.evaluate(() => { const g = window.__game; for (let j = 0; j < 40; j++) { g.P.hp = g.P.maxhp; g.inp.jump = (j % 20) < 6; g.step(1 / 60); } });
      await pg.waitForTimeout(250);
    }
    await pg.screenshot({ path: path.join(outDir, '4-play-lv' + lv + '.png') });
    log.push('lv' + lv + ' x=' + (await pg.evaluate(() => window.__game.P.x)) + ' kills=' + (await pg.evaluate(() => window.__game.run.kills)));
  }
  await pg.evaluate(() => { const g = window.__game; g.setLevel(3); g.startPlay(); g.P.x = g.LV.arenaX0 - 2; g.inp.right = false; g.inp.fire = true; });
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const g = window.__game; for (let j = 0; j < 90; j++) { g.P.hp = g.P.maxhp; g.step(1 / 60); } });
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(outDir, '5-boss.png') });
  log.push('ERRBOX-END: ' + (await pg.evaluate(() => document.getElementById('err').textContent)));
  fs.writeFileSync(path.join(outDir, 'log.txt'), log.join('\n'));
  console.log(log.join('\n'));
  await b.close();
})();
