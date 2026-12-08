import { shows, showSlug } from '../data/shows.js';
import { people } from '../data/people.js';
import { artistUrl } from '../data/people-util.js';
import { $, initChrome } from './chrome.js';
import { EV, MS, WS, pic, picS, srcset, time } from './buy.js';

initChrome();
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const params = new URLSearchParams(location.search);
const show = shows.find(item => showSlug(item.title) === params.get('s')) || shows.find(item => item.title === params.get('title'));
const root = $('[data-show]');

if (!show) {
  document.title = 'Спектакль не найден — Канский драматический театр';
  root.innerHTML = '<section class="show-missing"><h1 class="ph__t">Спектакль не найден</h1><p>Возможно, адрес страницы изменился.</p><a class="btn btn--buy" href="/spektakli.html">Вернуться к репертуару</a></section>';
} else {
  const dates = EV.filter(event => event.title === show.title);
  const first = dates[0];
  const imageName = show.img || first?.img;
  const personByName = new Map(people.map(person => [person.name, person]));
  const names = [...personByName.keys()].sort((a, b) => b.length - a.length).map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const namePattern = names.length ? new RegExp(`(?<![\\p{L}])(${names.join('|')})(?![\\p{L}])`, 'gu') : null;
  const linkPeople = value => {
    const text = escape(value);
    return namePattern ? text.replace(namePattern, name => `<a href="${artistUrl(personByName.get(name))}">${name}</a>`) : text;
  };
  const kindNames = { 'Детям': 'Детям и семьям', 'Взрослым': 'Вечерний репертуар', 'Мероприятия': 'Мероприятия', 'Читакли': 'Читакли' };
  const hero = imageName
    ? `<img src="${show.heroImg || picS(imageName)}"${show.heroImg ? '' : ` srcset="${srcset(imageName)}" sizes="100vw"`} alt="Сцена из спектакля «${escape(show.title)}»"${show.heroPosition ? ` style="object-position:${show.heroPosition}"` : ''}>`
    : `<div class="show__poster"><span>Канский драматический театр</span><b>${escape(show.title)}</b></div>`;
  const gallery = show.photos ? `<section class="show__section" aria-labelledby="show-photos"><h2 id="show-photos">Фотографии</h2><div class="show__gallery">${Array.from({ length: show.photos }, (_, i) => {
    const n = String(i + 1).padStart(3, '0');
    return `<a href="/img/shows/${show.img}/full/${n}.webp" target="_blank" rel="noopener" aria-label="Открыть фотографию ${i + 1}"><img src="/img/shows/${show.img}/thumb/${n}.webp" alt="Сцена из спектакля «${escape(show.title)}», фотография ${i + 1}" loading="lazy"></a>`;
  }).join('')}</div></section>` : '';
  const teaser = show.video ? `<section class="show__section"><h2>Тизер спектакля</h2><video class="show__video" controls preload="none" playsinline poster="${pic(show.img)}"><source src="/video/shows/${show.video}.mp4" type="video/mp4">Ваш браузер не поддерживает видео. <a href="/video/shows/${show.video}.mp4">Открыть тизер</a>.</video></section>` : '';
  const credits = show.credits?.length ? `<section class="show__section"><h2>Постановочная команда</h2><ul class="show__credits">${show.credits.map(item => `<li>${escape(item)}</li>`).join('')}</ul></section>` : '';
  const cast = show.cast?.length ? `<section class="show__section" id="show-cast"><h2>В ролях</h2><ul class="show__cast">${show.cast.map(item => {
    const [role, actors] = item.split(/\s+—\s+(.+)/).slice(0, 2);
    return `<li><span>${escape(role || '')}</span><div>${linkPeople(actors || item)}</div></li>`;
  }).join('')}</ul></section>` : '';
  const description = show.text || first?.lead || '';
  const hasMaterials = Boolean(description || credits || cast || gallery || teaser);
  const datesHtml = dates.length ? `<div class="show__dates">${dates.map(event => {
    const date = new Date(event.date);
    return `<a class="dt" href="tel:+73916122774" aria-label="Купить в кассе: ${escape(show.title)}, ${date.getDate()} ${MS[date.getMonth()]}, ${time(date)}"><b>${date.getDate()} ${MS[date.getMonth()]}</b><span>${WS[date.getDay()]}, ${time(date)}</span><small>Купить в кассе · от ${event.price} ₽</small></a>`;
  }).join('')}</div>` : '<p class="show__soon">Новые даты появятся в афише. <a href="tel:+73916122774">Уточнить в кассе</a></p>';

  document.title = `${show.title} — Канский драматический театр`;
  $('meta[name="description"]').content = `${show.title}. ${show.author}. Описание, артисты и ближайшие даты в Канском драматическом театре.`;
  root.innerHTML = `<article class="show${hasMaterials ? '' : ' show--no-materials'}">
    <header class="show__hero">${hero}<div class="show__shade"></div><div class="show__head"><a class="show__back" href="/spektakli.html">← Весь репертуар</a><p class="ph__k">${kindNames[show.kind] || show.kind}</p><h1>${escape(show.title)}</h1><p class="show__meta">${escape([show.author, show.genre].filter(Boolean).join(' · '))}</p></div></header>
    <div class="show__body">
      <div class="show__main" id="show-content">
        ${description ? `<section class="show__section show__description" id="show-description"><h2>О спектакле</h2><p class="show__lead">${escape(description)}</p>${show.premiere ? `<p class="show__premiere">${escape(show.premiere)}</p>` : ''}${show.notice ? `<p class="show__notice"><b>Внимание!</b>${escape(show.notice)}</p>` : ''}</section>` : ''}
        ${credits}${cast}${gallery}${teaser}
      </div>
      <aside class="show__aside"><div class="show__facts"><p><span>Возраст</span><b>${escape(show.age)}</b></p><p><span>Сцена</span><b>${escape(show.hall)}</b></p>${show.dur || first?.dur ? `<p><span>Продолжительность</span><b>${escape(show.dur || first.dur)}</b></p>` : ''}${show.pk ? '<p class="show__pk">Участник программы<br>«Пушкинская карта»</p>' : ''}</div><section class="show__tickets"><h2>Ближайшие даты</h2>${datesHtml}</section></aside>
    </div>
    <nav class="show__bottom"><a href="/spektakli.html">← Все спектакли</a><a href="/#afisha">Афиша и билеты →</a></nav>
  </article>`;
}
