import { chromium } from 'playwright';

const angles = [0, 90, 180, 270];
const file = process.argv[2] || 'model.glb';
const outPrefix = process.argv[3] || 'shot';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
for (const angle of angles) {
  await page.goto(`http://127.0.0.1:8934/index.html?file=${file}&angle=${angle}`);
  await page.waitForFunction(() => window.__status === 'rendered' || (window.__status || '').startsWith('error'), { timeout: 20000 });
  const status = await page.evaluate(() => window.__status);
  if (status.startsWith('error')) {
    console.error(`angle ${angle}: ${status}`);
    continue;
  }
  const verts = await page.evaluate(() => window.__vertexCount);
  await page.screenshot({ path: `${outPrefix}-${angle}.png` });
  console.log(`angle ${angle}: ok, vertices=${verts}`);
}
await browser.close();
