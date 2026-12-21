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
  await pg.evaluate(() => { const g = window.__game; g.save.coins = 99999; g.save.owned = [0,1,2,3,4,5,6]; g.save.eq = 5; g.save.eq2 = 1; });
  await pg.evaluate(() => document.getElementById('bPlay').click()); await pg.waitForTimeout(800);
  await pg.screenshot({ path: path.join(outDir, '3-play-start.png') });
  for (const lv of [1, 3]) {
    await pg.evaluate(l => { const g = window.__game; g.setLevel(l); g.startPlay(); g.inp.mx = 0.4; g.inp.mz = 0.2; }, lv);
    for (let k = 0; k < (lv === 3 ? 12 : 5); k++) {
      await pg.evaluate(() => { const g = window.__game; for (let j = 0; j < 60; j++) { g.P.hp = g.P.maxhp; g.inp.mx = Math.sin(j / 20 + g.run.t); g.inp.mz = Math.cos(j / 25 + g.run.t); g.step(1 / 60); if (g.state === 'perk') { const c = document.querySelector('#perkList .card,#perkList > *'); if (c) c.click(); } } });
      await pg.waitForTimeout(250);
    }
    await pg.screenshot({ path: path.join(outDir, '4-play-lv' + lv + '.png') });
    log.push('lv' + lv + ' kills=' + (await pg.evaluate(() => window.__game.run.kills)) + ' boss=' + (await pg.evaluate(() => !!window.__game.boss)));
  }
  await pg.evaluate(() => { const g = window.__game; g.setLevel(6); g.startPlay(); g.spawnBoss(); g.boss.x = g.P.x + 4; g.boss.z = g.P.z - 9; for (let i = 0; i < 4; i++) g.spawnEnemy(false, 'horror'); for (let i = 0; i < 6; i++) g.spawnEnemy(false, 'zombie'); });
  for (let k = 0; k < 3; k++) { await pg.evaluate(() => { const g = window.__game; for (let j = 0; j < 40; j++) { g.P.hp = g.P.maxhp; g.step(1 / 60); } }); await pg.waitForTimeout(200); }
  await pg.screenshot({ path: path.join(outDir, '6-boss.png') });
  log.push('EN ' + (await pg.evaluate(() => window.__game.enemies.slice(0, 6).map(e => [e.fbxKey, e.dead, +e.rise.toFixed(2), +e.hp.toFixed(0), +(e.model.rotation.x).toFixed(2), +e.g.position.y.toFixed(2), (e.limbs || []).length].join(',')).join(' | '))));
  log.push('fbx=' + (await pg.evaluate(() => JSON.stringify(window.__game.fbx))));
  await pg.evaluate(() => { const g = window.__game; g.setLevel(3); g.startPlay(); g.spawnBoss(); g.boss.x = g.P.x + 2; g.boss.z = g.P.z - 8; for (let i = 0; i < 5; i++) g.spawnEnemy(false, 'spider'); });
  for (let k = 0; k < 3; k++) { await pg.evaluate(() => { const g = window.__game; for (let j = 0; j < 40; j++) { g.P.hp = g.P.maxhp; g.step(1 / 60); } }); await pg.waitForTimeout(200); }
  await pg.screenshot({ path: path.join(outDir, '11-spider.png') });
  log.push('spclips=' + (await pg.evaluate(() => JSON.stringify(window.__game.fbx))));
  await pg.evaluate(() => { const g = window.__game; g.useNova(); for (const e of g.enemies.slice(0, 3)) { e.hp = 1; } for (let j = 0; j < 6; j++) g.step(1 / 60); }); await pg.waitForTimeout(120);
  await pg.screenshot({ path: path.join(outDir, '12-vfx-nova.png') });
  for (const lvn of [3, 9]) { await pg.evaluate((n) => { const g = window.__game; g.setLevel(n); g.startPlay(); g.spawnBoss(); g.boss.x = g.P.x + 1; g.boss.z = g.P.z - 7; for (let j = 0; j < 90; j++) { g.P.hp = g.P.maxhp; g.step(1 / 60); } }, lvn); await pg.waitForTimeout(150); await pg.screenshot({ path: path.join(outDir, '15-boss-' + lvn + '.png') }); }
  await pg.evaluate(() => { const g = window.__game; g.setLevel(5); g.startPlay(); for (let i = 0; i < 4; i++) g.spawnEnemy(false, 'webspider'); for (let i = 0; i < 6; i++) g.spawnEnemy(false, 'warrior'); for (let j = 0; j < 90; j++) { g.P.hp = g.P.maxhp; g.step(1 / 60); } g.useSkill(); for (let j = 0; j < 8; j++) g.step(1 / 60); }); await pg.waitForTimeout(150);
  await pg.screenshot({ path: path.join(outDir, '13-skill.png') });
  await pg.evaluate(() => { const g = window.__game; g.save.loot.gem = 9; g.save.loot.key = 2; g.openQuestForTest && g.openQuestForTest(); document.getElementById('bQuest') && document.getElementById('bQuest').click(); }); await pg.waitForTimeout(200);
  await pg.screenshot({ path: path.join(outDir, '14-quest.png') });
  await pg.evaluate(() => { const g = window.__game; g.save.loot = { bone: 3, crystal: 7, gem: 1 }; g.save.wlv = { 5: 2 }; g.showShop('f'); }); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(outDir, '7-forge.png') });
  await pg.evaluate(() => { window.__game.showShop('a'); }); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(outDir, '8-armor.png') });
  await pg.evaluate(() => { const g = window.__game; g.save.helm = [0,1,2,3,4]; g.save.helmEq = 3; g.save.armEq = 2; g.save.bootEq = 0; document.getElementById('shopBack').click(); });
  await pg.evaluate(() => { const g = window.__game; g.setLevel(5); g.startPlay(); for (let j = 0; j < 22; j++) g.step(1 / 60); }); await pg.waitForTimeout(250);
  await pg.screenshot({ path: path.join(outDir, '10-wake.png') });
  await pg.evaluate(() => { const g = window.__game; for (let i = 0; i < 4; i++) g.spawnEnemy(false, 'zombie'); for (let i = 0; i < 3; i++) g.spawnEnemy(false, 'rogue'); g.inp.aim = true; g.inp.ax = 1; g.inp.az = 0.2; for (let j = 0; j < 140; j++) { g.P.hp = g.P.maxhp; g.inp.mx = 0.3; g.inp.mz = 0.1; g.step(1 / 60); } }); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(outDir, '9-helm.png') });
  await pg.evaluate(() => { window.__game.useNova(); }); await pg.waitForTimeout(150);
  await pg.screenshot({ path: path.join(outDir, '5-nova.png') });
  log.push('ERRBOX-END: ' + (await pg.evaluate(() => document.getElementById('err').textContent)));
  fs.writeFileSync(path.join(outDir, 'log.txt'), log.join('\n'));
  console.log(log.join('\n'));
  await b.close();
})();
