import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = 'http://127.0.0.1:4173';
const out = fileURLToPath(new URL('../../references/', import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'ru-RU' });
await context.route('**/review-notes.js**', route => route.abort());
await context.route('**/supabase.co/**', route => route.abort());

for (const item of [
  { name: 'home-desktop', path: '/?skip', viewport: { width: 1440, height: 1000 } },
  { name: 'home-mobile', path: '/?skip', viewport: { width: 390, height: 844 } },
  { name: 'artist-mobile', path: '/artist.html?a=salnikov-vladimir', viewport: { width: 390, height: 844 } },
]) {
  const page = await context.newPage();
  await page.setViewportSize(item.viewport);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('review-notes') && !r.url().includes('supabase')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(base + item.path, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${out}baseline-${item.name}.png` });
  if (item.name.startsWith('home')) {
    await page.locator('#lyudi').screenshot({ path: `${out}baseline-${item.name}-people.png` });
  }
  console.log(item.name, JSON.stringify({ errors, scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth), innerWidth: item.viewport.width }));
  await page.close();
}
await browser.close();
