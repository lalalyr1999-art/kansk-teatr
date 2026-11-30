import { NEWS } from '../data/content.js';
import { $, initChrome } from './chrome.js';

initChrome();
const slug = new URLSearchParams(location.search).get('a');
const article = NEWS.find(item => item.slug === slug);
const box = $('[data-news]');

if (article) {
  document.title = `${article.title} — Канский драматический театр`;
  $('[data-news-crumb]').textContent = 'Все новости';
  box.innerHTML = `<article class="article article--news"><p class="ph__k">${article.date}</p><h1>${article.title}</h1><p class="article__lead">${article.lead}</p><img class="article__cover" src="${article.image}" alt="${article.title}"><div class="article__body">${article.body}</div><nav class="article__bottom"><a href="/news.html">← Все новости</a><a href="/#afisha">Афиша и билеты</a></nav></article>`;
} else {
  box.innerHTML = `<header class="news-head"><p class="ph__k">Жизнь театра</p><h1>Новости</h1><p>Премьеры, назначения, гастроли и события 120-го сезона.</p></header><div class="news-list">${NEWS.map(item => `<a class="news-card" href="/news.html?a=${item.slug}"><img src="${item.image}" alt="" loading="lazy"><span><time>${item.date}</time><h2>${item.title}</h2><p>${item.lead}</p><b>Читать материал →</b></span></a>`).join('')}</div>`;
}
