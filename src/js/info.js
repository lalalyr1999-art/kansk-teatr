import { INFO, INFO_ORDER } from '../data/content.js';
import { $, initChrome } from './chrome.js';

initChrome();
const requested = new URLSearchParams(location.search).get('topic');
const key = Object.hasOwn(INFO, requested) ? requested : 'buy';
const item = INFO[key];

document.title = `${item.title} — Канский драматический театр`;
$('[data-crumb]').textContent = item.title;
$('[data-eyebrow]').textContent = item.eyebrow;
const title = $('[data-title]');
if (key === 'pushkin') title.innerHTML = '<a class="topic-title-link" href="https://www.culture.ru/pushkinskaya-karta" target="_blank" rel="noopener">Пушкинская карта <span aria-hidden="true">↗</span></a>';
else title.textContent = item.title;
$('[data-lead]').textContent = item.lead;
$('[data-sections]').innerHTML = item.sections.map(([title, html]) => `<section><h2>${title}</h2>${html}</section>`).join('');
const ticketTopics = [
  ['buy', 'Как купить', 'Выбор спектакля, мест и способы оформления'],
  ['return', 'Возврат', 'Сроки, размеры возврата и куда обратиться'],
  ['offer', 'Условия продажи', 'Договор и правовые положения без инструкций']
];
if (ticketTopics.some(([topic]) => topic === key)) {
  const guide = `<nav class="ticket-guide" aria-label="Три разных раздела о билетах">${ticketTopics.map(([topic, label, description]) => `<a href="/info.html?topic=${topic}"${topic === key ? ' class="on" aria-current="page"' : ''}><b>${label}</b><span>${description}</span></a>`).join('')}</nav>`;
  $('[data-sections]').insertAdjacentHTML('beforebegin', guide);
}

$('[data-info-nav]').innerHTML = `<p>Зрителям</p>${INFO_ORDER.map(k => `<a href="/info.html?topic=${k}"${k === key ? ' class="on" aria-current="page"' : ''}>${INFO[k].title}</a>`).join('')}<a href="/documents.html">Официальные документы</a>`;

document.addEventListener('keydown', event => {
  if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
  const index = INFO_ORDER.indexOf(key);
  const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + INFO_ORDER.length) % INFO_ORDER.length;
  location.href = `/info.html?topic=${INFO_ORDER[next]}`;
});
