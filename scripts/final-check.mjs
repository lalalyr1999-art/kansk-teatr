import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:4173';
const out = fileURLToPath(new URL('../../references/final/', import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'ru-RU' });
const failures = [];
const results = [];
const pages = [
  ['home', '/?skip'], ['repertoire', '/spektakli.html'], ['people', '/artisty.html'],
  ['artist', '/artist.html?a=salnikov-vladimir'], ['theatre', '/teatr.html'], ['visitors', '/zritelyam.html'],
  ['info', '/info.html?topic=safety'], ['news', '/news.html'], ['news-article', '/news.html?a=novyj-glavnyj'],
  ['documents', '/documents.html'], ['privacy', '/privacy.html']
];
const viewports = [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }]];

async function loadAllImages(page) {
  await page.evaluate(async () => {
    const step = Math.max(500, innerHeight * .8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 45));
    }
    scrollTo(0, document.documentElement.scrollHeight);
    await new Promise(resolve => setTimeout(resolve, 250));
  });
  await page.waitForTimeout(250);
}

for (const [viewportName, viewport] of viewports) {
  for (const [name, path] of pages) {
    const page = await context.newPage();
    await page.setViewportSize(viewport);
    const errors = [];
    page.on('pageerror', error => errors.push(`JS: ${error.message}`));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    try {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await loadAllImages(page);
      const audit = await page.evaluate(() => ({
        title: document.title,
        h1: document.querySelector('h1')?.textContent.trim() || '',
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth,
        emptyLinks: [...document.querySelectorAll('a')].filter(a => !a.getAttribute('href') || a.getAttribute('href') === '#').map(a => a.outerHTML.slice(0, 160)),
        oldSiteLinks: [...document.querySelectorAll('a[href]')].map(a => a.href).filter(href => href.includes('xn--80aj8afc')),
        brokenImages: [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.src),
        govImages: [...document.querySelectorAll('.ft__gov img')].map(img => ({ src: img.getAttribute('src'), width: img.naturalWidth })),
        buttons: document.querySelectorAll('button').length,
        links: document.querySelectorAll('a[href]').length
      }));
      if (!audit.h1) errors.push('Пустой H1');
      if (audit.scrollWidth > audit.innerWidth + 1) errors.push(`Overflow ${audit.scrollWidth}>${audit.innerWidth}`);
      if (audit.emptyLinks.length) errors.push(`Пустые ссылки: ${audit.emptyLinks.join(', ')}`);
      if (audit.oldSiteLinks.length) errors.push('Ссылки на прежний сайт');
      if (audit.brokenImages.length) errors.push(`Битые изображения: ${audit.brokenImages.join(', ')}`);
      if (audit.govImages.some(image => !image.width)) errors.push('Не загружен официальный логотип');
      results.push({ page: `${name}-${viewportName}`, ...audit, errors });
      if (errors.length) failures.push({ page: `${name}-${viewportName}`, errors });

      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(100);
      if (['home', 'people', 'artist', 'visitors', 'documents', 'info'].includes(name)) {
        await page.screenshot({ path: `${out}${name}-${viewportName}.png` });
      }
      if (name === 'home' || name === 'people') {
        const troupe = page.locator(name === 'home' ? '#lyudi' : '#troupe');
        await troupe.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await troupe.screenshot({ path: `${out}${name}-${viewportName}-troupe.png` });
      }
    } catch (error) {
      failures.push({ page: `${name}-${viewportName}`, errors: [error.stack] });
    }
    await page.close();
  }
}

// Главная: фильтры, месяцы, схема зала, клавиатура и меню.
{
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/?skip', { waitUntil: 'networkidle' });
  try {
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
    await page.locator('[data-cards] .card__ph').first().click();
    assert.equal(await page.locator('[data-buysheet]').getAttribute('aria-hidden'), 'false');
    const seat = page.locator('.seat:not(.t)').first();
    await page.waitForTimeout(120);
    await seat.focus();
    await page.keyboard.press('Space');
    assert.equal(await seat.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[data-pay]').isEnabled(), true);
    await page.locator('[data-pay]').click();
    assert.ok((await page.locator('[data-sum]').textContent()).includes('Оплата пока не подключена'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-buysheet]').getAttribute('aria-hidden'), 'true');
    results.push({ interaction: 'home-filters-menu-seats', ok: true });
  } catch (error) { failures.push({ interaction: 'home-filters-menu-seats', errors: [error.stack] }); }
  await page.close();
}

// Труппа и отдельная страница артиста.
{
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/artisty.html', { waitUntil: 'networkidle' });
  try {
    assert.equal(await page.locator('[data-people] .pp').count(), 23);
    const columns = await page.locator('[data-people]').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    assert.equal(columns, 3);
    await page.locator('[data-people] .pp').first().click();
    await page.waitForLoadState('networkidle');
    assert.ok(page.url().includes('/artist.html?a='));
    assert.equal(await page.locator('[data-aroles] li').count(), 0);
    await page.goto(base + '/artist.html?a=salnikov-vladimir', { waitUntil: 'networkidle' });
    assert.ok(await page.locator('[data-aroles] li').count() >= 10);
    const ratio = await page.locator('.ar__ph').evaluate(element => { const rect = element.getBoundingClientRect(); return rect.width / rect.height; });
    assert.ok(ratio > .7 && ratio < .8, `Коэффициент фото ${ratio}`);
    const details = page.locator('.ar__all');
    if (await details.count()) {
      await details.locator('summary').click();
      assert.equal(await details.getAttribute('open'), '');
    }
    results.push({ interaction: 'people-artist-vertical-photo-roles', ok: true, ratio });
  } catch (error) { failures.push({ interaction: 'people-artist-vertical-photo-roles', errors: [error.stack] }); }
  await page.close();
}

// Все темы официальной информации открываются как самостоятельные материалы.
{
  const page = await context.newPage();
  const topics = ['buy','return','rules','abonementy','pushkin','svo','access','age','org','quality','anticorruption','safety','antiterror','antinarcotics','antifraud','antitraffic','vacancies','offer','cookie','contacts'];
  for (const topic of topics) {
    try {
      await page.goto(`${base}/info.html?topic=${topic}`, { waitUntil: 'networkidle' });
      assert.ok((await page.locator('h1').textContent()).trim().length > 2);
      assert.ok(await page.locator('[data-sections] section').count() > 0);
      assert.ok(page.url().endsWith(`topic=${topic}`));
    } catch (error) { failures.push({ interaction: `info-${topic}`, errors: [error.stack] }); }
  }
  results.push({ interaction: 'all-info-topics', ok: !failures.some(f => f.interaction?.startsWith('info-')), count: topics.length });
  await page.close();
}

// Документы: полный список, поиск и категории.
{
  const page = await context.newPage();
  await page.goto(base + '/documents.html', { waitUntil: 'networkidle' });
  try {
    assert.equal(await page.locator('[data-documents] .document').count(), 48);
    await page.locator('[data-doc-search]').fill('устав');
    const found = await page.locator('[data-documents] .document').count();
    assert.ok(found > 0 && found < 48);
    await page.locator('[data-doc-search]').fill('');
    await page.locator('[data-cat="1"]').click();
    assert.ok(await page.locator('[data-documents] .document').count() > 0);
    results.push({ interaction: 'documents-search-categories', ok: true, found });
  } catch (error) { failures.push({ interaction: 'documents-search-categories', errors: [error.stack] }); }
  await page.close();
}

// Новости и фильтры репертуара.
{
  const page = await context.newPage();
  await page.goto(base + '/news.html', { waitUntil: 'networkidle' });
  try {
    assert.equal(await page.locator('.news-card').count(), 3);
    await page.locator('.news-card').first().click();
    await page.waitForLoadState('networkidle');
    assert.ok(await page.locator('.article--news h1').isVisible());
    await page.goto(base + '/spektakli.html', { waitUntil: 'networkidle' });
    const all = await page.locator('.rp:not([hidden])').count();
    await page.locator('[data-k="Детям"]').click();
    const kids = await page.locator('.rp:not([hidden])').count();
    assert.ok(kids > 0 && kids < all);
    results.push({ interaction: 'news-and-repertoire-filters', ok: true, all, kids });
  } catch (error) { failures.push({ interaction: 'news-and-repertoire-filters', errors: [error.stack] }); }
  await page.close();
}

console.log(JSON.stringify({ results, failures }, null, 2));
await browser.close();
if (failures.length) process.exitCode = 1;
