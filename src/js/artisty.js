import { people } from '../data/people.js';
import { leadership } from '../data/leadership.js';
import { FACE } from '../data/face.js';
import { artistUrl, portraitSrc, portraitSrcset } from '../data/people-util.js';
import { $, $$, initChrome } from './chrome.js';

initChrome();
const surname = person => person.name.split(' ').at(-1);
$('[data-people]').innerHTML = [...people]
  .sort((a, b) => surname(a).localeCompare(surname(b), 'ru'))
  .map(person => {
    const [x, y] = FACE[person.f] || [.5, .37];
    return `<a class="pp" role="listitem" href="${artistUrl(person)}"><span class="pp__ph" style="--x:${x};--y:${y}"><img src="${portraitSrc(person)}" srcset="${portraitSrcset(person)}" sizes="(max-width:600px) 30vw, 180px" alt="${person.name}" loading="lazy" width="720" height="1008"></span><strong>${person.name}</strong><span class="pp__more">Роли артиста →</span></a>`;
  }).join('');

$('[data-leadership]').innerHTML = `<div class="leadership-grid">${leadership.map(person => `<a class="leader-card" href="/leader.html?p=${person.slug}"><span class="leader-card__monogram" aria-hidden="true">${person.name.split(' ').map(word => word[0]).slice(-2).join('')}</span><span><small>${person.position}</small><strong>${person.name}</strong><i>Открыть страницу →</i></span></a>`).join('')}</div>`;
$('[data-staff]').innerHTML = '<div class="people-empty"><h2>Сотрудники театра</h2><p>Общий список сотрудников готовится к публикации. Имена и должности будут добавлены после подтверждения театром.</p><a class="btn btn--line" href="/info.html?topic=contacts">Контакты театра</a></div>';

const tabs = $$('[data-ptab]');
const panels = tabs.map(tab => document.getElementById(tab.dataset.ptab === 'artists' ? 'troupe' : tab.dataset.ptab));
function select(key, focus = false) {
  const index = Math.max(0, tabs.findIndex(tab => tab.dataset.ptab === key));
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
  if (focus) tabs[index].focus();
  history.replaceState(null, '', `#${tabs[index].dataset.ptab}`);
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => select(tab.dataset.ptab));
  tab.addEventListener('keydown', event => {
    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== null) { event.preventDefault(); select(tabs[next].dataset.ptab, true); }
  });
});
addEventListener('hashchange', () => select(location.hash.slice(1)));
select(location.hash.slice(1) || 'artists');
