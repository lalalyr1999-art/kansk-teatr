import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const base = (process.env.SITE_BASE || 'http://127.0.0.1:4174/kansk-teatr').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'ru-RU' });
const failures = [];
const checked = [];

for (const path of ['/', '/spektakli.html', '/artisty.html', '/artist.html?a=salnikov-vladimir', '/info.html?topic=safety', '/news.html?a=novyj-glavnyj', '/documents.html']) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  try {
    await page.goto(base + path, { waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
        scrollTo(0, y);
        await new Promise(resolve => setTimeout(resolve, 60));
      }
    });
    await page.waitForTimeout(300);
    const audit = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.textContent.trim() || '',
      overflow: document.documentElement.scrollWidth - innerWidth,
      brokenImages: [...document.images].filter(image => image.complete && image.naturalWidth === 0).map(image => image.src),
      rootLinks: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(href => href.startsWith('/') && !href.startsWith('/kansk-teatr/'))
    }));
    if (!audit.h1) errors.push('Пустой H1');
    if (audit.overflow > 1) errors.push(`Overflow ${audit.overflow}`);
    if (audit.brokenImages.length) errors.push(`Битые изображения ${audit.brokenImages.join(', ')}`);
    if (audit.rootLinks.length) errors.push(`Ссылки без префикса ${audit.rootLinks.join(', ')}`);
    checked.push({ path, title: audit.title, errors });
  } catch (error) { errors.push(error.message); }
  if (errors.length) failures.push({ path, errors });
  await page.close();
}

{
  const page = await context.newPage();
  try {
    await page.goto(base + '/artisty.html', { waitUntil: 'networkidle' });
    await page.locator('[data-people] .pp').first().click();
    await page.waitForLoadState('networkidle');
    assert.ok(page.url().includes('/kansk-teatr/artist.html?a='));
    await page.goto(base + '/documents.html', { waitUntil: 'networkidle' });
    const documentUrl = await page.locator('.document').first().getAttribute('href');
    assert.ok(documentUrl.startsWith('/kansk-teatr/docs/'));
    const response = await context.request.head(new URL(documentUrl, base).href);
    assert.equal(response.status(), 200);
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.locator('[data-hbuy]').click();
    assert.equal(await page.locator('[data-buysheet]').getAttribute('aria-hidden'), 'false');
  } catch (error) { failures.push({ interaction: error.message }); }
  await page.close();
}

console.log(JSON.stringify({ base, checked, failures }, null, 2));
await browser.close();
if (failures.length) process.exitCode = 1;
