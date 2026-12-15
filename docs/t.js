const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 900 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/script\.google|googleusercontent|accounts\.google/, r => r.abort());
  await p.goto('http://localhost:8765/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#rjLink', { timeout: 15000 });
  console.log('link:', await p.textContent('#rjLink'));
  await p.click('#rjLink');
  await p.screenshot({ path: '/tmp/claude-0/rj.png' });
  console.log(await p.$$eval('#modal a', a => a.map(x => x.textContent + ' -> ' + x.getAttribute('href'))));
  await b.close();
})();
