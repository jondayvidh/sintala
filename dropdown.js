(function () {
'use strict';
/*
 * SINTALA shared dropdown component.
 * Progressive enhancement of native <select>, <input type="date"> and <input type="time"> elements: the select stays in the DOM (value, validation, forms, change
 * handlers and programmatic access keep working) while a custom combobox trigger and listbox provide the interface.
 * The listbox is mounted on <body> and positioned with fixed coordinates, so it is never clipped by panels or tables.
 */
const CHEVRON = '<svg class="dd-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';
const CHECK = '<svg class="dd-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12 5 5L20 7"/></svg>';
const CAL_ICON = '<svg class="dd-chevron dd-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
const CLOCK_ICON = '<svg class="dd-chevron dd-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const PREV = '<svg class="dd-nav-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>';
const NEXT = '<svg class="dd-nav-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 18 6-6-6-6"/></svg>';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const inputValueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
const valueDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
const indexDescriptor = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
const optionSelected = Object.getOwnPropertyDescriptor(HTMLOptionElement.prototype, 'selected');
const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const instances = new WeakMap();
let uid = 0;
let open = null;

const pad = n => String(n).padStart(2, '0');
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null; };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => { const first = new Date(d.getFullYear(), d.getMonth() + n, 1); return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate())); };
const fmtLong = d => d.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const fmtDisplay = d => d.toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
const toMinutes = v => { const m = /^([01]\d|2[0-3]):([0-5]\d)/.exec(v || ''); return m ? +m[1] * 60 + +m[2] : null; };
const fmtTime = minutes => `${Math.floor(minutes / 60) % 12 || 12}:${pad(minutes % 60)} ${minutes < 720 ? 'AM' : 'PM'}`;

// A copy of an enhanced control (cloneNode, outerHTML) keeps the old wrapper and trigger but none of their behaviour, so the stale chrome is dropped and the copy is enhanced afresh.
function discardCopiedChrome(control) {
  delete control.dataset.ddReady;
  const wrap = control.parentElement;
  if (wrap && wrap.classList.contains('dd')) { wrap.querySelectorAll(':scope > .dd-trigger').forEach(node => node.remove()); wrap.replaceWith(control); }
}

// An option that is still selected after it became unavailable (disabled or hidden) is not a usable choice: fall back to the placeholder, else the nearest option that can still be chosen.
const unavailable = option => option.disabled || option.hidden || !!(option.parentElement && option.parentElement.tagName === 'OPTGROUP' && option.parentElement.disabled);
function reconcile(select) {
  const current = select.options[select.selectedIndex];
  if (!current || current.value === '' || !unavailable(current)) return;
  const usable = [...select.options].filter(option => !unavailable(option));
  const next = usable.find(option => option.value === '') || usable.find(option => option.index > current.index) || usable[usable.length - 1];
  if (next) indexDescriptor.set.call(select, next.index);
}

function enhance(control) {
  if (instances.has(control) || control.hasAttribute('data-native')) return;
  if (control.dataset.ddReady) discardCopiedChrome(control);
  let kind;
  if (control.tagName === 'SELECT') { if (control.multiple || control.size > 1) return; kind = 'select'; }
  else if (control.tagName === 'INPUT' && (control.type === 'date' || control.type === 'time')) kind = control.type;
  else return;
  const select = control; // the native control; kept in the DOM as the form value, validation target and layout sizer
  select.dataset.ddReady = '1';
  const id = ++uid;
  const wrap = document.createElement('div');
  wrap.className = 'dd';
  select.parentNode.insertBefore(wrap, select);
  wrap.appendChild(select);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'dd-trigger';
  if (kind === 'date') trigger.setAttribute('aria-haspopup', 'dialog');
  else { trigger.setAttribute('role', 'combobox'); trigger.setAttribute('aria-haspopup', 'listbox'); }
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', `dd-list-${id}`);
  trigger.innerHTML = `<span class="dd-value"></span>${kind === 'date' ? CAL_ICON : kind === 'time' ? CLOCK_ICON : CHEVRON}`;
  wrap.appendChild(trigger);
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  const valueEl = trigger.firstChild;
  const inst = { id, kind, select, trigger, wrap, labelText: '' };
  instances.set(select, inst);

  const computeLabel = () => {
    const explicit = select.getAttribute('aria-label');
    if (explicit) return explicit;
    const label = select.labels && select.labels[0];
    if (!label) return '';
    const copy = label.cloneNode(true);
    copy.querySelectorAll('.dd').forEach(node => node.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };
  const mirror = (name, value) => { if (value === null || value === undefined || value === false) trigger.removeAttribute(name); else trigger.setAttribute(name, value === true ? 'true' : value); };
  inst.sync = function sync() {
    let text, placeholder;
    if (kind === 'select') reconcile(select);
    if (kind === 'select') { const option = select.options[select.selectedIndex]; text = option ? (option.label || option.textContent) : ''; placeholder = !option || option.value === ''; }
    else if (kind === 'date') { const date = parseISO(select.value); text = date ? fmtDisplay(date) : 'Select a date'; placeholder = !date; }
    else { const minutes = toMinutes(select.value); text = minutes === null ? 'Select a time' : fmtTime(minutes); placeholder = minutes === null; }
    if (valueEl.textContent !== text) valueEl.textContent = text;
    trigger.classList.toggle('is-placeholder', placeholder);
    trigger.disabled = select.matches(':disabled');
    wrap.hidden = select.hidden;
    inst.labelText = computeLabel();
    // A button does not expose its text as a value, so the date trigger folds the chosen date into its name.
    mirror('aria-label', kind === 'date' ? `${inst.labelText || 'Date'}, ${text}` : (inst.labelText || null));
    mirror('aria-invalid', select.getAttribute('aria-invalid'));
    mirror('aria-required', select.required);
    mirror('aria-describedby', select.getAttribute('aria-describedby'));
  };
  // Every pathway (user choice, programmatic change, mutation, reset) ends here: refresh the trigger, then bring an open menu in line with the control.
  inst.refresh = function refresh() { inst.sync(); if (open && open.inst === inst) syncOpen(); };
  if (kind === 'select') {
    // Keep the custom trigger in step with programmatic changes such as select.value = '...', select.selectedIndex = n and option.selected = true.
    Object.defineProperty(select, 'value', { configurable: true, get() { return valueDescriptor.get.call(this); }, set(next) { valueDescriptor.set.call(this, next); inst.refresh(); } });
    Object.defineProperty(select, 'selectedIndex', { configurable: true, get() { return indexDescriptor.get.call(this); }, set(next) { indexDescriptor.set.call(this, next); inst.refresh(); } });
    inst.bindOptions = () => { for (const option of select.options) if (!Object.prototype.hasOwnProperty.call(option, 'selected')) Object.defineProperty(option, 'selected', { configurable: true, get() { return optionSelected.get.call(this); }, set(next) { optionSelected.set.call(this, next); inst.refresh(); } }); };
    inst.bindOptions();
    inst.commit = option => {
      if (option.index === select.selectedIndex) return;
      indexDescriptor.set.call(select, option.index); inst.sync();
      select.dispatchEvent(new Event('input', { bubbles: true })); select.dispatchEvent(new Event('change', { bubbles: true }));
    };
  } else {
    Object.defineProperty(select, 'value', { configurable: true, get() { return inputValueDescriptor.get.call(this); }, set(next) { inputValueDescriptor.set.call(this, next); inst.refresh(); } });
    ['valueAsDate', 'valueAsNumber'].forEach(name => { const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, name); if (native && native.set) Object.defineProperty(select, name, { configurable: true, get() { return native.get.call(this); }, set(next) { native.set.call(this, next); inst.refresh(); } }); });
    inst.commit = option => commitValue(inst, option.value);
  }
  select.addEventListener('change', inst.refresh);
  select.addEventListener('focus', () => trigger.focus());
  new MutationObserver(() => { if (inst.bindOptions) inst.bindOptions(); inst.refresh(); }).observe(select, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'aria-invalid', 'aria-label', 'aria-describedby', 'required', 'label', 'hidden', 'min', 'max', 'step', 'value', 'selected'] });
  inst.sync();

  trigger.addEventListener('click', () => { if (open && open.inst === inst) closeMenu(false); else openMenu(inst); });
  if (kind === 'date') {
    trigger.addEventListener('keydown', event => { if (event.key === 'ArrowDown' && !(open && open.inst === inst)) { event.preventDefault(); openMenu(inst); } });
  } else {
    trigger.addEventListener('keyup', event => { if (event.key === ' ') event.preventDefault(); });
    trigger.addEventListener('keydown', event => onKeydown(event, inst));
  }
}

function commitValue(inst, value) {
  if (inst.select.value === value) return;
  inputValueDescriptor.set.call(inst.select, value);
  inst.sync();
  inst.select.dispatchEvent(new Event('input', { bubbles: true }));
  inst.select.dispatchEvent(new Event('change', { bubbles: true }));
}

function timeOptions(input) {
  const stepSeconds = parseFloat(input.getAttribute('step'));
  const step = stepSeconds >= 60 ? Math.round(stepSeconds / 60) : 15;
  const min = toMinutes(input.min), max = toMinutes(input.max), current = toMinutes(input.value);
  const slots = [];
  for (let t = min === null ? 0 : min; t < 1440 && (max === null || t <= max); t += step) slots.push(t);
  if (current !== null && !slots.includes(current)) { slots.push(current); slots.sort((x, y) => x - y); }
  return slots.map((t, index) => { const value = `${pad(Math.floor(t / 60))}:${pad(t % 60)}`, label = fmtTime(t); return { value, label, textContent: label, index, selected: value === input.value, disabled: false, hidden: false, parentElement: null }; });
}

function optionRows(inst) {
  const options = inst.kind === 'select' ? [...inst.select.options] : timeOptions(inst.select);
  return options.filter(option => !option.hidden).map(option => ({ option, el: null }));
}

const listSignature = rows => rows.map(row => [row.option.value, row.option.label || row.option.textContent, row.option.selected ? 1 : 0, row.option.disabled || (row.option.parentElement && row.option.parentElement.disabled) ? 1 : 0].join('\u0001')).join('\u0002');

function buildItems() {
  if (!open) return;
  const { inst, menu } = open;
  const previous = open.rows[open.active];
  const previousValue = previous ? previous.option.value : null;
  const scrollTop = menu.scrollTop;
  const rows = optionRows(inst);
  menu.textContent = '';
  rows.forEach((row, index) => {
    const el = document.createElement('div');
    const option = row.option;
    el.className = 'dd-option' + (option.value === '' ? ' is-placeholder' : '');
    el.id = `dd-${inst.id}-opt-${index}`;
    el.setAttribute('role', 'option');
    el.setAttribute('aria-selected', String(option.selected));
    if (option.disabled || (option.parentElement && option.parentElement.disabled)) el.setAttribute('aria-disabled', 'true');
    el.dataset.index = String(index);
    el.innerHTML = '<span class="dd-option-text"></span>' + CHECK;
    el.firstChild.textContent = option.label || option.textContent;
    menu.appendChild(el);
    row.el = el;
  });
  open.rows = rows;
  open.sig = listSignature(rows);
  const usable = row => !row.el.hasAttribute('aria-disabled');
  const kept = previous ? rows.findIndex(row => row.option.value === previousValue && usable(row)) : -1;
  const selected = rows.findIndex(row => row.option.selected && usable(row));
  position();
  menu.scrollTop = scrollTop;
  setActive(kept >= 0 ? kept : selected >= 0 ? selected : rows.findIndex(usable), true);
}

// The control behind an open menu changed (options, selection, limits, label, disabled or hidden state): update the menu in place, or close it if there is nothing left to choose.
function syncOpen() {
  if (!open) return;
  const { inst, menu } = open;
  if (inst.trigger.disabled || inst.wrap.hidden) { closeMenu(false); return; }
  if (open.kind === 'cal') {
    const input = inst.select, sig = [input.value, input.min, input.max, input.required].join('|');
    menu.setAttribute('aria-label', `Choose ${inst.labelText ? inst.labelText.toLowerCase() : 'date'}`);
    if (sig === open.sig) return;
    open.sig = sig;
    renderCalendar(menu.querySelector('.dd-cal-body').contains(document.activeElement));
    return;
  }
  if (inst.labelText) menu.setAttribute('aria-label', inst.labelText); else menu.removeAttribute('aria-label');
  const rows = optionRows(inst);
  if (!rows.length) { closeMenu(false); return; }
  if (listSignature(rows) !== open.sig) buildItems();
}

function setActive(index, scroll) {
  if (!open) return;
  open.active = index;
  open.rows.forEach((row, i) => row.el.classList.toggle('is-active', i === index));
  const row = open.rows[index];
  if (row) { open.inst.trigger.setAttribute('aria-activedescendant', row.el.id); if (scroll) row.el.scrollIntoView({ block: 'nearest' }); }
  else open.inst.trigger.removeAttribute('aria-activedescendant');
}

function enabledIndex(from, step) {
  const rows = open.rows;
  for (let i = from; i >= 0 && i < rows.length; i += step) if (!rows[i].el.hasAttribute('aria-disabled')) return i;
  return -1;
}

function openMenu(inst) {
  inst.sync();
  if (inst.trigger.disabled) return;
  if (open) closeMenu(false);
  if (inst.kind === 'date') openCalendar(inst); else openList(inst);
}

function openList(inst) {
  const menu = document.createElement('div');
  menu.className = 'dd-menu';
  menu.id = `dd-list-${inst.id}`;
  menu.setAttribute('role', 'listbox');
  if (inst.labelText) menu.setAttribute('aria-label', inst.labelText);
  if (parseFloat(getComputedStyle(inst.select).fontSize) < 13) menu.classList.add('dd-menu--compact');
  menu.addEventListener('pointerdown', event => event.preventDefault());
  menu.addEventListener('click', event => { const el = event.target.closest('.dd-option'); if (el && open) choose(Number(el.dataset.index)); });
  menu.addEventListener('pointermove', event => { const el = event.target.closest('.dd-option'); if (el && open && !el.hasAttribute('aria-disabled') && Number(el.dataset.index) !== open.active) setActive(Number(el.dataset.index), false); });
  document.body.appendChild(menu);
  open = { kind: 'list', inst, menu, rows: [], active: -1, typed: '', typedAt: 0, cap: 320 };
  inst.trigger.setAttribute('aria-expanded', 'true');
  inst.trigger.classList.add('is-open');
  buildItems();
  requestAnimationFrame(() => { if (open && open.menu === menu) menu.classList.add('is-open'); });
}

function closeMenu(restoreFocus) {
  if (!open) return;
  const { inst, menu } = open;
  open = null;
  inst.trigger.setAttribute('aria-expanded', 'false');
  inst.trigger.classList.remove('is-open');
  inst.trigger.removeAttribute('aria-activedescendant');
  menu.classList.remove('is-open');
  if (reducedMotion()) menu.remove(); else { menu.classList.add('is-closing'); setTimeout(() => menu.remove(), 120); }
  if (restoreFocus && inst.trigger.isConnected) inst.trigger.focus({ preventScroll: true });
}

function choose(index) {
  if (!open) return;
  const row = open.rows[index];
  if (!row || row.el.hasAttribute('aria-disabled')) return;
  const { inst } = open;
  closeMenu(true);
  inst.commit(row.option);
}

function position() {
  if (!open) return;
  const { inst, menu } = open;
  const rect = inst.trigger.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight, gap = 6, edge = 8;
  if (rect.bottom < 0 || rect.top > vh) { closeMenu(false); return; }
  menu.style.maxHeight = 'none';
  menu.style.minWidth = open.fixed ? '' : `${Math.round(rect.width)}px`;
  menu.style.maxWidth = `${Math.min(420, vw - edge * 2)}px`;
  const natural = menu.offsetHeight, width = menu.offsetWidth;
  const below = vh - rect.bottom - gap - edge, above = rect.top - gap - edge;
  const up = natural > below && above > below;
  const height = Math.min(natural, open.cap || 320, Math.max(up ? above : below, 120));
  menu.classList.toggle('dd-menu--up', up);
  menu.style.maxHeight = `${height}px`;
  menu.style.top = `${Math.round(up ? rect.top - gap - height : rect.bottom + gap)}px`;
  menu.style.left = `${Math.round(Math.max(edge, Math.min(rect.left, vw - width - edge)))}px`;
}

function onKeydown(event, inst) {
  const isOpen = open && open.inst === inst;
  const key = event.key;
  if (!isOpen) {
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') { event.preventDefault(); openMenu(inst); }
    return;
  }
  const last = open.rows.length - 1;
  if (key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeMenu(true); }
  else if (key === 'Tab') closeMenu(false);
  else if (key === 'Enter' || key === ' ') { event.preventDefault(); if (open.typed && key === ' ' && Date.now() - open.typedAt < 600) { typeahead(' '); return; } choose(open.active); }
  else if (key === 'ArrowDown') { event.preventDefault(); const next = enabledIndex(open.active + 1, 1); if (next >= 0) setActive(next, true); }
  else if (key === 'ArrowUp') { event.preventDefault(); const next = enabledIndex(open.active - 1, -1); if (next >= 0) setActive(next, true); }
  else if (key === 'Home') { event.preventDefault(); const next = enabledIndex(0, 1); if (next >= 0) setActive(next, true); }
  else if (key === 'End') { event.preventDefault(); const next = enabledIndex(last, -1); if (next >= 0) setActive(next, true); }
  else if (key === 'PageDown') { event.preventDefault(); const next = enabledIndex(Math.min(last, open.active + 8), -1); if (next >= 0) setActive(next, true); }
  else if (key === 'PageUp') { event.preventDefault(); const next = enabledIndex(Math.max(0, open.active - 8), 1); if (next >= 0) setActive(next, true); }
  else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); typeahead(key); }
}

function typeahead(char) {
  const now = Date.now();
  open.typed = (now - open.typedAt > 600 ? '' : open.typed) + char.toLowerCase();
  open.typedAt = now;
  const rows = open.rows, count = rows.length;
  const label = row => (row.option.label || row.option.textContent).trim().toLowerCase();
  const repeated = open.typed.length > 1 && [...open.typed].every(letter => letter === open.typed[0]);
  const needle = repeated ? open.typed[0] : open.typed;
  for (let step = repeated || open.typed.length === 1 ? 1 : 0; step <= count; step++) {
    const i = (open.active + step) % count;
    if (!rows[i].el.hasAttribute('aria-disabled') && label(rows[i]).startsWith(needle)) { setActive(i, true); return; }
  }
}

function openCalendar(inst) {
  const input = inst.select;
  const menu = document.createElement('div');
  menu.className = 'dd-menu dd-menu--cal';
  menu.id = `dd-list-${inst.id}`;
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', `Choose ${inst.labelText ? inst.labelText.toLowerCase() : 'date'}`);
  menu.innerHTML = `<div class="dd-cal-head"><button type="button" class="dd-cal-nav" data-nav="-1">${PREV}</button><button type="button" class="dd-cal-title" data-title></button><button type="button" class="dd-cal-nav" data-nav="1">${NEXT}</button></div><div class="dd-cal-body"></div><div class="dd-cal-foot"><button type="button" class="dd-cal-link" data-clear>Clear</button><button type="button" class="dd-cal-link" data-today>Today</button></div>`;
  const selected = parseISO(input.value);
  const today = new Date();
  let start = selected || today;
  const min = input.min, max = input.max;
  if (!selected) { const t = isoOf(today); if (min && t < min && parseISO(min)) start = parseISO(min); else if (max && t > max && parseISO(max)) start = parseISO(max); }
  document.body.appendChild(menu);
  open = { kind: 'cal', inst, menu, fixed: true, cap: 560, sig: [input.value, input.min, input.max, input.required].join('|'), cal: { mode: 'days', year: start.getFullYear(), month: start.getMonth(), focus: isoOf(start) } };
  inst.trigger.setAttribute('aria-expanded', 'true');
  inst.trigger.classList.add('is-open');
  menu.addEventListener('click', onCalendarClick);
  menu.addEventListener('keydown', onCalendarKeydown);
  renderCalendar(true);
  requestAnimationFrame(() => { if (open && open.menu === menu) menu.classList.add('is-open'); });
}

function renderCalendar(focusBody) {
  const { inst, menu, cal } = open;
  const input = inst.select, min = input.min || '', max = input.max || '', value = input.value;
  const outside = iso => (min && iso < min) || (max && iso > max);
  const todayIso = isoOf(new Date());
  const body = menu.querySelector('.dd-cal-body'), title = menu.querySelector('[data-title]');
  const [prev, next] = menu.querySelectorAll('[data-nav]');
  let html = '', prevOff = false, nextOff = false;
  if (cal.mode === 'days') {
    const first = new Date(cal.year, cal.month, 1);
    title.textContent = `${MONTHS[cal.month]} ${cal.year}`;
    title.setAttribute('aria-label', `${MONTHS[cal.month]} ${cal.year}. Choose month and year`);
    prev.setAttribute('aria-label', 'Previous month'); next.setAttribute('aria-label', 'Next month');
    prevOff = !!min && isoOf(new Date(cal.year, cal.month, 0)) < min;
    nextOff = !!max && isoOf(new Date(cal.year, cal.month + 1, 1)) > max;
    html = `<div class="dd-cal-dow" aria-hidden="true">${DOW.map(day => `<span>${day}</span>`).join('')}</div><div class="dd-cal-grid" role="grid" aria-label="${MONTHS[cal.month]} ${cal.year}">`;
    for (let i = 0; i < 42; i++) {
      const date = new Date(cal.year, cal.month, 1 - first.getDay() + i), iso = isoOf(date);
      const cls = ['dd-day', date.getMonth() !== cal.month ? 'is-outside' : '', iso === todayIso ? 'is-today' : ''].filter(Boolean).join(' ');
      html += `<button type="button" role="gridcell" class="${cls}" data-iso="${iso}" tabindex="${iso === cal.focus ? 0 : -1}" aria-selected="${iso === value}" ${outside(iso) ? 'aria-disabled="true"' : ''} ${iso === todayIso ? 'aria-current="date"' : ''} aria-label="${fmtLong(date)}">${date.getDate()}</button>`;
    }
    html += '</div>';
  } else if (cal.mode === 'months') {
    title.textContent = String(cal.year);
    title.setAttribute('aria-label', `${cal.year}. Choose year`);
    prev.setAttribute('aria-label', 'Previous year'); next.setAttribute('aria-label', 'Next year');
    prevOff = !!min && `${cal.year - 1}-12-31` < min; nextOff = !!max && `${cal.year + 1}-01-01` > max;
    const sel = parseISO(value);
    html = '<div class="dd-cal-grid dd-cal-grid--pick" role="group" aria-label="Months">' + MONTHS.map((name, m) => {
      const off = (min && isoOf(new Date(cal.year, m + 1, 0)) < min) || (max && isoOf(new Date(cal.year, m, 1)) > max);
      return `<button type="button" class="dd-day dd-cell" data-month="${m}" tabindex="${m === cal.month ? 0 : -1}" aria-pressed="${!!sel && sel.getFullYear() === cal.year && sel.getMonth() === m}" ${off ? 'aria-disabled="true"' : ''}>${name.slice(0, 3)}</button>`;
    }).join('') + '</div>';
  } else {
    const startYear = Math.floor(cal.year / 12) * 12;
    title.textContent = `${startYear}–${startYear + 11}`;
    title.setAttribute('aria-label', `${startYear} to ${startYear + 11}. Back to months`);
    prev.setAttribute('aria-label', 'Previous years'); next.setAttribute('aria-label', 'Next years');
    prevOff = !!min && `${startYear - 1}-12-31` < min; nextOff = !!max && `${startYear + 12}-01-01` > max;
    const sel = parseISO(value);
    html = '<div class="dd-cal-grid dd-cal-grid--pick" role="group" aria-label="Years">' + Array.from({ length: 12 }, (_, i) => startYear + i).map(year => {
      const off = (min && `${year}-12-31` < min) || (max && `${year}-01-01` > max);
      return `<button type="button" class="dd-day dd-cell" data-year="${year}" tabindex="${year === cal.year ? 0 : -1}" aria-pressed="${!!sel && sel.getFullYear() === year}" ${off ? 'aria-disabled="true"' : ''}>${year}</button>`;
    }).join('') + '</div>';
  }
  body.innerHTML = html;
  prev.disabled = prevOff; next.disabled = nextOff;
  menu.querySelector('[data-clear]').hidden = !!input.required;
  menu.querySelector('[data-today]').disabled = !!outside(todayIso);
  position();
  if (focusBody) { const target = body.querySelector('[tabindex="0"]') || body.querySelector('button'); if (target) target.focus({ preventScroll: true }); }
}

function pickDate(iso) {
  if (!open || open.kind !== 'cal') return;
  const { inst } = open, input = inst.select;
  if ((input.min && iso < input.min) || (input.max && iso > input.max)) return;
  closeMenu(true);
  commitValue(inst, iso);
}

function onCalendarClick(event) {
  if (!open || open.kind !== 'cal') return;
  const { cal, inst } = open;
  const day = event.target.closest('.dd-day[data-iso]');
  if (day) { if (day.getAttribute('aria-disabled') !== 'true') pickDate(day.dataset.iso); return; }
  const cell = event.target.closest('.dd-cell');
  if (cell) {
    if (cell.getAttribute('aria-disabled') === 'true') return;
    if (cell.dataset.month !== undefined) { cal.month = Number(cell.dataset.month); cal.mode = 'days'; cal.focus = isoOf(new Date(cal.year, cal.month, Math.min(parseISO(cal.focus).getDate(), new Date(cal.year, cal.month + 1, 0).getDate()))); }
    else { cal.year = Number(cell.dataset.year); cal.mode = 'months'; }
    renderCalendar(true);
    return;
  }
  const nav = event.target.closest('[data-nav]');
  if (nav && !nav.disabled) {
    const step = Number(nav.dataset.nav);
    if (cal.mode === 'days') { const moved = addMonths(parseISO(cal.focus), step); cal.year = moved.getFullYear(); cal.month = moved.getMonth(); cal.focus = isoOf(moved); }
    else if (cal.mode === 'months') cal.year += step;
    else cal.year += step * 12;
    renderCalendar(false);
    return;
  }
  if (event.target.closest('[data-title]')) { cal.mode = cal.mode === 'days' ? 'months' : cal.mode === 'months' ? 'years' : 'days'; renderCalendar(true); return; }
  if (event.target.closest('[data-today]')) { pickDate(isoOf(new Date())); return; }
  if (event.target.closest('[data-clear]')) { closeMenu(true); commitValue(inst, ''); }
}

function onCalendarKeydown(event) {
  if (!open || open.kind !== 'cal') return;
  const { cal, menu, inst } = open, key = event.key;
  if (key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeMenu(true); return; }
  if (key === 'Tab') {
    const focusable = [...menu.querySelectorAll('button')].filter(el => !el.disabled && !el.hidden && el.tabIndex >= 0);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    return;
  }
  const day = event.target.closest('.dd-day[data-iso]');
  if (day) {
    const current = parseISO(day.dataset.iso);
    const moves = { ArrowLeft: () => addDays(current, -1), ArrowRight: () => addDays(current, 1), ArrowUp: () => addDays(current, -7), ArrowDown: () => addDays(current, 7), Home: () => addDays(current, -current.getDay()), End: () => addDays(current, 6 - current.getDay()), PageUp: () => addMonths(current, event.shiftKey ? -12 : -1), PageDown: () => addMonths(current, event.shiftKey ? 12 : 1) };
    if (!moves[key]) return;
    event.preventDefault();
    let target = isoOf(moves[key]());
    const { min, max } = inst.select;
    if (min && target < min) target = min; if (max && target > max) target = max;
    const moved = parseISO(target);
    cal.focus = target; cal.year = moved.getFullYear(); cal.month = moved.getMonth();
    renderCalendar(true);
    return;
  }
  const cell = event.target.closest('.dd-cell');
  if (cell) {
    const cells = [...menu.querySelectorAll('.dd-cell')], at = cells.indexOf(cell);
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[key];
    let next = delta === undefined ? (key === 'Home' ? 0 : key === 'End' ? cells.length - 1 : -1) : at + delta;
    if (next < 0 || next >= cells.length) return;
    event.preventDefault();
    cells.forEach(el => { el.tabIndex = -1; });
    cells[next].tabIndex = 0; cells[next].focus();
    if (cells[next].dataset.month !== undefined) cal.month = Number(cells[next].dataset.month); else cal.year = Number(cells[next].dataset.year);
  }
}

document.addEventListener('pointerdown', event => { if (open && !open.menu.contains(event.target) && !open.inst.trigger.contains(event.target)) closeMenu(false); }, true);
window.addEventListener('resize', position);
window.addEventListener('scroll', event => { if (open && !open.menu.contains(event.target)) position(); }, true);

const scan = root => {
  if (root.nodeType !== 1) return;
  const selector = 'select, input[type="date"], input[type="time"]';
  if (root.matches(selector)) enhance(root);
  root.querySelectorAll(selector).forEach(control => enhance(control));
};
// A label's text feeds its control's accessible name; text inside the component's own chrome is ignored so the trigger's updates cannot feed back into this observer.
const labelOf = node => { const element = node.nodeType === 1 ? node : node.parentElement; return element && !element.closest('.dd, .dd-menu') ? element.closest('label') : null; };
new MutationObserver(records => {
  records.forEach(record => {
    if (record.type === 'attributes') {
      // Enabling or disabling a fieldset changes every control inside it.
      if (record.target.tagName === 'FIELDSET') for (const control of record.target.elements) { const inst = instances.get(control); if (inst) inst.refresh(); }
      return;
    }
    record.addedNodes.forEach(scan);
    const label = labelOf(record.target);
    const inst = label && label.control ? instances.get(label.control) : null;
    if (inst) inst.refresh();
  });
  if (open && !open.inst.select.isConnected) closeMenu(false);
}).observe(document.documentElement, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
// form.reset() restores the markup defaults after the event, so the triggers are refreshed on the next task.
document.addEventListener('reset', event => { const form = event.target; if (form && form.elements) setTimeout(() => { for (const control of form.elements) { const inst = instances.get(control); if (inst) inst.refresh(); } }, 0); });
scan(document.documentElement);
window.SintalaDropdown = { enhance };
})();
