import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const base = 'http://127.0.0.1:4173';
const out = fileURLToPath(new URL('../../references/final/', import.meta.url));
const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'ru-RU' });
const failures = [];
const internalPaths = new Set(['/','/index.html','/spektakli.html','/artisty.html','/artist.html','/teatr.html','/zritelyam.html','/info.html','/news.html','/documents.html','/privacy.html']);

for (const width of [320, 375, 768]) {
  for (const path of ['/?skip','/artisty.html','/artist.html?a=salnikov-vladimir','/documents.html']) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height: 844 });
    try {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, inner: innerWidth }));
      assert.ok(dimensions.scroll <= width + 1, `${path} @${width}: ${dimensions.scroll}`);
    } catch (error) { failures.push(error.message); }
    await page.close();
  }
}

const allLinks = new Set();
for (const path of ['/?skip','/spektakli.html','/artisty.html','/artist.html?a=salnikov-vladimir','/teatr.html','/zritelyam.html','/info.html?topic=safety','/news.html','/documents.html','/privacy.html']) {
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  const links = await page.locator('a[href]').evaluateAll(anchors => anchors.map(a => a.href));
  for (const href of links) {
    const url = new URL(href);
    if (url.origin !== base) continue;
    allLinks.add(url.pathname + url.search);
    if (!internalPaths.has(url.pathname) && !url.pathname.startsWith('/docs/')) failures.push(`Неизвестный внутренний путь ${url.pathname}`);
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (url.pathname === new URL(page.url()).pathname && !await page.evaluate(anchorId => Boolean(document.getElementById(anchorId)), id)) failures.push(`Отсутствует якорь ${url.hash} на ${url.pathname}`);
    }
  }
  await page.close();
}
for (const path of allLinks) {
  const response = await context.request.head(base + path);
  if (response.status() >= 400) failures.push(`${response.status()} ${path}`);
}

for (const [name, width] of [['desktop',1440],['mobile',390]]) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height: 900 });
  await page.goto(base + '/?skip', { waitUntil: 'networkidle' });
  await page.locator('.ft').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}footer-${name}.png` });
  await page.close();
}

{
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/?skip', { waitUntil: 'networkidle' });
  try {
    await page.locator('.hd__ib').click();
    await page.waitForLoadState('networkidle');
    assert.ok(await page.locator('html.bvi-on').count());
  } catch (error) { failures.push(`BVI mobile: ${error.message}`); }
  await page.close();
}
{
  const page = await context.newPage();
  await page.goto(base + '/teatr.html', { waitUntil: 'networkidle' });
  try {
    await page.locator('#ry').fill('1980');
    await page.locator('[data-ringf] button').click();
    assert.ok(!(await page.locator('[data-ringout]').textContent()).includes('Введите год'));
  } catch (error) { failures.push(`Theatre ring: ${error.message}`); }
  await page.close();
}

console.log(JSON.stringify({ widths: [320,375,768], localLinksChecked: allLinks.size, failures }, null, 2));
await browser.close();
if (failures.length) process.exitCode = 1;
