import { people } from '../data/people.js';
import { shows, showUrl } from '../data/shows.js';
import { FACE } from '../data/face.js';
import { slug, artistUrl, portraitSrc, portraitSrcset } from '../data/people-util.js';
import { $, initChrome } from './chrome.js';
import { initBuy, EV, MS, WS, picS, time } from './buy.js';

initChrome();
try {
  const referrer = document.referrer && new URL(document.referrer);
  if (referrer && referrer.origin === location.origin && !/artist\.html/.test(referrer.pathname)) {
    sessionStorage.setItem('ar-back', referrer.pathname + referrer.search + (referrer.pathname === '/' ? '#lyudi' : ''));
  }
  const back = sessionStorage.getItem('ar-back');
  if (back) $('.ar__back').href = back;
} catch {}

const surname = person => person.name.split(' ').at(-1);
const sorted = [...people].sort((a, b) => surname(a).localeCompare(surname(b), 'ru'));
const wanted = new URLSearchParams(location.search).get('a');
const index = Math.max(0, sorted.findIndex(person => slug(person) === wanted));
const person = sorted[index];
const [fx, fy] = FACE[person.f] || [.5, .37];
const words = person.name.split(' ');
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const normalize = value => String(value).toLocaleLowerCase('ru').replace(/[«»„“”"'ё]/g, char => char === 'ё' ? 'е' : '').replace(/[^a-zа-я0-9]+/gi, ' ').trim();

document.title = `${person.name} — Канский драматический театр`;
$('meta[name="description"]').content = `${person.name}, артист Канского драматического театра: полный список ролей и ближайшие спектакли.`;
const image = $('[data-aimg]');
image.src = `/img/w/people/${person.f}.webp`;
image.srcset = portraitSrcset(person);
image.sizes = '(max-width:800px) 100vw, 42vw';
image.alt = `Артист Канского драматического театра ${person.name}`;
image.style.objectPosition = `${fx * 100}% ${Math.max(0, fy * 100 - 8)}%`;
$('[data-aname]').innerHTML = `${escape(words.slice(0, -1).join(' '))} <i>${escape(words.at(-1))}</i>`;

const archivedRoles = person.roles.map(value => {
  const text = String(value);
  const title = text.match(/«([^»]+)»/)?.[1] || '';
  const dash = text.match(/^(.*?)(?:\s+[–-]\s+)(.*)$/);
  return { title, role: title ? (dash?.[2] || '') : text, source: text };
});
const currentRoles = shows.flatMap(show => (show.cast || []).filter(item => item.includes(person.name)).map(item => ({
  title: show.title,
  role: item.split(/\s+—\s+/)[0],
  href: showUrl(show)
})));
const seen = new Set();
const roles = [...currentRoles, ...archivedRoles].filter(item => {
  const key = normalize(`${item.title}|${item.role}`);
  if (seen.has(key)) return false;
  seen.add(key); return true;
});
const renderRole = item => {
  const known = shows.find(show => normalize(show.title) === normalize(item.title));
  const href = item.href || (known ? showUrl(known) : '');
  return `<li><b>${href ? `<a href="${href}">${escape(item.title || 'Роль в репертуаре театра')}</a>` : escape(item.title || item.role)}</b><span>${escape(item.role)}</span></li>`;
};
const visibleRoles = roles.slice(0, 10);
const moreRoles = roles.slice(10);
$('[data-aroles]').innerHTML = `<div class="ar__roles-head"><h2 class="ar__h">Роли в спектаклях</h2><span>${roles.length}</span></div><ul>${visibleRoles.map(renderRole).join('')}</ul>${moreRoles.length ? `<details class="ar__all"><summary>Все роли · ещё ${moreRoles.length}</summary><ul>${moreRoles.map(renderRole).join('')}</ul></details>` : ''}`;

const roleTitles = currentRoles.map(role => normalize(role.title));
const mine = EV.filter(event => roleTitles.includes(normalize(event.title))).slice(0, 3);
$('#arn-h').textContent = 'Ближайшие спектакли с участием артиста';
$('[data-anext]').innerHTML = mine.length ? mine.map(event => {
  const date = new Date(event.date);
  const currentShow = shows.find(show => show.title === event.title);
  return `<article class="arx"><img src="${picS(event.img)}" alt="" loading="lazy"><span class="arx__d"><b>${date.getDate()} ${MS[date.getMonth()]}</b> ${WS[date.getDay()]}, ${time(date)}</span><a class="arx__t" href="${showUrl(currentShow)}">${escape(event.title)}</a><button class="arx__b" type="button" data-buy="${event.id}">Выбрать места · от ${event.price} ₽</button></article>`;
}).join('') : '<div class="ar__empty"><p>В текущей демонстрационной афише нет подтверждённых дат с участием этого артиста.</p><a class="btn btn--line" href="/#afisha">Смотреть всю афишу</a></div>';
initBuy();

const previous = sorted[(index - 1 + sorted.length) % sorted.length];
const next = sorted[(index + 1) % sorted.length];
$('[data-apn]').innerHTML = `<a href="${artistUrl(previous)}"><small>← Предыдущий</small>${previous.name}</a><a href="${artistUrl(next)}"><small>Следующий →</small>${next.name}</a>`;
$('[data-afaces]').innerHTML = sorted.map((item, itemIndex) => {
  const [, y] = FACE[item.f] || [.5, .37];
  const offset = Math.max(0, Math.min(1, (y - .375) / .25)) * 100;
  return `<a href="${artistUrl(item)}" class="${itemIndex === index ? 'on' : ''}" aria-label="${item.name}" title="${item.name}"${itemIndex === index ? ' aria-current="page"' : ''}><img src="/img/w/people/${item.f}-360.webp" alt="" loading="lazy" style="object-position:50% ${offset.toFixed(0)}%"></a>`;
}).join('');

let touchX;
let touchY;
const article = $('.ar');
article.addEventListener('touchstart', event => {
  touchX = event.touches[0].clientX;
  touchY = event.touches[0].clientY;
}, { passive: true });
article.addEventListener('touchend', event => {
  const dx = event.changedTouches[0].clientX - touchX;
  const dy = event.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 2 && !event.target.closest('details, a, button')) location.href = artistUrl(dx < 0 ? next : previous);
});
