import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { shows, showUrl } from '../src/data/shows.js';
import { events } from '../src/data/events.js';
const out = fileURLToPath(new URL('../../verification/visual/', import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Yandex/YandexBrowser/Application/browser.exe', headless: true });
const noMaterials = shows.find(show => {
  const first = events.filter(event => event.title === show.title).sort((a, b) => a.date.localeCompare(b.date))[0];
  return !(show.text || first?.lead || show.credits?.length || show.cast?.length || show.photos || show.video);
});
if (!noMaterials) throw new Error('Не найден спектакль без материалов');
console.log(`Без материалов: ${noMaterials.title} — ${showUrl(noMaterials)}`);
for (const width of [390, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 1000 }, reducedMotion: 'reduce', locale: 'ru-RU' });
  await page.goto('http://127.0.0.1:4173/?skip', { waitUntil: 'networkidle' });
  for (const [name, selector] of [['afisha', '#afisha'], ['tiles-news', '#esche'], ['footer', '.ft']]) {
    const locator = page.locator(selector);
    await locator.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await locator.screenshot({ path: `${out}home-${name}-${width}.jpg`, type: 'jpeg', quality: 82 });
  }
  await page.goto('http://127.0.0.1:4173' + showUrl(noMaterials), { waitUntil: 'networkidle' });
  await page.locator('main').screenshot({ path: `${out}show-no-materials-${width}.jpg`, type: 'jpeg', quality: 85 });
  await page.close();
}
await browser.close();
