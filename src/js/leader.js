import { leadership } from '../data/leadership.js';
import { shows, showUrl } from '../data/shows.js';
import { $, initChrome } from './chrome.js';

initChrome();
const slug = new URLSearchParams(location.search).get('p');
const person = leadership.find(item => item.slug === slug) || leadership[0];
const root = $('[data-leader]');
if (!person) {
  root.innerHTML = '<section class="show-missing"><h1 class="ph__t">Материал готовится</h1><a class="btn btn--buy" href="/artisty.html#leadership">К руководству</a></section>';
} else {
  const initials = person.name.split(' ').map(word => word[0]).slice(-2).join('');
  document.title = `${person.name} — Канский драматический театр`;
  $('meta[name="description"]').content = `${person.name}, ${person.position} Канского драматического театра.`;
  const works = person.works.map(title => {
    const show = shows.find(item => item.title === title);
    return `<li>${show ? `<a href="${showUrl(show)}">${title}</a>` : title}</li>`;
  }).join('');
  root.innerHTML = `<article class="leader"><div class="leader__portrait" aria-hidden="true"><span>${initials}</span><small>Портрет будет добавлен театром</small></div><div class="leader__content"><a class="show__back" href="/artisty.html#leadership">← Люди театра</a><p class="ph__k">${person.position}</p><h1>${person.name}</h1><p class="leader__lead">${person.lead}</p><section><h2>Спектакли в Канском театре</h2><ul class="leader__works">${works}</ul></section><section><h2>Направления работы</h2><p>${person.plans}</p></section><p class="leader__source">Сведения опубликованы театром 23 октября 2026 года. <a href="/news.html?a=novyj-glavnyj">Читать новость о назначении →</a></p></div></article>`;
}
