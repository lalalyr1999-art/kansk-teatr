// Общие шапка, меню и подвал финального сайта.
import '@fontsource/onest/400.css'; import '@fontsource/onest/500.css'; import '@fontsource/onest/600.css';
import '@fontsource/playfair-display/400.css'; import '@fontsource/playfair-display/400-italic.css'; import '@fontsource/playfair-display/500.css';
import { FACADE } from '../data/facade.js';
import gsap from 'gsap';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const store = { get: key => { try { return localStorage.getItem(key); } catch { return null; } }, set: (key, value) => { try { localStorage.setItem(key, value); } catch {} } };
export const BVI = store.get('bvi') === '1';
export const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches || BVI;
const root = document.documentElement;
const home = location.pathname === '/' || /index\.html$/.test(location.pathname) || location.pathname.endsWith('/kansk-teatr/');
const local = href => {
  const hash = href.indexOf('#');
  return home && hash > 0 && href.startsWith('/') ? href.slice(hash) : href;
};

const HEADER = () => `
<div class="bvi" data-bvi hidden>
  <span>Размер шрифта <button type="button" data-fs="16">А</button><button type="button" data-fs="20" style="font-size:1.15rem">А</button><button type="button" data-fs="24" style="font-size:1.35rem">А</button></span>
  <span>Цвет <button type="button" data-th="bw">Ч/Б</button><button type="button" data-th="wb" style="background:#000;color:#fff">Б/Ч</button><button type="button" data-th="blue" style="background:#9DD1FF;color:#063462">Синий</button></span>
  <button type="button" data-bvi-toggle>Обычная версия</button>
</div>
<header class="hd" data-hd>
  <a class="hd__logo" href="/" aria-label="Канский драматический театр — на главную"><img src="/img/logo-cream-s.png" alt="" width="150" height="57"></a>
  <nav class="hd__nav" aria-label="Основное меню"><a href="${local('/#afisha')}">Афиша</a><a href="/spektakli.html">Спектакли</a><a href="/artisty.html">Люди театра</a><a href="/teatr.html">О театре</a><a href="/zritelyam.html">Зрителям</a><a href="/news.html">Новости</a></nav>
  <div class="hd__r">
    <button class="hd__ib" type="button" data-bvi-toggle aria-label="Версия для слабовидящих"><svg viewBox="0 0 22 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 7s4-6 10-6 10 6 10 6-4 6-10 6S1 7 1 7z"/><circle cx="11" cy="7" r="2.6"/></svg></button>
    <a class="hd__buy" href="${local('/#afisha')}">Билеты</a>
    <button class="hd__burg" type="button" data-menu-open aria-label="Открыть меню" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>
<div class="sheet sheet--menu" data-menu aria-hidden="true">
  <div class="sheet__bg" data-close></div>
  <div class="sheet__p" role="dialog" aria-modal="true" aria-label="Меню">
    <button class="x" type="button" data-close aria-label="Закрыть меню"></button>
    <nav class="mn"><a href="${local('/#afisha')}" data-close>Афиша и билеты</a><a href="/spektakli.html">Спектакли</a><a href="/artisty.html">Люди театра</a><a href="/teatr.html">О театре · 120 лет</a><a href="/news.html">Новости</a><a href="/zritelyam.html">Зрителям</a><a href="/info.html?topic=contacts">Контакты</a></nav>
    <p class="mn__gov"><a href="/info.html?topic=svo">Бесплатное посещение спектаклей участниками СВО и их семьями →</a></p>
    <a class="btn btn--buy" href="tel:+73916122774">Касса: 8 (39161) 2-27-74</a>
  </div>
</div>`;

const FOOTER = () => `
<footer class="ft" id="contacts">
  <div class="ft__top">
    <img class="ft__logo" src="/img/logo-cream-s.png" alt="Канский драматический театр" width="170" height="65" loading="lazy">
    <div class="ft__c"><h4>Касса</h4><a class="ft__big" href="tel:+73916122774">8 (39161) 2-27-74</a><p>вт–чт, сб–вс 10:00–18:00, пт до 16:00<br>обед 13:00–14:00, пн — выходной</p></div>
    <div class="ft__c"><h4>Адрес</h4><p>г. Канск, ул. 40 лет Октября, 31, стр. 1<br>рядом с сосновым бором</p><a class="ft__lk" href="/info.html?topic=contacts">Контакты и как добраться →</a></div>
    <div class="ft__c"><h4>Приёмная</h4><a class="ft__big" href="tel:+73916120379">8 (39161) 2-03-79</a><p><a href="mailto:teatrkansk@yandex.ru">teatrkansk@yandex.ru</a></p></div>
  </div>
  <div class="ft__soc"><a href="https://vk.ru/dramteatrkansk" target="_blank" rel="noopener">ВКонтакте</a><a href="https://t.me/kanskdrama" target="_blank" rel="noopener">Telegram</a><a href="https://ok.ru/kanskdrama" target="_blank" rel="noopener">Одноклассники</a><a href="https://max.ru/id2450002851_gos" target="_blank" rel="noopener">MAX</a></div>
  <nav class="ft__gov" aria-label="Официальные сервисы">
    <a href="https://www.culture.ru/" target="_blank" rel="noopener" aria-label="Культура.РФ"><img src="/img/gov/culture-rf.jpg" alt="Культура.РФ" loading="lazy"></a>
    <a href="https://cultura24.ru/" target="_blank" rel="noopener" aria-label="Культура24.РФ"><img src="/img/gov/cultura24.jpg" alt="Культура24.РФ" loading="lazy"></a>
    <a class="ft__gov-text" href="https://pos.gosuslugi.ru/" target="_blank" rel="noopener"><b>Решаем вместе</b><span>Госуслуги</span></a>
    <a href="https://bus.gov.ru/pub/info-card/104552" target="_blank" rel="noopener" aria-label="Независимая оценка качества на bus.gov.ru"><img src="/img/gov/bus.jpg" alt="Независимая оценка качества" loading="lazy"></a>
  </nav>
  <div class="ft__links">
    <nav aria-label="Зрителям"><a href="/info.html?topic=buy">Как купить билет</a><a href="/info.html?topic=return">Возврат билетов</a><a href="/info.html?topic=rules">Правила посещения</a><a href="/info.html?topic=abonementy">Абонементы</a><a href="/info.html?topic=pushkin">Пушкинская карта</a><a href="/info.html?topic=svo">Участникам СВО и семьям</a><a href="/info.html?topic=access">Доступная среда</a></nav>
    <nav aria-label="Официальная информация"><a href="/info.html?topic=org">Сведения об организации</a><a href="/documents.html">Документы и отчёты</a><a href="/info.html?topic=quality">Независимая оценка качества</a><a href="/info.html?topic=anticorruption">Противодействие коррупции</a><a href="/info.html?topic=safety">Безопасность</a><a href="/info.html?topic=vacancies">Вакансии</a></nav>
    <nav aria-label="Разделы сайта"><a href="/artisty.html">Труппа</a><a href="/news.html">Новости</a><a href="/teatr.html">История театра</a><a href="/info.html?topic=contacts">Контакты</a><a href="/info.html?topic=age">Возрастная маркировка</a><a href="/info.html?topic=offer">Условия продажи билетов</a></nav>
  </div>
  <div class="ft__b">
    <span>© 1907–2026 КГБУК «Канский драматический театр». Учредитель — министерство культуры Красноярского края. Возрастная маркировка указана в афише.</span>
    <span><a href="/privacy.html">Персональные данные</a> · <a href="/info.html?topic=cookie">Cookie</a></span>
    <span class="ft__cmp">В макете афиши даты, цены и доступность мест демонстрационные. Оплата будет подключена после интеграции Quick Tickets.</span>
  </div>
</footer>`;

let menuOpen = null;
export function initChrome({ overHero = false } = {}) {
  const top = $('[data-chrome]'); if (top) top.outerHTML = HEADER();
  const footer = $('[data-chrome-ft]'); if (footer) footer.outerHTML = FOOTER();
  const header = $('[data-hd]');
  if (!overHero) header.classList.add('solid', 'fixed-solid');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    if (!header.classList.contains('fixed-solid')) header.classList.toggle('solid', y > 40 || BVI);
    header.classList.toggle('up', y > innerHeight && y > lastY + 4 && !$('.sheet.open'));
    if (y < lastY - 4) header.classList.remove('up');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menu = $('[data-menu]');
  const menuButton = $('[data-menu-open]');
  menuButton.addEventListener('click', () => openSheet(menu));
  document.addEventListener('click', event => { if (event.target.closest('[data-close]')) closeSheets(); });
  addEventListener('keydown', event => { if (event.key === 'Escape') closeSheets(); });
  menuOpen = menuButton;

  const bvi = $('[data-bvi]');
  const apply = () => {
    bvi.hidden = !BVI;
    root.classList.toggle('bvi-on', BVI);
    root.classList.remove('bvi-bw', 'bvi-wb', 'bvi-blue');
    if (!BVI) return;
    root.classList.add('bvi-' + (store.get('bvi-th') || 'bw'));
    root.style.setProperty('--fs', (store.get('bvi-fs') || 20) + 'px');
  };
  $$('[data-bvi-toggle]').forEach(button => button.addEventListener('click', () => { store.set('bvi', BVI ? '0' : '1'); location.reload(); }));
  $$('[data-fs]').forEach(button => button.addEventListener('click', () => { store.set('bvi-fs', button.dataset.fs); apply(); }));
  $$('[data-th]').forEach(button => button.addEventListener('click', () => { store.set('bvi-th', button.dataset.th); apply(); }));
  apply();
}

let lastFocus = null;
export function openSheet(sheet) {
  lastFocus = document.activeElement;
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  root.style.overflow = 'hidden';
  document.dispatchEvent(new CustomEvent('sheet', { detail: true }));
  setTimeout(() => $('.x', sheet)?.focus({ preventScroll: true }), 60);
  if (sheet.matches('[data-menu]')) menuOpen?.setAttribute('aria-expanded', 'true');
}
export function closeSheets() {
  $$('.sheet.open').forEach(sheet => { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); });
  menuOpen?.setAttribute('aria-expanded', 'false');
  root.style.overflow = '';
  document.dispatchEvent(new CustomEvent('sheet', { detail: false }));
  lastFocus?.focus?.({ preventScroll: true });
}

export function intro() {
  let seen = null; try { seen = sessionStorage.getItem('kt-intro'); } catch {}
  if (CALM || seen || new URLSearchParams(location.search).has('skip')) return Promise.resolve();
  try { sessionStorage.setItem('kt-intro', '1'); } catch {}
  const logo = $('.hd__logo'); logo.style.opacity = 0;
  const box = document.createElement('div'); box.className = 'intro2'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 ${FACADE.w} ${FACADE.h}"><g>${FACADE.d.map(path => `<path d="${path}" pathLength="1"/>`).join('')}</g><image href="/img/logo-cream.png" width="${FACADE.w}" height="${FACADE.h}" opacity="0"/></svg>`;
  document.body.appendChild(box); root.style.overflow = 'hidden';
  const svg = $('svg', box), paths = $$('path', box), image = $('image', box);
  gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
  return new Promise(resolve => {
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      gsap.killTweensOf([svg, box, image, ...paths]);
      logo.style.opacity = ''; box.remove(); root.style.overflow = ''; resolve();
    };
    setTimeout(done, 2500);
    const fly = () => {
      const from = svg.getBoundingClientRect(), to = logo.getBoundingClientRect();
      gsap.timeline({ onComplete: done })
        .to(svg, { x: to.left + to.width / 2 - (from.left + from.width / 2), y: to.top + to.height / 2 - (from.top + from.height / 2), scale: to.width / from.width, duration: .8, ease: 'expo.inOut' }, 0)
        .to(box, { backgroundColor: 'rgba(11,12,10,0)', duration: .6, ease: 'power1.out' }, .25);
    };
    gsap.timeline({ onComplete: fly })
      .to(paths, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut', stagger: { amount: .3 } })
      .to(image, { attr: { opacity: 1 }, duration: .35 }, .75)
      .to(paths, { opacity: 0, duration: .3 }, .85);
    box.addEventListener('click', done);
  });
}
