import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { shows, showUrl } from '../src/data/shows.js';
import roleMap from '../src/data/people-roles.json' with { type: 'json' };
import { artistUrl } from '../src/data/people-util.js';

const people = Object.keys(roleMap).map(name => ({ name }));
const base = 'http://127.0.0.1:4173';
const out = fileURLToPath(new URL('../../verification/', import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Yandex/YandexBrowser/Application/browser.exe',
  headless: true,
});
const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'ru-RU', timezoneId: 'Asia/Yekaterinburg' });
const failures = [];
const results = [];
const internalUrls = new Set();
let activePage = '';
let activeErrors = [];

const watch = page => {
  page.on('pageerror', error => activeErrors.push(`JS: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') activeErrors.push(`Console: ${message.text()}`); });
  page.on('response', response => { if (response.status() >= 400) activeErrors.push(`${response.status()} ${response.url()}`); });
  page.on('requestfailed', request => { if (!request.url().startsWith('tel:')) activeErrors.push(`Request failed: ${request.url()} ${request.failure()?.errorText || ''}`); });
};

async function audit(page, label, { screenshot = false } = {}) {
  activePage = label;
  activeErrors = [];
  try {
    const response = await page.goto(base + label.split('|')[1], { waitUntil: 'networkidle', timeout: 30000 });
    assert.equal(response.status(), 200);
    await page.locator('main h1').first().waitFor({ state: 'visible' });
    await page.evaluate(() => { document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; }); });
    await page.waitForFunction(() => [...document.images].every(img => img.complete), undefined, { timeout: 15000 });
    const data = await page.evaluate(() => {
      const badAnchors = [...document.querySelectorAll('a')].filter(a => !a.getAttribute('href') || a.getAttribute('href') === '#').map(a => a.outerHTML.slice(0, 160));
      const badHashes = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(href => href.length > 1 && !document.getElementById(decodeURIComponent(href.slice(1))));
      const brokenImages = [...document.images].filter(img => img.src && img.complete && !img.naturalWidth).map(img => img.src);
      return {
        title: document.title,
        h1: document.querySelector('main h1')?.textContent.trim() || '',
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        badAnchors,
        badHashes,
        brokenImages,
        body: document.body.innerText,
        links: [...document.querySelectorAll('a[href]')].map(a => a.href),
      };
    });
    assert.ok(data.h1.length > 1, 'Пустой H1');
    assert.ok(data.scrollWidth <= data.width + 1, `Горизонтальная прокрутка ${data.scrollWidth}>${data.width}`);
    assert.deepEqual(data.badAnchors, [], 'Пустые ссылки');
    assert.deepEqual(data.badHashes, [], 'Якорь без цели');
    assert.deepEqual(data.brokenImages, [], 'Битые изображения');
    assert.ok(!/Полное описание этого спектакля|Демонстрационная схема|Quick Tickets|Лобозбров|II-ой|0\+\/3\+|3\+\/6\+|Нам 120 лет/.test(data.body), 'Найден старый текст или заглушка');
    for (const link of data.links) {
      const url = new URL(link);
      if (url.origin === base) internalUrls.add(url.href.split('#')[0]);
    }
    assert.deepEqual(activeErrors, [], 'Ошибки консоли или запросов');
    results.push({ page: label, ok: true, h1: data.h1, width: data.width });
    if (screenshot) {
      const name = label.split('|')[0];
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `${out}${name}.png` });
    }
  } catch (error) {
    failures.push({ page: label, errors: [...activeErrors, error.message] });
  }
}

const mainPages = [
  '/?skip', '/spektakli.html', '/artisty.html', '/teatr.html', '/zritelyam.html',
  '/molodezh.html', '/info.html?topic=buy', '/info.html?topic=pushkin',
  '/news.html', '/news.html?a=120-sezon', '/documents.html', '/privacy.html', '/leader.html',
];
for (const width of [375, 390, 768, 1024, 1440]) {
  const page = await context.newPage();
  watch(page);
  await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
  for (const path of mainPages) {
    const name = path === '/?skip' ? 'home' : path.split(/[?.]/)[0].replace('/', '');
    await audit(page, `${name}-${width}|${path}`, { screenshot: [390, 1440].includes(width) && ['/?skip', '/spektakli.html', '/molodezh.html', '/documents.html', '/teatr.html'].includes(path) });
  }
  await page.close();
}

// Каждая страница спектакля: мобильная и настольная версии, фотографии и ссылки.
for (const width of [390, 1440]) {
  const page = await context.newPage();
  watch(page);
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
  for (const show of shows) {
    const path = showUrl(show);
    await audit(page, `show-${width}|${path}`, { screenshot: ['Ромео и Джульетта', 'Мамуля'].includes(show.title) });
  }
  await page.close();
}

// Каждый артист: длинные роли, переносы и отсутствие наложений.
for (const width of [390, 1440]) {
  const page = await context.newPage();
  watch(page);
  await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
  for (const person of people) {
    const path = artistUrl(person);
    await audit(page, `artist-${width}|${path}`, { screenshot: person.name === 'Евгений Музыка' });
  }
  await page.close();
}

// Все внутренние ссылки, PDF и DOC должны отвечать успешно.
for (const url of [...internalUrls].sort()) {
  try {
    let response = await context.request.head(url, { timeout: 20000 });
    if ([403, 405].includes(response.status())) response = await context.request.get(url, { timeout: 20000 });
    assert.ok(response.status() >= 200 && response.status() < 400, `${response.status()} ${url}`);
  } catch (error) { failures.push({ link: url, errors: [error.message] }); }
}
results.push({ interaction: 'internal-links', ok: !failures.some(f => f.link), count: internalUrls.size });

// Все шесть тизеров: не только HTTP 200, но и читаемые метаданные и длительность.
for (const show of shows.filter(item => item.video)) {
  const page = await context.newPage();
  watch(page);
  activeErrors = [];
  try {
    await page.goto(base + showUrl(show), { waitUntil: 'networkidle' });
    await page.locator('video').evaluate(async video => {
      video.preload = 'metadata';
      video.load();
      if (video.readyState < 1) await new Promise((resolve, reject) => {
        video.addEventListener('loadedmetadata', resolve, { once: true });
        video.addEventListener('error', () => reject(new Error('video error')), { once: true });
        setTimeout(() => reject(new Error('video metadata timeout')), 15000);
      });
    });
    const duration = await page.locator('video').evaluate(video => video.duration);
    assert.ok(Number.isFinite(duration) && duration > 0, 'Нулевая длительность');
    const mediaErrors = activeErrors.filter(message => !(message.includes('/video/shows/') && message.includes('net::ERR_ABORTED')));
    assert.deepEqual(mediaErrors, []);
    results.push({ video: show.video, duration, ok: true });
  } catch (error) { failures.push({ video: show.video, errors: [...activeErrors, error.message] }); }
  await page.close();
}

// Основные сценарии: меню, фильтры, клик по всей плашке, новости, документы и молодёжь.
{
  const page = await context.newPage();
  watch(page);
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await page.goto(base + '/?skip', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('h1').textContent(), 'Канский драматический театр');
    assert.ok(!(await page.locator('[data-ribbon]').innerText()).includes('6 дек'));
    assert.ok(!(await page.locator('[data-cards]').innerText()).includes('6 дек'));
    await page.locator('[data-menu-open]').click();
    assert.equal(await page.locator('[data-menu]').getAttribute('aria-hidden'), 'false');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-menu]').getAttribute('aria-hidden'), 'true');
    await page.locator('[data-m="2027-01"]').click();
    assert.ok(await page.locator('[data-cards] .card').count() > 0);
    await page.locator('[data-f="kids"]').click();
    assert.ok(await page.locator('[data-cards] .card').count() > 0);
    await page.locator('[data-f="all"]').click();
    await page.locator('[data-m="2026-12"]').click();
    const buyHref = await page.locator('.card .btn--buy').first().getAttribute('href');
    assert.equal(buyHref, 'tel:+73916122774');
    const target = await page.locator('.card').first().evaluate(card => {
      const ph = card.querySelector('.card__ph');
      const r = ph.getBoundingClientRect();
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return el?.closest('a')?.getAttribute('href') || el?.outerHTML.slice(0, 100);
    });
    assert.ok(target.includes('show.html'), `Плашка не ведёт на спектакль: ${target}`);
    const phBox = await page.locator('.card__ph').first().boundingBox();
    assert.ok(phBox, 'Не найдена область фотографии в плашке');
    await Promise.all([
      page.waitForURL(/show\.html/),
      page.mouse.click(phBox.x + phBox.width / 2, phBox.y + phBox.height / 2),
    ]);
    assert.ok(await page.locator('.show__head h1').isVisible());
    await page.goto(base + '/?skip', { waitUntil: 'networkidle' });
    const mainNews = await page.locator('[data-news] .nw').first().innerText();
    await Promise.all([page.waitForURL(/news\.html\?a=/), page.locator('[data-news] .nw').first().click()]);
    const articleTitle = await page.locator('.article--news h1').textContent();
    assert.ok(mainNews.includes(articleTitle));
    await page.goto(base + '/documents.html', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('[data-documents] .document').count(), 48);
    await page.locator('[data-doc-search]').fill('устав');
    assert.ok(await page.locator('[data-documents] .document').count() > 0);
    await page.goto(base + '/molodezh.html', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.youth__placeholder').count(), 0);
    await page.locator('[data-ytab="volunteer"]').click();
    assert.ok(await page.locator('#volunteer').isVisible());
    assert.equal(await page.locator('#volunteer a[href^="mailto:"]').first().getAttribute('href'), 'mailto:teatrkansk@yandex.ru?subject=%D0%92%D0%BE%D0%BB%D0%BE%D0%BD%D1%82%D1%91%D1%80%D1%81%D1%82%D0%B2%D0%BE');
    await page.goto(base + '/artist.html?a=muzyka-evgenij', { waitUntil: 'networkidle' });
    if (await page.locator('.ar__all').count()) {
      await page.locator('.ar__all summary').click();
      assert.equal(await page.locator('.ar__all').getAttribute('open'), '');
    }
    results.push({ interaction: 'main-flows', ok: true });
  } catch (error) { failures.push({ interaction: 'main-flows', errors: [error.stack] }); }
  await page.close();
}

// Одинаковый юбилейный счётчик и симметрия нижних строк карточек.
{
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 1000 });
  try {
    await page.goto(base + '/?skip', { waitUntil: 'networkidle' });
    const homeDays = await page.locator('[data-y120d]').textContent();
    const footerBottoms = await page.locator('.card').evaluateAll(cards => cards.map(card => Math.round(card.querySelector('.card__f').getBoundingClientRect().bottom)));
    const groups = new Map();
    const rows = await page.locator('.card').evaluateAll(cards => cards.map((card, i) => ({ i, top: Math.round(card.getBoundingClientRect().top) })));
    rows.forEach(({ i, top }) => groups.set(top, [...(groups.get(top) || []), footerBottoms[i]]));
    for (const bottoms of groups.values()) assert.ok(Math.max(...bottoms) - Math.min(...bottoms) <= 1, 'Нижние строки карточек не выровнены');
    await page.goto(base + '/teatr.html', { waitUntil: 'networkidle' });
    const theatreDays = await page.locator('[data-cd="d"]').textContent();
    assert.equal(homeDays, theatreDays);
    results.push({ interaction: 'symmetry-and-anniversary', ok: true, days: homeDays });
  } catch (error) {
    failures.push({ interaction: 'symmetry-and-anniversary', errors: [error.stack] });
  }
  await page.close();
}

await writeFile(`${out}release-results.json`, JSON.stringify({ results, failures }, null, 2));
console.log(JSON.stringify({ checked: results.length, failures }, null, 2));
await browser.close();
if (failures.length) process.exitCode = 1;
