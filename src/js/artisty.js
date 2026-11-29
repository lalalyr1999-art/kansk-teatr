import { people } from '../data/people.js';
import { FACE } from '../data/face.js';
import { artistUrl } from '../data/people-util.js';
import { $, initChrome } from './chrome.js';

initChrome();
const surname = person => person.name.split(' ').at(-1);
$('[data-people]').innerHTML = [...people]
  .sort((a, b) => surname(a).localeCompare(surname(b), 'ru'))
  .map(person => {
    const [x, y] = FACE[person.f] || [.5, .37];
    return `<a class="pp" role="listitem" href="${artistUrl(person)}"><span class="pp__ph" style="--x:${x};--y:${y}"><img src="/img/w/people/${person.f}.webp" alt="${person.name}" loading="lazy" width="360" height="480"></span><strong>${person.name}</strong><span class="pp__more">Роли артиста →</span></a>`;
  }).join('');
