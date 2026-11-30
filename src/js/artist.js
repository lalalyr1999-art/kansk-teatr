import { people } from '../data/people.js';
import { FACE } from '../data/face.js';
import { slug, artistUrl } from '../data/people-util.js';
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

document.title = `${person.name} — Канский драматический театр`;
$('meta[name="description"]').content = `${person.name}, артист Канского драматического театра: полный список ролей и ближайшие спектакли.`;
const image = $('[data-aimg]');
image.src = `/img/w/people/${person.f}.webp`;
image.alt = `Артист Канского драматического театра ${person.name}`;
image.style.objectPosition = `${fx * 100}% ${Math.max(0, fy * 100 - 8)}%`;
$('[data-aname]').innerHTML = `${escape(words.slice(0, -1).join(' '))} <i>${escape(words.at(-1))}</i>`;

const roleItem = role => {
  const match = String(role).match(/^(.*?)(?:\s+[–-]\s+)([^–-]+)$/);
  return `<li><b>${escape(match ? match[2].trim() : role)}</b><span>${escape(match ? match[1].trim() : 'Спектакль репертуара')}</span></li>`;
};
const visibleRoles = person.roles.slice(0, 10);
const moreRoles = person.roles.slice(10);
$('[data-aroles]').innerHTML = `<div class="ar__roles-head"><h2 class="ar__h">Роли в спектаклях</h2><span>${person.roles.length}</span></div><ul>${visibleRoles.map(roleItem).join('')}</ul>${moreRoles.length ? `<details class="ar__all"><summary>Все роли · ещё ${moreRoles.length}</summary><ul>${moreRoles.map(roleItem).join('')}</ul></details>` : ''}`;

const normalize = value => String(value).toLocaleLowerCase('ru').replace(/[«»„“”"'ё]/g, char => char === 'ё' ? 'е' : '').replace(/[^a-zа-я0-9]+/gi, ' ').trim();
const roleTitles = person.roles.map(role => normalize(String(role).split(/\s+[–-]\s+/)[0]));
const mine = EV.filter(event => {
  const title = normalize(event.title);
  return roleTitles.some(role => role === title || (role.length > 12 && role.includes(title)));
}).slice(0, 3);
$('#arn-h').textContent = 'Ближайшие спектакли с участием артиста';
$('[data-anext]').innerHTML = mine.length ? mine.map(event => {
  const date = new Date(event.date);
  return `<button type="button" class="arx" data-buy="${event.id}"><img src="${picS(event.img)}" alt="" loading="lazy"><span class="arx__d"><b>${date.getDate()} ${MS[date.getMonth()]}</b> ${WS[date.getDay()]}, ${time(date)}</span><span class="arx__t">${escape(event.title)}</span><span class="arx__b">Выбрать места · от ${event.price} ₽</span></button>`;
}).join('') : '<div class="ar__empty"><p>В текущей демонстрационной афише нет подтверждённых дат с участием этого артиста.</p><a class="btn btn--line" href="/#afisha">Смотреть всю афишу</a></div>';
initBuy();

const previous = sorted[(index - 1 + sorted.length) % sorted.length];
const next = sorted[(index + 1) % sorted.length];
$('[data-apn]').innerHTML = `<a href="${artistUrl(previous)}"><small>← Предыдущий</small>${previous.name}</a><a href="${artistUrl(next)}"><small>Следующий →</small>${next.name}</a>`;
$('[data-afaces]').innerHTML = sorted.map((item, itemIndex) => {
  const [, y] = FACE[item.f] || [.5, .37];
  const offset = Math.max(0, Math.min(1, (y - .375) / .25)) * 100;
  return `<a href="${artistUrl(item)}" class="${itemIndex === index ? 'on' : ''}" aria-label="${item.name}" title="${item.name}"${itemIndex === index ? ' aria-current="page"' : ''}><img src="/img/w/people/${item.f}.webp" alt="" loading="lazy" style="object-position:50% ${offset.toFixed(0)}%"></a>`;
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
