// Репертуар: сведения из реестра театра, подробные материалы — из карточек спектаклей.
import { shows } from '../data/shows.js';
import { $, $$, initChrome } from './chrome.js';
import { initBuy, EV, MS, WS, picS, srcset, time } from './buy.js';

initChrome();
initBuy();
const box = $('[data-rep]');
const kindNames = { 'Детям': 'Детям и семьям', 'Взрослым': 'Вечерний репертуар', 'Мероприятия': 'Мероприятия', 'Читакли': 'Читакли' };

const gallery = s => {
  if (!s.photos) return '';
  const images = Array.from({ length: s.photos }, (_, i) => {
    const n = String(i + 1).padStart(3, '0');
    return `<a href="/img/shows/${s.img}/full/${n}.webp" target="_blank" rel="noopener" aria-label="Открыть фотографию ${i + 1} из спектакля «${s.title}»"><img src="/img/shows/${s.img}/thumb/${n}.webp" alt="Сцена из спектакля «${s.title}», фотография ${i + 1}" loading="lazy"></a>`;
  }).join('');
  return `<details class="rp__details rp__gallery"><summary>Фотографии · ${s.photos}</summary><div>${images}</div></details>`;
};

const teaser = s => s.video ? `<details class="rp__details rp__teaser"><summary>Смотреть тизер</summary><video controls preload="none" playsinline poster="/img/w/b/${s.img}.webp"><source src="/video/shows/${s.video}.mp4" type="video/mp4">Ваш браузер не поддерживает видео. <a href="/video/shows/${s.video}.mp4">Открыть тизер</a>.</video></details>` : '';
const listDetails = (title, items) => items?.length ? `<details class="rp__details"><summary>${title}</summary><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></details>` : '';

const row = (s, i) => {
  const ds = EV.filter(e => e.title === s.title), e0 = ds[0] || {};
  const meta = [s.author, s.genre, s.dur || e0.dur, s.age].filter(Boolean).join(' · ');
  const hall = s.hall || e0.hall;
  const photo = s.img
    ? `<img src="${picS(s.img)}" srcset="${srcset(s.img)}" sizes="(max-width:860px) 100vw, 56vw" alt="Сцена из спектакля «${s.title}»" loading="${i < 2 ? 'eager' : 'lazy'}">`
    : `<div class="rp__empty"><span>Канский<br>драматический театр</span><b>${s.title}</b></div>`;
  return `<article class="rp ${i % 2 ? 'rp--r' : ''}" data-kind="${s.kind}">
    <div class="rp__ph">${photo}${ds.length ? `<span class="rp__next">Ближайший — ${new Date(ds[0].date).getDate()} ${MS[new Date(ds[0].date).getMonth()]}</span>` : ''}</div>
    <div class="rp__tx">
      <p class="rp__k">${kindNames[s.kind] || s.kind}${hall ? ' · ' + hall : ''}</p>
      <h2 class="rp__t">${s.title}</h2>
      <p class="rp__m">${meta}</p>
      ${s.pk ? '<p class="rp__pk">Участник программы «Пушкинская карта»</p>' : ''}
      ${s.text ? `<p class="rp__d">${s.text}</p>` : ''}
      ${s.premiere ? `<p class="rp__premiere">${s.premiere}</p>` : ''}
      ${teaser(s)}${gallery(s)}${listDetails('Постановочная команда', s.credits)}${listDetails('В ролях', s.cast)}
      ${s.notice ? `<p class="rp__notice"><b>Внимание!</b> ${s.notice}</p>` : ''}
      ${ds.length ? `<div class="rp__dates">${ds.map(e => { const d = new Date(e.date); return `<button type="button" class="dt" data-buy="${e.id}"><b>${d.getDate()} ${MS[d.getMonth()]}</b><span>${WS[d.getDay()]}, ${time(d)}</span><small>от ${e.price} ₽</small></button>`; }).join('')}</div>`
        : '<p class="rp__soon">Новые даты появятся в афише. <a href="tel:+73916122774">Уточнить в кассе</a></p>'}
    </div></article>`;
};

box.innerHTML = shows.map(row).join('');
$('[data-kind]').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  $$('[data-k]').forEach(x => x.classList.toggle('on', x === b));
  $$('.rp', box).forEach(r => { r.hidden = b.dataset.k !== 'all' && r.dataset.kind !== b.dataset.k; });
});
