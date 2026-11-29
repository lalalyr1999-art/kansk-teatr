// Демонстрация выбора сеанса и мест. Подключение оплаты потребует API Quick Tickets.
import { events } from '../data/events.js';
import gsap from 'gsap';
import { $, $$, CALM, openSheet } from './chrome.js';

export const M = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
export const MS = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
export const W = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
export const WS = ['вс','пн','вт','ср','чт','пт','сб'];
export const pic = name => `/img/w/b/${name}.webp`;
export const picS = name => `/img/w/bs/${name}.webp`;
export const srcset = name => `${picS(name)} 760w, ${pic(name)} 1600w`;
export const time = date => date.toTimeString().slice(0, 5);
export const EV = [...events].sort((a, b) => a.date.localeCompare(b.date));
export const byId = id => EV.find(event => event.id === id);

const SHEET = `<div class="sheet sheet--buy" data-buysheet aria-hidden="true">
  <div class="sheet__bg" data-close></div>
  <div class="sheet__p" role="dialog" aria-modal="true" aria-labelledby="bt">
    <button class="x" type="button" data-close aria-label="Закрыть выбор билетов"></button>
    <div class="bh"><img data-bimg alt=""><div class="bh__tx"><p class="bh__d" data-bd></p><h3 id="bt" data-bt></h3></div></div>
    <div class="bsess" data-bsess aria-label="Выберите сеанс"></div>
    <div class="hall"><div class="hall__sc">Сцена</div><div class="hall__seats" data-seats></div><div class="legend"><span><i></i>свободно</span><span><i class="s"></i>ваш выбор</span><span><i class="t"></i>занято</span></div></div>
    <div class="bbar"><span data-sum>Выберите места на схеме</span><button class="btn btn--buy" type="button" data-pay disabled>К оплате</button></div>
    <p class="bnote">Демонстрационная схема зала. Оплата пока не подключена: действующие билеты можно приобрести в кассе по телефону <a class="u" href="tel:+73916122774">8 (39161) 2-27-74</a>.</p>
  </div>
</div>`;

export function initBuy({ onPick } = {}) {
  document.body.insertAdjacentHTML('beforeend', SHEET);
  const buy = $('[data-buysheet]'), seats = $('[data-seats]'), sum = $('[data-sum]'), pay = $('[data-pay]'), image = $('[data-bimg]');
  let price = 0;
  image.src = picS(EV[0].hero || EV[0].img);
  const plural = count => count === 1 ? 'билет' : count > 1 && count < 5 ? 'билета' : 'билетов';
  const update = () => {
    const count = $$('.seat.s', seats).length;
    sum.textContent = count ? `${count} ${plural(count)} · ${(count * price).toLocaleString('ru')} ₽` : 'Выберите места на схеме';
    pay.disabled = !count;
  };
  const fill = event => {
    const date = new Date(event.date); price = event.price;
    image.src = picS(event.hero || event.img); image.alt = '';
    $('[data-bt]').textContent = event.title;
    $('[data-bd]').textContent = `${event.hall} · ${event.age} · ${event.dur}`;
    $('[data-bsess]').innerHTML = EV.filter(item => item.title === event.title).map(item => {
      const sessionDate = new Date(item.date);
      return `<button type="button" data-s="${item.id}" class="${item.id === event.id ? 'on' : ''}" aria-pressed="${item.id === event.id}"><b>${sessionDate.getDate()} ${MS[sessionDate.getMonth()]}, ${WS[sessionDate.getDay()]}</b>${time(sessionDate)} · от ${item.price} ₽</button>`;
    }).join('');
    let seed = [...event.id].reduce((total, char) => total + char.charCodeAt(0), 7);
    const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    seats.innerHTML = Array.from({ length: 10 }, (_, row) => `<div class="hall__row"><em>${row + 1}</em><div>${Array.from({ length: 16 }, (_, column) => {
      const taken = random() < .3 + row * .015;
      return `<button type="button" class="seat${taken ? ' t' : ''}" aria-label="Ряд ${row + 1}, место ${column + 1}${taken ? ', занято' : ''}" aria-pressed="false"${taken ? ' disabled' : ''}></button>`;
    }).join('')}</div><em>${row + 1}</em></div>`).join('');
    update(); onPick?.(event);
  };

  const morph = source => {
    if (CALM || !source) return;
    const from = source.getBoundingClientRect(); if (!from.width) return;
    const panel = $('.sheet__p', buy);
    panel.style.transition = 'none'; buy.classList.add('open');
    const to = image.getBoundingClientRect();
    buy.classList.remove('open'); void panel.offsetWidth; panel.style.transition = '';
    const clone = document.createElement('img'); clone.src = source.currentSrc || source.src; clone.className = 'morph';
    const radius = getComputedStyle(source.closest('.card__ph, .kf, .hero__media, .rp__ph') || source).borderRadius;
    Object.assign(clone.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px', borderRadius: radius });
    document.body.appendChild(clone); image.style.opacity = 0;
    setTimeout(() => { if (!clone.isConnected) return; gsap.killTweensOf(clone); image.style.opacity = ''; clone.remove(); }, 900);
    gsap.to(clone, { left: to.left, top: to.top, width: to.width, height: to.height, borderRadius: getComputedStyle(image).borderRadius, duration: .6, ease: 'expo.inOut', onComplete: () => { image.style.opacity = ''; gsap.to(clone, { opacity: 0, duration: .2, onComplete: () => clone.remove() }); } });
  };

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-buy]'); if (!button) return;
    event.preventDefault();
    const selectedEvent = byId(button.dataset.buy); if (!selectedEvent) return;
    fill(selectedEvent);
    const source = button.closest('.card, .rp')?.querySelector('img') || (button.closest('[data-hero]') ? $('[data-hmedia] img:last-child') : null);
    morph(source); openSheet(buy);
  });
  $('[data-bsess]').addEventListener('click', event => {
    const button = event.target.closest('[data-s]');
    if (button) fill(byId(button.dataset.s));
  });
  seats.addEventListener('click', event => {
    const seat = event.target.closest('.seat');
    if (seat && !seat.disabled) {
      seat.classList.toggle('s');
      seat.setAttribute('aria-pressed', seat.classList.contains('s'));
      update();
    }
  });
  pay.addEventListener('click', () => {
    sum.innerHTML = 'Оплата пока не подключена. <a class="u" href="tel:+73916122774">Позвонить в кассу</a>';
    pay.disabled = true;
  });
}
