import { $, $$, initChrome } from './chrome.js';

initChrome();
const tabs = $$('[data-ytab]');
const panels = tabs.map(tab => document.getElementById(tab.dataset.ytab));

function select(key, focus = false) {
  const index = Math.max(0, tabs.findIndex(tab => tab.dataset.ytab === key));
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
  if (focus) tabs[index].focus();
  history.replaceState(null, '', `#${tabs[index].dataset.ytab}`);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => select(tab.dataset.ytab));
  tab.addEventListener('keydown', event => {
    let next = null;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== null) { event.preventDefault(); select(tabs[next].dataset.ytab, true); }
  });
});
addEventListener('hashchange', () => select(location.hash.slice(1)));
select(location.hash.slice(1) || 'studio');
