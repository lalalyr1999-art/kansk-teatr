import { INFO, INFO_ORDER } from '../data/content.js';
import { $, initChrome } from './chrome.js';

initChrome();
const requested = new URLSearchParams(location.search).get('topic');
const key = Object.hasOwn(INFO, requested) ? requested : 'buy';
const item = INFO[key];

document.title = `${item.title} — Канский драматический театр`;
$('[data-crumb]').textContent = item.title;
$('[data-eyebrow]').textContent = item.eyebrow;
$('[data-title]').textContent = item.title;
$('[data-lead]').textContent = item.lead;
$('[data-sections]').innerHTML = item.sections.map(([title, html]) => `<section><h2>${title}</h2>${html}</section>`).join('');

$('[data-info-nav]').innerHTML = `<p>Зрителям</p>${INFO_ORDER.map(k => `<a href="/info.html?topic=${k}"${k === key ? ' class="on" aria-current="page"' : ''}>${INFO[k].title}</a>`).join('')}<a href="/documents.html">Официальные документы</a>`;

document.addEventListener('keydown', event => {
  if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
  const index = INFO_ORDER.indexOf(key);
  const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + INFO_ORDER.length) % INFO_ORDER.length;
  location.href = `/info.html?topic=${INFO_ORDER[next]}`;
});
