// Общие данные афиши и функции форматирования.
import { events } from '../data/events.js';

export const M = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
export const MS = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
export const W = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
export const WS = ['вс','пн','вт','ср','чт','пт','сб'];
export const pic = name => `/img/w/b/${name}.webp`;
export const picS = name => `/img/w/bs/${name}.webp`;
export const srcset = name => `${picS(name)} 760w, ${pic(name)} 1600w`;
export const time = date => date.toTimeString().slice(0, 5);

// Прошедшие сеансы не попадают ни в афишу, ни на страницы спектаклей и артистов.
export const EV = events
  .filter(event => new Date(event.date).getTime() >= Date.now())
  .sort((a, b) => a.date.localeCompare(b.date));
export const byId = id => EV.find(event => event.id === id);

// Совместимость для необновлённых блоков: вместо демонстрационной схемы — звонок в кассу.
export function initBuy() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-buy]');
    if (!button) return;
    event.preventDefault();
    location.href = 'tel:+73916122774';
  });
}
