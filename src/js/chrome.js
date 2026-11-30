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
  <nav class="hd__nav" aria-label="Основное меню"><a href="${local('/#afisha')}">Афиша</a><a href="/spektakli.html">Спектакли</a><a href="/artisty.html">Люди театра</a><a href="/teatr.html">О театре</a><a href="/zritelyam.html">Зрителям</a><a href="/molodezh.html">Работа с молодёжью</a><a href="/news.html">Новости</a><a href="/info.html?topic=contacts">Контакты</a></nav>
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
    <nav class="mn"><a href="${local('/#afisha')}" data-close>Афиша и билеты</a><a href="/spektakli.html">Спектакли</a><a href="/artisty.html">Люди театра</a><a href="/teatr.html">О театре · 120 лет</a><a href="/zritelyam.html">Зрителям</a><a href="/molodezh.html">Работа с молодёжью</a><a href="/news.html">Новости</a><a href="/info.html?topic=contacts">Контакты</a></nav>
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
    <nav aria-label="Работа с молодёжью"><a href="/molodezh.html">Работа с молодёжью</a><a href="/molodezh.html#studio">Театральная студия</a><a href="/molodezh.html#volunteer">Волонтёрская служба</a></nav>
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
    const hideAfter = matchMedia('(max-width:600px)').matches ? 80 : innerHeight;
    const delta = y - lastY;
    if (y <= hideAfter || $('.sheet.open')) header.classList.remove('up');
    else if (delta > 4) header.classList.add('up');
    else if (delta < -4) header.classList.remove('up');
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

/* Заставка: контур остаётся на месте, поверх него проявляется исходное здание,
   затем снизу появляется название из того же PNG заказчика. Без полёта и второго логотипа. */
export function intro() {
  let internalReturn = false;
  try { internalReturn = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
  if (CALM || internalReturn || new URLSearchParams(location.search).has('skip')) return Promise.resolve();
  const cut = 350, sx = 846 / 1280, sy = 268 / 404, tx = 394 - 39 * sx, ty = 79;
  const box = document.createElement('div'); box.className = 'intro2'; box.setAttribute('aria-hidden', 'true');
  // У исходного PNG несимметричные прозрачные поля: обрезаем их, чтобы центрировался рисунок, а не холст.
  box.innerHTML = `<svg viewBox="380 60 880 400" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Канский драматический театр">
    <defs>
      <clipPath id="intro-building"><rect x="0" y="0" width="${FACADE.w}" height="${cut}"/></clipPath>
      <clipPath id="intro-title"><rect x="0" y="${cut}" width="${FACADE.w}" height="${FACADE.h - cut}"/></clipPath>
    </defs>
    <g class="intro2__lines" transform="translate(${tx} ${ty}) scale(${sx} ${sy})">${FACADE.d.map(d => `<path d="${d}" pathLength="1"/>`).join('')}</g>
    <g clip-path="url(#intro-building)"><image class="intro2__building" href="/img/logo-cream.png" width="${FACADE.w}" height="${FACADE.h}" opacity="0"/></g>
    <g clip-path="url(#intro-title)"><image class="intro2__title" href="/img/logo-cream.png" width="${FACADE.w}" height="${FACADE.h}" opacity="0"/></g>
  </svg>`;
  document.body.appendChild(box); root.style.overflow = 'hidden';
  document.dispatchEvent(new CustomEvent('intro', { detail: true }));
  const paths = $$('.intro2__lines path', box), building = $('.intro2__building', box), title = $('.intro2__title', box);
  gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
  return new Promise(resolve => {
    let finished = false, timeline;
    const done = () => {
      if (finished) return; finished = true; timeline?.kill();
      gsap.killTweensOf([box, building, title, ...paths]);
      box.remove(); root.style.overflow = '';
      document.dispatchEvent(new CustomEvent('intro', { detail: false }));
      resolve();
    };
    setTimeout(done, 3200);
    timeline = gsap.timeline({ onComplete: done })
      .to(paths, { strokeDashoffset: 0, duration: .9, stagger: { each: .0018, from: 'start' }, ease: 'power2.out' })
      .to(building, { opacity: 1, duration: .28, ease: 'power1.out' }, '-=.12')
      .to(paths, { opacity: 0, duration: .22 }, '<')
      .to(title, { opacity: 1, duration: .28, ease: 'power1.out' }, '+=.02')
      .to(box, { opacity: 0, duration: .4, ease: 'power2.inOut' }, '+=.45');
    box.addEventListener('click', done);
  });
}
