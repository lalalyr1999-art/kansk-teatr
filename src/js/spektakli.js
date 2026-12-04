// Компактный репертуар: подробные материалы находятся на отдельных страницах спектаклей.
import { shows, showUrl } from '../data/shows.js';
import { $, $$, initChrome } from './chrome.js';
import { EV, MS, picS, srcset } from './buy.js';

initChrome();
const box = $('[data-rep]');
const kindNames = { 'Детям': 'Детям и семьям', 'Взрослым': 'Вечерний репертуар', 'Мероприятия': 'Мероприятия', 'Читакли': 'Читакли' };

const row = (s, i) => {
  const dates = EV.filter(event => event.title === s.title);
  const next = dates[0];
  const meta = [s.author, s.genre, s.dur || next?.dur, s.age].filter(Boolean).join(' · ');
  const photo = s.img
    ? `<img src="${picS(s.img)}" srcset="${srcset(s.img)}" sizes="(max-width:600px) 112px, 220px" alt="Сцена из спектакля «${s.title}»" loading="${i < 4 ? 'eager' : 'lazy'}">`
    : `<div class="rp__empty"><span>Канский<br>драматический театр</span><b>${s.title}</b></div>`;
  return `<a class="rp" href="${showUrl(s)}" data-kind="${s.kind}" aria-label="Подробнее о спектакле «${s.title}»">
    <div class="rp__ph">${photo}${next ? `<span class="rp__next">${new Date(next.date).getDate()} ${MS[new Date(next.date).getMonth()]}</span>` : ''}</div>
    <div class="rp__tx">
      <p class="rp__k">${kindNames[s.kind] || s.kind} · ${s.hall}</p>
      <h2 class="rp__t">${s.title}</h2>
      <p class="rp__m">${meta}</p>
      ${s.pk ? '<p class="rp__pk">Пушкинская карта</p>' : ''}
    </div><span class="rp__go" aria-hidden="true">Подробнее →</span></a>`;
};

box.innerHTML = shows.map(row).join('');
$('[data-kind]').addEventListener('click', event => {
  const button = event.target.closest('[data-k]'); if (!button) return;
  $$('[data-k]').forEach(item => item.classList.toggle('on', item === button));
  $$('.rp', box).forEach(item => { item.hidden = button.dataset.k !== 'all' && item.dataset.kind !== button.dataset.k; });
});
