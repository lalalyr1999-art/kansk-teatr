import documents from '../data/documents.json';
import { $, $$, initChrome } from './chrome.js';

initChrome();
const categories = ['Все', ...new Set(documents.map(doc => doc.category))];
let category = 0;
let query = '';
$('[data-doc-cats]').innerHTML = categories.map((name, index) => `<button type="button" data-cat="${index}"${index === 0 ? ' class="on"' : ''}>${name === 'Нормативные правовые акты, регулирующие порядок оказания государственной услуги' ? 'Нормативные акты' : name}</button>`).join('');

function render() {
  const selected = categories[category];
  const normalized = query.trim().toLocaleLowerCase('ru');
  const list = documents.filter(doc => (selected === 'Все' || doc.category === selected) && (!normalized || `${doc.title} ${doc.category}`.toLocaleLowerCase('ru').includes(normalized)));
  $('[data-doc-count]').textContent = list.length ? `Найдено документов: ${list.length}` : 'Ничего не найдено. Измените запрос или категорию.';
  $('[data-documents]').innerHTML = list.map(doc => `<a class="document" href="${doc.url}" target="_blank" rel="noopener"><span class="document__format">${doc.format}</span><span><b>${doc.title}</b><small>${doc.category} · ${(doc.bytes / 1024 / 1024).toFixed(doc.bytes > 1048576 ? 1 : 2)} МБ</small></span><i aria-hidden="true">↗</i></a>`).join('');
}
$('[data-doc-cats]').addEventListener('click', event => {
  const button = event.target.closest('[data-cat]');
  if (!button) return;
  category = Number(button.dataset.cat);
  $$('[data-cat]').forEach(item => item.classList.toggle('on', item === button));
  render();
});
$('[data-doc-search]').addEventListener('input', event => { query = event.target.value; render(); });
render();
