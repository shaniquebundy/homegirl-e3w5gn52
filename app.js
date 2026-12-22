/* Homegirl — personal dashboard. All data lives on this device (localStorage). */
(() => {
'use strict';

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pad = (n) => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const todayKey = () => dkey();
const fmtTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const fmtNum = (n, dp) => {
  if (n == null || isNaN(n)) return '–';
  const d = dp ?? (Math.abs(n) >= 1000 || Number.isInteger(n) ? 0 : 1);
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 });
};
const relTime = (iso) => {
  if (!iso) return 'never';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
const num = (v) => { const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; };

const ICON = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 19V11M12 19V5M19 19v-5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  handle: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};

// ---------- state ----------
const KEY = 'lifeboard.v1';
const APP_VERSION = '21 · Dec 21';
const W = (type, title, icon, config = {}, cat) => ({ id: uid(), type, title, icon, hidden: false, cat: cat || catFor(type), config });
const CATS = [['productivity', 'Productivity'], ['health', 'Health'], ['finances', 'Finances']];
function catFor(type) {
  return { routines: 'productivity', weather: 'top', verse: 'top', calendar: 'productivity', todos: 'productivity', checklist: 'productivity', mta: 'productivity', packages: 'productivity',
    number: 'health', checkin: 'health', exercise: 'health', note: 'health', stocks: 'finances' }[type] || 'productivity';
}
const WX_DEFAULT = { follow: true, places: [{ id: 'home', name: 'Bed-Stuy', lat: 40.6914, lon: -73.9278 }], unit: 'F' };
const MTA_DEFAULT = { stop: 'J30', feed: 'nyct/gtfs-jz', station: 'Gates Av', dirN: 'Jamaica', dirS: 'Manhattan', count: 3 };
function defaultState() {
  return {
    v: 7,
    widgets: [
      W('weather', 'Weather', '🌤️', { ...WX_DEFAULT }),
      W('verse', 'Verse of the day', '📖'),
      W('calendar', 'Schedule', '📅'),
      W('todos', 'To-dos', '✅'),
      W('checklist', 'Shopping list', '🛒', { items: [], daily: false }),
      { ...W('routines', 'Routines', '🔁', { items: [] }), id: 'routines-1' },
      W('mta', 'Trains', '🚇', { ...MTA_DEFAULT }),
      W('packages', 'Packages', '📦'),
      W('number', 'Steps', '👟', { unit: 'steps', goal: 10000, step: 500, mode: 'value', source: 'steps' }),
      W('exercise', 'Exercise', '🏃'),
      { ...W('number', 'Water', '💧', { unit: 'glasses', goal: 8, step: 1, mode: 'sum', source: 'manual' }), hidden: true },
      W('checkin', 'Habits', '🔥', { items: [] }),
      W('stocks', 'Stocks', '📈', { symbols: [] }),
    ],
    entries: {},       // widgetId -> dateKey -> value
    todos: [],         // {id, wid, ctx, text, done, doneOn, due, time, sent, cleared, created}
    health: {},        // dateKey -> {steps, sleep, weight, energy}
    events: [],        // [{title, start, end, allDay, cal}]
    quotes: {},        // SYM -> {c, d, dp, pc, at, hist:{dateKey: close}}
    clients: [],       // work clients: {id, name, color}
    routineSent: [],   // routine reminder ids already added to Reminders
    routineCleared: [],// ...and ones already removed again
    packages: [],      // {id, name, number, milestone, eta, last, carrier, at, deliveredAt, archived, err}
    strava: {},        // {access, refresh, expires, athlete, acts, at, err}
    workouts: [],      // from Apple Health via the sync shortcut: {id, name, type, date, dist (m), time (s), kcal}
    mta: {},           // widgetId -> {at, arr:[{route, dir, t}], err}
    weather: {},       // place key ('here' or place id) -> {at, data, err}
    wxSel: {},         // widgetId -> selected place key
    here: null,        // last known location {lat, lon, name, at}
    stations: null,    // NYC subway station list {at, list:[[id, name, routes, lat, lon, northLabel, southLabel]]}
    sync: { at: null, pending: null },
    settings: { shortcut: 'Homegirl Sync', autoSync: true, autoSyncMins: 30, finnhubKey: '', ship24Key: '', stravaId: '', stravaSecret: '', workCals: '', ctx: 'personal', collapsed: {}, theme: 'auto' },
  };
}
let S;
function load() {
  try { const raw = localStorage.getItem(KEY); S = raw ? JSON.parse(raw) : null; } catch (e) { S = null; }
  if (!S || !Array.isArray(S.widgets)) S = defaultState();
  const d = defaultState();
  for (const k of Object.keys(d)) if (S[k] == null) S[k] = d[k];
  S.settings = { ...d.settings, ...S.settings };
  migrate(d);
}
function migrate(d) {
  if ((S.v || 1) < 2) migrate2(d);
  if (S.v < 3) { if (!S.widgets.some((w) => w.type === 'weather')) S.widgets.unshift(d.widgets.find((w) => w.type === 'weather')); S.v = 3; }
  if (S.v < 4) {
    // v4: weather follows location + saved places; sleep widget removed
    S.widgets.forEach((w) => {
      if (w.type === 'weather' && !w.config.places) {
        const c = w.config; const name = c.place && !/^Bedford-Stuyvesant/.test(c.place) ? c.place.split(',')[0] : 'Bed-Stuy';
        w.config = { follow: true, unit: c.unit || 'F', places: [{ id: 'home', name, lat: c.lat ?? 40.6914, lon: c.lon ?? -73.9278 }] };
      }
    });
    const sleep = S.widgets.filter((w) => w.type === 'number' && w.config.source === 'sleep');
    sleep.forEach((w) => delete S.entries[w.id]);
    S.widgets = S.widgets.filter((w) => !sleep.includes(w));
    S.v = 4;
  }
  if (S.v < 5) {
    // v5: Routines card, placed after the shopping list
    if (!S.widgets.some((w) => w.type === 'routines')) {
      const r = d.widgets.find((w) => w.type === 'routines');
      const i = S.widgets.findIndex((w) => w.type === 'checklist');
      S.widgets.splice(i >= 0 ? i + 1 : S.widgets.length, 0, r);
    }
    S.routineSent ??= []; S.routineCleared ??= [];
    S.v = 5;
  }
  if (S.v < 6) {
    // v6: tile layout; water moves to habits, so hide the Water tracker (history kept)
    S.widgets.forEach((w) => { if (w.type === 'number' && w.config.source === 'manual' && /water/i.test(w.title)) w.hidden = true; });
    S.v = 6;
  }
  if (S.v < 7) {
    // v7: routines ask for "last done". Older ones were entered with that date as the start, so use it.
    const t = todayKey();
    S.widgets.filter((w) => w.type === 'routines').forEach((w) => (w.config.items || []).forEach((r) => {
      if (!r.last && r.mode !== 'fixed' && r.start && r.start < t) { r.last = r.start; r.history = [...(r.history || []), r.start]; }
    }));
    S.v = 7;
  }
}
function migrate2(d) {
  // v1 -> v2: categories, new widgets, weight removed (only if never used)
  S.widgets.forEach((w) => { w.cat ??= catFor(w.type); });
  S.widgets = S.widgets.filter((w) => !(w.type === 'number' && w.config.source === 'weight' && !Object.keys(S.entries[w.id] || {}).length));
  for (const t of ['checklist', 'mta', 'packages', 'exercise']) {
    if (!S.widgets.some((w) => w.type === t)) S.widgets.push(d.widgets.find((w) => w.type === t));
  }
  S.v = 2;
}
let saveTimer;
function saveNow() { clearTimeout(saveTimer); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save on this device'); } }
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveNow(); cloudSoon(); }, 80); }
window.addEventListener('pagehide', saveNow);
const entry = (wid, k) => S.entries[wid]?.[k];
const setEntry = (wid, k, v) => {
  S.entries[wid] ??= {};
  if (v == null || v === '' || (typeof v === 'object' && !Object.keys(v).length)) delete S.entries[wid][k];
  else S.entries[wid][k] = v;
};
const widget = (id) => S.widgets.find((w) => w.id === id);

// ---------- UI state ----------
let sel = todayKey();
let tab = 'today';
let editing = false;
let stockBusy = false;

// ---------- verse ----------
function verseFor(k) {
  const V = window.KJV_VERSES || [];
  if (!V.length) return null;
  const n = Math.floor((parseKey(k) - new Date(2026, 0, 1)) / 86400000);
  const [ref, text] = V[((n % V.length) + V.length) % V.length];
  return { ref: ref.replace(/^Psalms (\d+:)/, 'Psalm $1'), text };
}

// ---------- number values ----------
const HEALTH_LABEL = { steps: 'Apple Health', sleep: 'Apple Health', weight: 'Apple Health', energy: 'Apple Health' };
function numberValue(w, k) {
  const c = w.config;
  const manual = entry(w.id, k);
  if (manual != null) return { v: manual, src: 'manual' };
  if (c.source && c.source !== 'manual') {
    const h = S.health[k]?.[c.source];
    if (h != null) return { v: h, src: 'health' };
  }
  if (c.carry) { // show last known value (e.g. weight)
    for (let i = 1; i <= 60; i++) {
      const kk = addDays(k, -i);
      const m = entry(w.id, kk) ?? (c.source !== 'manual' ? S.health[kk]?.[c.source] : null);
      if (m != null) return { v: m, src: 'carry', from: kk };
    }
  }
  return { v: null };
}

// ---------- check-ins ----------
function isDone(w, itemId, k) { return !!entry(w.id, k)?.[itemId]; }
function streak(w, itemId) {
  let k = todayKey(), n = 0;
  if (!isDone(w, itemId, k)) k = addDays(k, -1);
  while (isDone(w, itemId, k)) { n++; k = addDays(k, -1); }
  return n;
}

// ---------- to-dos ----------
const ctx = () => S.settings.ctx || 'personal';
const inCtx = (t) => (t.ctx || 'personal') === ctx();
const CLIENT_COLORS = {
  peach: ['#f9e0cf', '#f0c9ad'], rose: ['#f6dadb', '#ebc1c4'], mauve: ['#f0dbe6', '#e0c2d3'], lavender: ['#e9def3', '#d8c7e8'],
  periwinkle: ['#dfe0f7', '#c8caef'], sky: ['#dbe7f8', '#c0d4f1'], seafoam: ['#d5ebe6', '#b9dbd3'], sage: ['#dde9d6', '#c4d9ba'],
  sand: ['#f3e8cc', '#e6d5ab'], stone: ['#e8e6e2', '#d4d1cb'],
};
const OLD_COLORS = { crimson: 'rose', navy: 'sky', green: 'sage', gold: 'sand', slate: 'stone', violet: 'lavender', teal: 'seafoam', orange: 'peach', pink: 'mauve' };
const clientColor = (k) => CLIENT_COLORS[k] || CLIENT_COLORS[OLD_COLORS[k]] || CLIENT_COLORS.stone;
const clientOf = (t) => S.clients.find((c) => c.id === t.client) || null;
function splitTodos(list, k) {
  const open = list.filter((t) => !t.done && (!t.due || t.due <= k)).sort((a, b) => (a.due || '9') .localeCompare(b.due || '9') || (a.time || '99').localeCompare(b.time || '99') || a.created - b.created);
  const done = list.filter((t) => t.done && t.doneOn === k);
  const later = list.filter((t) => !t.done && t.due && t.due > k).length;
  return { open, done, later };
}
function todosFor(wid, k, all = false, client) {
  return splitTodos(S.todos.filter((t) => t.wid === wid && (all || inCtx(t)) && (client === undefined || (clientOf(t)?.id || '') === client)), k);
}
function todoRow(t) {
  return `<div class="row ${t.done ? 'done' : ''}">
    <button class="check ${t.done ? 'on' : ''}" data-a="todo-toggle" data-id="${t.id}" aria-label="Done">${ICON.check}</button>
    <button class="txt" style="text-align:left" data-a="todo-edit" data-id="${t.id}"><div class="t">${esc(t.text)}</div>${t.due && !t.done ? `<div class="s">${dueLabel(t, sel)}</div>` : ''}</button>
  </div>`;
}
function renderWallet(w) {
  const cards = S.clients.map((c) => ({ id: c.id, name: c.name, color: c.color }));
  if (S.todos.some((t) => t.wid === w.id && t.ctx === 'work' && !clientOf(t) && !t.done)) cards.push({ id: '', name: 'No client', color: 'stone' });
  if (!cards.length) return `<div class="empty">Give each client their own color-coded card. <button data-a="client-new">Add your first client</button></div>`;
  const openId = S.settings.openClient;
  return `<div class="wallet">${cards.map((c) => {
    const r = todosFor(w.id, sel, false, c.id); const isOpen = openId === c.id;
    const [c1, c2] = clientColor(c.color);
    const overdue = r.open.some((t) => t.due && t.due < sel);
    const nextDue = r.open.find((t) => t.due);
    const meta = r.open.length ? `${r.open.length} open` : 'All clear';
    return `<div class="wcard ${isOpen ? 'open' : ''}" style="--c1:${c1};--c2:${c2}">
      <div class="wh" data-a="client-toggle" data-client="${c.id}" role="button" aria-expanded="${isOpen}">
        <span class="wn">${esc(c.name)}</span>
        ${overdue ? '<span class="wdot" title="Overdue"></span>' : ''}
        <span class="wm">${meta}${!isOpen && nextDue && !overdue ? ` · ${esc(dueShort(nextDue))}` : ''}</span>
        ${isOpen && c.id ? `<button class="wedit" data-a="client-edit" data-client="${c.id}" aria-label="Edit client">${ICON.dots}</button>` : ''}
      </div>
      ${isOpen ? `<div class="wb">
        <div class="rows">${r.open.map(todoRow).join('')}${r.done.map(todoRow).join('')}</div>
        ${!r.open.length && !r.done.length ? '<div class="empty">Nothing for this client yet.</div>' : ''}
        <form class="add-row" data-f="todo-add" data-wid="${w.id}" data-client="${c.id}"><span class="ic">${ICON.plus}</span><input name="t" placeholder="Add a to-do for ${esc(c.name)}" autocomplete="off" enterkeyhint="done"></form>
        ${r.later ? `<div class="hint" style="margin-top:8px">${r.later} upcoming later · <button class="link" data-a="todo-upcoming" data-wid="${w.id}" data-client="${c.id}">See all</button></div>` : ''}
      </div>` : ''}
    </div>`;
  }).join('')}</div>
  <button class="add-client" data-a="client-new">${ICON.plus} Add client</button>`;
}
function dueShort(t) {
  if (t.due === sel) return t.time ? fmtTime(new Date(`${t.due}T${t.time}`)) : 'due today';
  return 'next ' + parseKey(t.due).toLocaleDateString([], { weekday: 'short' });
}
function sheetClient(c) {
  const isNew = !c;
  const used = S.clients.map((x) => x.color);
  c = c || { name: '', color: Object.keys(CLIENT_COLORS).find((k) => !used.includes(k)) || 'sky' };
  if (!CLIENT_COLORS[c.color]) c = { ...c, color: OLD_COLORS[c.color] || 'stone' };
  const n = isNew ? 0 : S.todos.filter((t) => t.client === c.id && !t.done).length;
  openSheet(`<h2>${isNew ? 'New client' : 'Edit client'}</h2>
    <form data-f="client" data-id="${c.id || ''}">
      <div class="field"><label>Client name</label><input name="name" value="${esc(c.name)}" required autocomplete="off"></div>
      <div class="field"><label>Card color</label><div class="swatches">${Object.entries(CLIENT_COLORS).map(([k, [a, b]]) => `<label><input type="radio" name="color" value="${k}" ${k === c.color ? 'checked' : ''}><span style="background:linear-gradient(135deg,${a},${b})"></span></label>`).join('')}</div></div>
      <button class="btn" type="submit">${isNew ? 'Add client' : 'Save'}</button>
      ${!isNew ? `<button class="btn ghost" type="button" data-a="client-move" data-client="${c.id}" data-d="-1">Move card up</button><button class="btn ghost" type="button" data-a="client-move" data-client="${c.id}" data-d="1">Move card down</button>
      <button class="btn danger" type="button" data-a="client-del" data-client="${c.id}">Delete client${n ? ` (its ${n} to-do${n > 1 ? 's' : ''} move to “No client”)` : ''}</button>` : ''}
    </form>`, (sh) => {
    const sw = () => { const none = sh.querySelector('[data-rt-unit]').value === 'none'; sh.querySelectorAll('.rt-cad').forEach((e) => (e.hidden = none)); sh.querySelectorAll('.rt-none').forEach((e) => (e.hidden = !none)); };
    sh.querySelector('[data-rt-unit]').addEventListener('change', sw);
    if (isNew) setTimeout(() => sh.querySelector('[name=name]').focus(), 300);
  });
}
function dueLabel(t, k) {
  if (!t.due) return '';
  const tm = t.time ? ' · ' + fmtTime(new Date(`${t.due}T${t.time}`)) : '';
  if (t.due < k) return `<span class="tag red">Overdue</span> <span>${parseKey(t.due).toLocaleDateString([], { month: 'short', day: 'numeric' })}${tm}</span>`;
  if (t.due === k) return t.time ? `<span>${fmtTime(new Date(`${t.due}T${t.time}`))}</span>` : '<span>Today</span>';
  return `<span>${parseKey(t.due).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}${tm}</span>`;
}

// ---------- render ----------
function render() {
  document.documentElement.dataset.theme = S.settings.theme === 'auto' ? '' : S.settings.theme;
  if (S.settings.theme === 'auto') delete document.documentElement.dataset.theme;
  const app = $('#app');
  if (tab === 'today') app.innerHTML = renderToday();
  else if (tab === 'trends') app.innerHTML = renderTrends();
  else app.innerHTML = renderSettings();
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === (detail ? detailFrom : tab)));
  if (tab === 'today' && editing) initSortable();
}

function renderToday() {
  if (!editing && detail && widget(detail)) return renderDetail(widget(detail));
  if (!editing) { detail = null; sel = todayKey(); }
  const d = parseKey(sel), isToday = sel === todayKey();
  const head = `
  <div class="top">
    <div>
      <h1 class="title">${isToday ? 'Today' : esc(d.toLocaleDateString([], { weekday: 'long' }))}</h1>
      <div class="subtitle">${esc(d.toLocaleDateString([], { weekday: isToday ? 'long' : undefined, month: 'long', day: 'numeric', year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined }))}</div>
    </div>
    <div class="pills">
      <button class="pill" data-a="sync" aria-label="Sync">${ICON.sync}<span>${S.sync.at ? relTime(S.sync.at) : 'Sync'}</span></button>
      <button class="pill icon ${editing ? 'on' : ''}" data-a="toggle-edit" aria-label="Edit layout">${editing ? ICON.check : ICON.pen}</button>
    </div>
  </div>
  ${editing ? renderWeek() : '<div style="height:16px"></div>'}`;
  let banner = '';
  if (S.sync.pending && !editing) {
    banner = `<div class="banner"><div class="grow"><b>Back from Shortcuts?</b><br>Bring in your synced Health &amp; calendar data.</div><button class="btn-sm" data-a="paste-sync">Bring in</button><button class="btn-sm" style="background:none" data-a="cancel-sync" aria-label="Dismiss">${ICON.x}</button></div>`;
  }
  if (editing) {
    return head + `<div class="hint" style="margin:0 4px 10px">Drag to reorder or move between sections. Tap the eye to hide a widget.</div>
      ${[['top', 'Pinned to top'], ...CATS].map(([cat, label]) => `<div class="sec-h"><span>${label}</span></div>
      <div class="stack sortlist" data-cat="${cat}">${S.widgets.filter((w) => (w.cat || catFor(w.type)) === cat).map((w) => `
        <div class="card edit-row ${w.hidden ? 'hid' : ''}" data-id="${w.id}" style="padding:12px 14px">
          <span class="handle">${ICON.handle}</span>
          <span style="font-size:18px">${esc(w.icon)}</span>
          <span class="nm">${esc(w.title)}${TYPES[w.type] && TYPES[w.type].label !== w.title ? `<small>${TYPES[w.type].label}</small>` : ''}</span>
          <button class="act" data-a="hide" data-id="${w.id}" aria-label="Hide or show">${w.hidden ? ICON.eyeoff : ICON.eye}</button>
          <button class="act" data-a="edit-widget" data-id="${w.id}" aria-label="Settings">${ICON.dots}</button>
        </div>`).join('')}</div>`).join('')}
      <button class="btn ghost" style="margin-top:14px" data-a="new-widget">${ICON.plus} Add widget</button>`;
  }
  return head + banner + renderTiles();
  const card = (w) => {
    let body = '';
    try { body = (RENDER[w.type] || (() => ''))(w); } catch (e) { console.error(e); body = '<div class="empty">Something went wrong showing this widget.</div>'; }
    return `<section class="card" data-wid="${w.id}">
      <div class="card-h"><span class="ico">${esc(w.icon)}</span><span class="name">${esc(w.title)}</span>${META[w.type] ? META[w.type](w) : ''}<button class="more" data-a="edit-widget" data-id="${w.id}" aria-label="Widget settings">${ICON.dots}</button></div>
      ${body}</section>`;
  };
  const vis = S.widgets.filter((w) => !w.hidden);
  let html = `<div class="stack">${vis.filter((w) => w.cat === 'top').map(card).join('')}</div>`;
  for (const [cat, label] of CATS) {
    const ws = vis.filter((w) => (w.cat || catFor(w.type)) === cat);
    if (!ws.length) continue;
    const shut = S.settings.collapsed?.[cat];
    const hasCtx = cat === 'productivity' && ws.some((w) => w.type === 'todos' || w.type === 'calendar');
    html += `<div class="sec-h"><button class="sec-t" data-a="collapse" data-cat="${cat}"><span>${label}</span><span class="chev ${shut ? 'shut' : ''}">${ICON.chev}</span>${shut ? `<small>${ws.length}</small>` : ''}</button>
      ${hasCtx && !shut ? `<div class="seg" role="tablist"><button class="${ctx() === 'personal' ? 'on' : ''}" data-a="ctx" data-v="personal">Personal</button><button class="${ctx() === 'work' ? 'on' : ''}" data-a="ctx" data-v="work">Work</button></div>` : ''}</div>
      ${shut ? '' : `<div class="stack">${ws.map(card).join('')}</div>`}`;
  }
  if (!vis.length) html = '<div class="card empty">No widgets showing. Tap the pencil to add or unhide some.</div>';
  return head + banner + html;
}

// ---------- tiles ----------
let detail = null, detailFrom = 'today'; // widget id open full screen, and the tab it came from
const TILE_ORDER = { weather: 0, calendar: 0, verse: 1, steps: 2, exercise: 2, mta: 2, todos: 2, small: 3, stocks: 4 };
const isSteps = (w) => w.type === 'number' && w.config.source === 'steps';
function tileKind(w) {
  if (isSteps(w)) return 'steps';
  if (['weather', 'calendar', 'verse', 'exercise', 'mta', 'todos', 'stocks'].includes(w.type)) return w.type;
  return 'small';
}
const TILE_SIZE = { weather: 'half', calendar: 'half', verse: 'full', steps: 'half', exercise: 'half', mta: 'half', todos: 'half', small: 'small', stocks: 'full' };
const TILE_HUE = { // [fill, dot] — warm palette, flat
  weather: ['#ece6dc', '#c9b9a3'], calendar: ['#fbe3d9', '#e0a58f'], verse: ['#1d1c1a', '#1d1c1a'],
  steps: ['#efdfb6', '#c9a24f'], exercise: ['#f2d3c7', '#c86f55'], mta: ['#dfe8d6', '#7f9a6a'], todos: ['#f5e2cf', '#d49a68'],
  stocks: ['#dfe8d6', '#7f9a6a'], checklist: ['#f4d9cd', '#cf7f63'], checkin: ['#efdba8', '#c79a3a'], routines: ['#d7e3cc', '#6e8c58'],
  packages: ['#ead6b9', '#b48a55'], number: ['#e6ddd0', '#a8957c'], note: ['#efd6d0', '#b8766a'] };
const tileColor = (k) => TILE_HUE[k] || TILE_HUE.mta;
const DATED = ['calendar', 'todos', 'checkin', 'number', 'exercise', 'checklist', 'note', 'verse'];
function nextEvents() {
  const workCals = (S.settings.workCals || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const t = todayKey(), now = new Date();
  const today = S.events.filter((e) => { const s = new Date(e.start); if (isNaN(s)) return false; if (e.allDay) { const en = e.end ? new Date(e.end) : s; return dkey(s) <= t && (dkey(en) >= t || dkey(s) === t); } return dkey(s) === t; })
    .map((e) => ({ ...e, work: workCals.includes(String(e.cal || '').toLowerCase()) }));
  const timed = today.filter((e) => !e.allDay).sort((a, b) => new Date(a.start) - new Date(b.start));
  const upcoming = timed.filter((e) => new Date(e.end || e.start) >= now);
  return { all: today.filter((e) => e.allDay), timed, upcoming };
}
function untilText(d) {
  const m = Math.round((d - Date.now()) / 60000);
  if (m <= 0) return 'Now';
  if (m < 60) return `In ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return `In ${h}h${r ? ` ${r}m` : ''}`;
}
const TILE = {
  weather(w) {
    const k = wxKey(w); const st = S.weather[k]; const d = st?.data; const u = w.config.unit === 'C' ? 'C' : 'F';
    const ps = [...(w.config.follow ? [{ id: 'here', name: S.here?.name || 'Here' }] : []), ...wxPlaces(w)];
    const cur = ps.find((p) => p.id === k) || ps[0] || { name: 'Weather' };
    const pill = `<button class="t-loc" data-a="wx-cycle" data-wid="${w.id}" aria-label="Switch place">${k === 'here' ? '📍 ' : ''}${esc(cur.name)}${ps.length > 1 ? ' <span class="car">▾</span>' : ''}</button>`;
    if (!d) return `${pill}<div class="t-big muted">–°</div><div class="t-sub">${st?.err ? esc(st.err) : 'Loading…'}</div>`;
    const [ic, label] = wxInfo(d.current.weather_code, d.current.is_day);
    return `${pill}<div class="t-wx"><div class="t-big">${Math.round(d.current.temperature_2m)}°</div><div class="t-ic">${ic}</div></div>
      <div class="t-sub">Feels like ${Math.round(d.current.apparent_temperature)}°</div>`;
  },
  calendar() {
    const { all, timed, upcoming } = nextEvents();
    const head = '<div class="t-lbl">Calendar</div>';
    if (!S.sync.at) return head + '<div class="t-mid">Sync to see your events</div>';
    const n = upcoming[0];
    if (!n) return head + `<div class="t-mid">${timed.length ? 'Done for today' : all.length ? esc(all[0].title) : 'Nothing today'}</div><div class="t-sub">${all.length && timed.length ? esc(all[0].title) : timed.length ? `${timed.length} event${timed.length > 1 ? 's' : ''} today` : 'Free day'}</div>`;
    const s = new Date(n.start);
    const rest = upcoming.length - 1;
    return head + `<div class="t-until">${s <= new Date() ? 'Happening now' : untilText(s)}</div>
      <div class="t-ev">${esc(n.title)}</div>
      <div class="t-sub">${fmtTime(s)}${rest ? ` · +${rest} more` : n.work ? ' · Work' : ''}</div>`;
  },
  verse() {
    const v = verseFor(todayKey());
    if (!v) return '<div class="t-lbl">Verse of the day</div>';
    return `<div class="t-lbl">Verse of the day</div><p class="t-verse">${esc(v.text)}</p><div class="t-sub"><b>${esc(v.ref)}</b> · KJV</div>`;
  },
  steps(w) {
    const { v } = numberValue(w, todayKey()); const goal = num(w.config.goal);
    const pct = goal ? Math.min(100, ((v || 0) / goal) * 100) : 0;
    return `<div class="t-lbl">${esc(w.title)}</div><div class="t-big">${v != null ? fmtNum(v) : '0'}</div>
      ${goal ? `<div class="t-bar"><i style="width:${pct}%"></i></div><div class="t-sub">${v >= goal ? 'Goal reached 🎉' : `${fmtNum(Math.max(goal - (v || 0), 0))} to go`}</div>` : `<div class="t-sub">${esc(w.config.unit || '')}</div>`}`;
  },
  exercise() {
    const st = weekStats(todayKey());
    return `<div class="t-lbl">Exercise · this week</div><div class="t-big ex-big">${fmtNum(st.mins)}<small>min</small></div>
      ${weekDots(st)}
      <div class="t-sub">${st.wk.length} workout${st.wk.length === 1 ? '' : 's'}${st.miles ? ` · ${fmtNum(st.miles, 1)} mi run` : ''}</div>`;
  },
  mta(w) {
    const c = w.config; const m = S.mta[w.id]; const now = Date.now() / 1000;
    const head = `<div class="t-lbl">${esc(c.station || 'Trains')}</div>`;
    if (!c.stop) return head + '<div class="t-mid">Pick a station</div>';
    if (!m) return head + '<div class="t-sub">Loading…</div>';
    return head + `<div class="t-trains">${dirOrder(c.dirN || 'Uptown', c.dirS || 'Downtown').map(([d, label]) => {
      const l = (m.arr || []).filter((a) => a.dir === d && a.t >= now - 20).sort((a, b) => a.t - b.t).slice(0, 2);
      const mins = l.map((a) => Math.max(0, Math.floor((a.t - now) / 60)));
      return `<div class="t-trd"><div class="t-dir">To ${esc(label)}</div><div class="t-tr">${l[0] ? bullet(l[0].route) : '<span class="t-nob"></span>'}<b>${l.length ? mins.map((x) => (x < 1 ? 'Now' : x)).join(', ') : '–'}</b>${l.length && mins[mins.length - 1] >= 1 ? '<small>min</small>' : ''}</div></div>`;
    }).join('')}</div>`;
  },
  todos(w) {
    const seg = `<div class="seg t-seg"><button class="${ctx() === 'personal' ? 'on' : ''}" data-a="ctx" data-v="personal">Personal</button><button class="${ctx() === 'work' ? 'on' : ''}" data-a="ctx" data-v="work">Work</button></div>`;
    const r = todosFor(w.id, todayKey());
    if (ctx() === 'work') {
      const cs = S.clients.map((c) => ({ c, n: todosFor(w.id, todayKey(), false, c.id).open.length })).filter((x) => x.n);
      return seg + `<div class="t-big">${r.open.length}<small>open</small></div>
        <div class="t-clients">${cs.slice(0, 4).map(({ c, n }) => `<span style="--c1:${clientColor(c.color)[0]};--c2:${clientColor(c.color)[1]}">${esc(c.name)} <b>${n}</b></span>`).join('') || '<span class="t-sub" style="margin:0">All clear</span>'}</div>`;
    }
    return seg + `<div class="t-big t-big-todo">${r.open.length}<small>open</small></div><div class="t-rows">${r.open.slice(0, 1).map((t) => `<div class="t-row"><button class="check" data-a="todo-toggle" data-id="${t.id}" aria-label="Done">${ICON.check}</button><span>${esc(t.text)}</span></div>`).join('') || '<div class="t-mid" style="margin-top:6px">All clear ✓</div>'}</div>
`;
  },
  stocks(w) {
    const syms = w.config.symbols;
    if (!S.settings.finnhubKey || !syms.length) return '<div class="t-lbl">Stocks</div><div class="t-sub">Tap to set up</div>';
    return `<div class="t-lbl">Stocks</div><div class="t-stocks">${syms.map((s) => {
      const q = S.quotes[s]; const cls = !q || q.c == null ? '' : q.d > 0 ? 'up' : q.d < 0 ? 'down' : 'flat';
      return `<div><span class="sym">${esc(s)}</span><b>${q?.c != null ? q.c.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '…'}</b><span class="chg ${cls}">${q?.c != null ? fmtChg(q.d) : ''}</span></div>`;
    }).join('')}</div>`;
  },
  small(w) {
    const t = todayKey(); let big = '', sub = '';
    if (w.type === 'checklist') { const c = w.config; const left = (c.items || []).filter((it) => !(c.daily ? entry(w.id, t)?.[it.id] : it.done)).length; big = left; sub = left === 1 ? 'item' : 'items'; }
    else if (w.type === 'checkin') { const it = w.config.items; big = it.length ? `${it.filter((x) => isDone(w, x.id, t)).length}/${it.length}` : '0'; sub = 'today'; }
    else if (w.type === 'routines') { const n = (w.config.items || []).filter((r) => rtDiff(r) <= 0 && r.last !== t && (r.last || r.mode === 'fixed' || rtNone(r))).length; big = n || '✓'; sub = n ? 'due' : 'all set'; }
    else if (w.type === 'packages') { const n = S.packages.filter((p) => !p.archived && p.milestone !== 'delivered').length; big = n; sub = 'on the way'; }
    else if (w.type === 'number') { const { v } = numberValue(w, t); big = v != null ? fmtNum(v, w.config.step % 1 ? 1 : 0) : '0'; sub = w.config.unit || ''; }
    else if (w.type === 'note') { const e = entry(w.id, t) || {}; big = e.rating ? `${e.rating}★` : e.text ? '✎' : '–'; sub = 'today'; }
    return `<div class="t-ico">${esc(w.icon)}</div><div class="t-num">${big}</div><div class="t-name">${esc(w.title.replace(/ list$/i, ''))}</div><div class="t-small-sub">${esc(sub)}</div>`;
  },
};
function renderTiles() {
  const vis = S.widgets.filter((w) => !w.hidden).map((w, i) => ({ w, i, k: tileKind(w) }));
  const SUB = { weather: 0, calendar: 1, steps: 0, exercise: 1, mta: 2, todos: 3, checklist: 0, checkin: 1, routines: 2, packages: 3 };
  const sub = (x) => SUB[x.k === 'small' ? x.w.type : x.k] ?? 9;
  vis.sort((a, b) => TILE_ORDER[a.k] - TILE_ORDER[b.k] || sub(a) - sub(b) || a.i - b.i);
  if (!vis.length) return '<div class="card empty">No widgets showing. Tap the pencil to add or unhide some.</div>';
  return `<div class="tiles">${vis.map(({ w, k }) => {
    let body = ''; try { body = TILE[k](w); } catch (e) { console.error(e); body = `<div class="t-lbl">${esc(w.title)}</div>`; }
    const hue = tileColor(k === 'small' ? w.type : k);
    return `<div class="tile ${TILE_SIZE[k]} k-${k}${['weather', 'calendar', 'verse'].includes(k) ? '' : ' fill'}" style="--c1:${hue[0]};--c2:${hue[1]}" data-a="open-tile" data-id="${w.id}" role="button" tabindex="0" aria-label="Open ${esc(w.title)}">${body}</div>`;
  }).join('')}</div>`;
}
function renderDetail(w) {
  const dated = DATED.includes(w.type);
  const hasCtx = w.type === 'todos' || w.type === 'calendar';
  let body = ''; try { body = (RENDER[w.type] || (() => ''))(w); } catch (e) { console.error(e); body = '<div class="empty">Something went wrong showing this.</div>'; }
  return `<div class="d-top">
      <button class="d-back" data-a="close-tile">${ICON.chev}<span>${detailFrom === 'trends' ? 'Trends' : 'Today'}</span></button>
      <div class="pills">${META[w.type] ? `<span class="d-meta">${META[w.type](w)}</span>` : ''}<button class="pill icon" data-a="edit-widget" data-id="${w.id}" aria-label="Settings">${ICON.dots}</button></div>
    </div>
    <h1 class="title d-title"><span>${esc(w.icon)}</span> ${esc(w.title)}</h1>
    ${dated ? renderWeek(w.type === 'number') : '<div style="height:14px"></div>'}
    ${hasCtx ? `<div class="seg d-seg"><button class="${ctx() === 'personal' ? 'on' : ''}" data-a="ctx" data-v="personal">Personal</button><button class="${ctx() === 'work' ? 'on' : ''}" data-a="ctx" data-v="work">Work</button></div>` : ''}
    <section class="card d-card" data-wid="${w.id}">${body}</section>
    <div class="stack" style="margin-top:12px">${trendDetail(w)}</div>`;
}
function openTile(id) {
  detailFrom = tab === 'trends' ? 'trends' : 'today'; tab = 'today';
  detail = id; sel = todayKey();
  try { history.pushState({ tile: id }, ''); } catch (e) {}
  render(); window.scrollTo(0, 0);
}
function closeTile(fromPop) {
  if (!detail) return;
  detail = null; sel = todayKey(); tab = detailFrom; detailFrom = 'today';
  if (!fromPop && history.state?.tile) { try { history.back(); } catch (e) {} }
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', () => { if (detail) closeTile(true); });

function renderWeek(past) {
  const base = parseKey(sel); const dow = (base.getDay() + 6) % 7; // Monday first
  const mon = past ? addDays(todayKey(), -6) : addDays(sel, -dow); // past: the 7 days ending today
  const habitWs = S.widgets.filter((w) => w.type === 'checkin');
  let out = '<div class="week">';
  for (let i = 0; i < 7; i++) {
    const k = addDays(mon, i), dd = parseKey(k);
    const hasTodo = S.todos.some((t) => !t.done && t.due === k);
    const hab = habitWs.some((w) => w.config.items.some((it) => isDone(w, it.id, k)));
    out += `<button class="day ${k === sel ? 'sel' : ''} ${k === todayKey() ? 'today' : ''}" data-a="day" data-k="${k}">
      <span class="dow">${dd.toLocaleDateString([], { weekday: 'narrow' })}</span><span class="num">${dd.getDate()}</span>
      <span class="dots">${hasTodo ? '<i></i>' : ''}${hab ? '<i class="b"></i>' : ''}</span></button>`;
  }
  return out + '</div>';
}

const META = {
  todos: (w) => { const r = todosFor(w.id, sel); return `<span class="meta">${r.open.length} left</span>`; },
  routines: (w) => { const n = (w.config.items || []).filter((r) => rtDiff(r) <= 0 && r.last !== todayKey()).length; return `<span class="meta">${n ? `${n} due` : ''}</span>`; },
  checkin: (w) => { const it = w.config.items; if (!it.length) return ''; const n = it.filter((x) => isDone(w, x.id, sel)).length; return `<span class="meta">${n}/${it.length}</span>`; },
  calendar: () => S.sync.at ? `<span class="meta">${relTime(S.sync.at)}</span>` : '',
  weather: () => '',
  mta: (w) => { const m = S.mta[w.id]; return m?.at ? `<span class="meta">${relTime(m.at)}</span>` : ''; },
  packages: () => `<button class="meta link" data-a="pkg-add">Add</button>`,
  exercise: () => '',
  stocks: (w) => w.config.symbols.length ? `<button class="meta link" data-a="stocks-refresh">${stockBusy ? 'Updating…' : 'Refresh'}</button>` : '',
};

const RENDER = {
  verse() {
    const v = verseFor(sel);
    if (!v) return '<div class="empty">Verses unavailable.</div>';
    const q = encodeURIComponent(v.ref);
    return `<p class="verse-text">${esc(v.text)}</p>
      <div class="verse-foot"><b>${esc(v.ref)} <span style="font-weight:400;color:var(--text-3)">KJV</span></b>
      <a class="link" style="display:inline-flex;gap:4px;align-items:center;text-decoration:none;font-size:13px" href="https://www.biblegateway.com/passage/?search=${q}&version=NIV" target="_blank" rel="noopener">Read in NIV <span style="width:12px;height:12px;display:inline-block">${ICON.ext}</span></a></div>`;
  },

  calendar() {
    const workCals = (S.settings.workCals || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    const isWork = (e) => workCals.includes(String(e.cal || '').toLowerCase());
    const evs = S.events.filter((e) => {
      if (isWork(e) !== (ctx() === 'work')) return false;
      const s = new Date(e.start); if (isNaN(s)) return false;
      if (e.allDay) { const en = e.end ? new Date(e.end) : s; return dkey(s) <= sel && (dkey(en) >= sel || dkey(s) === sel); }
      return dkey(s) === sel;
    });
    if (!S.sync.at) return `<div class="empty">Your iPhone calendar shows up here after your first sync. <button data-a="guide">Set up syncing</button></div>`;
    if (!evs.length) return `<div class="empty">Nothing scheduled${ctx() === 'work' && !workCals.length ? ' — pick your work calendars in Settings' : ''}.</div>`;
    const all = evs.filter((e) => e.allDay), timed = evs.filter((e) => !e.allDay).sort((a, b) => new Date(a.start) - new Date(b.start));
    const now = new Date(); const isToday = sel === todayKey();
    let html = all.length ? `<div class="allday">${all.map((e) => `<span>${esc(e.title)}</span>`).join('')}</div>` : '';
    let nowDrawn = !isToday;
    for (const e of timed) {
      const s = new Date(e.start), en = e.end ? new Date(e.end) : s;
      if (!nowDrawn && s > now) { html += `<div class="nowline">${fmtTime(now)}</div>`; nowDrawn = true; }
      html += `<div class="ev ${isToday && en < now ? 'past' : ''}"><span class="tm">${fmtTime(s)}</span><span class="et">${esc(e.title)}${e.cal || e.loc ? `<div class="ec">${[e.loc ? `📍 ${esc(e.loc)}` : '', esc(e.cal || '')].filter(Boolean).join(' · ')}</div>` : ''}</span></div>`;
    }
    if (!nowDrawn && timed.length) html += `<div class="nowline">${fmtTime(now)}</div>`;
    return html;
  },

  todos(w) {
    if (ctx() === 'work') return renderWallet(w);
    const r = todosFor(w.id, sel);
    const row = todoRow;
    return `<div class="rows">${r.open.map(row).join('')}${r.done.map(row).join('')}</div>
      ${!r.open.length && !r.done.length ? '<div class="empty">All clear.</div>' : ''}
      <form class="add-row" data-f="todo-add" data-wid="${w.id}"><span class="ic">${ICON.plus}</span><input name="t" placeholder="Add a ${ctx()} to-do" autocomplete="off" enterkeyhint="done"></form>
      ${r.later ? `<div class="hint" style="margin-top:8px">${r.later} upcoming later · <button class="link" data-a="todo-upcoming" data-wid="${w.id}">See all</button></div>` : ''}`;
  },

  checkin(w) {
    const items = w.config.items;
    const addRow = `<form class="add-row" data-f="hb-add" data-wid="${w.id}"><span class="ic">${ICON.plus}</span><input name="t" placeholder="Add a habit" autocomplete="off" enterkeyhint="done"></form>`;
    if (!items.length) return `<div class="empty" style="margin-bottom:6px">No habits yet. Add as many as you like.</div>${addRow}`;
    return `<div class="rows">${items.map((it) => {
      const on = isDone(w, it.id, sel); const st = streak(w, it.id);
      let dots = ''; for (let i = 6; i >= 0; i--) dots += `<i class="${isDone(w, it.id, addDays(sel, -i)) ? 'on' : ''}"></i>`;
      return `<div class="row"><button class="check ${on ? 'on' : ''}" data-a="checkin" data-wid="${w.id}" data-item="${it.id}" aria-label="Check in">${ICON.check}</button>
        <button class="txt" style="text-align:left" data-a="hb-edit" data-wid="${w.id}" data-item="${it.id}"><div class="t">${esc(it.text)}</div></button><span class="mini7">${dots}</span><span class="streak">${st ? `🔥 ${st}` : ''}</span></div>`;
    }).join('')}</div>${addRow}`;
  },

  routines(w) {
    const all = w.config.items || []; const items = all.slice();
    const addBtn = `<button class="near-btn" data-a="rt-new" data-wid="${w.id}">${ICON.plus.replace('<svg', '<svg style="width:13px;height:13px;display:inline;vertical-align:-2px"')} Add routine</button>`;
    if (!items.length) return `<div class="empty" style="margin-bottom:8px">Things you do on a rhythm. Tap one to start, or add your own.</div>
      <div class="chips">${RT_SUGGEST.map(([n, e, u]) => `<button class="chip" style="padding-right:12px" data-a="rt-quick" data-wid="${w.id}" data-name="${esc(n)}" data-every="${e}" data-unit="${u}">${esc(n)} · ${rtRhythm({ every: e, unit: u })}</button>`).join('')}</div>${addBtn}`;
    const t = todayKey();
    items.sort((a, b) => (a.last === t) - (b.last === t) || rtNone(a) - rtNone(b) || (rtDiff(a) === rtDiff(b) ? 0 : rtDiff(a) < rtDiff(b) ? -1 : 1));
    const list = items.map((r) => {
      const col = rtColor(r, all); const d = rtDiff(r), doneToday = r.last === t; const due = rtNext(r);
      let status = '', cls = '', pct = 0;
      const len = rtNone(r) ? 0 : Math.round((parseKey(rtAdd(r.last || t, r, 1)) - parseKey(r.last || t)) / 86400000) || 1;
      if (doneToday) { status = 'Done today'; cls = 'ok'; pct = 0; }
      else if (rtNone(r)) { status = r.remindOn ? (d < 0 ? 'Reminder passed' : d === 0 ? 'Reminder today' : `🔔 ${parseKey(r.remindOn).toLocaleDateString([], { month: 'short', day: 'numeric' })}`) : 'As needed'; cls = r.remindOn && d <= 0 ? 'due' : 'calm'; }
      else if (!r.last && r.mode !== 'fixed') { status = 'Not started'; cls = 'calm'; }
      else if (d < 0) { status = `${-d} day${d === -1 ? '' : 's'} overdue`; cls = 'late'; pct = 100; }
      else if (d === 0) { status = 'Due today'; cls = 'due'; pct = 100; }
      else { status = d === 1 ? 'Tomorrow' : `In ${d} days`; pct = Math.max(4, Math.min(100, (1 - d / len) * 100)); }
      const lastTxt = r.last ? `Last ${parseKey(r.last).toLocaleDateString([], { month: 'short', day: 'numeric' })} · ${agoText(r.last)}` : 'Not done yet';
      return `<div class="rt-row" style="--rc:${col}">
        <span class="rt-sw" aria-hidden="true"></span>
        <button class="txt rt-main" data-a="rt-edit" data-wid="${w.id}" data-item="${r.id}">
          <div class="rt-top"><span class="t">${esc(r.name)}</span><span class="rt-st ${cls}">${status}</span></div>
          <div class="s">${lastTxt} · ${rtRhythm(r)}</div>
          ${rtNone(r) ? '' : `<div class="rt-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>`}
        </button>
        <button class="check ${doneToday ? 'on' : ''}" data-a="rt-done" data-wid="${w.id}" data-item="${r.id}" aria-label="${doneToday ? 'Undo ' : 'Done, '}${esc(r.name)}">${ICON.check}</button></div>`;
    }).join('');
    const left = RT_SUGGEST.filter(([n]) => !items.some((r) => r.name.toLowerCase() === n.toLowerCase()));
    return rtCalendar(w) + `<div class="rt-list">${list}</div>${items.length < 6 && left.length ? `<div class="chips" style="margin-top:10px">${left.slice(0, 4).map(([n, e, u]) => `<button class="chip" style="padding-right:12px;opacity:.85" data-a="rt-quick" data-wid="${w.id}" data-name="${esc(n)}" data-every="${e}" data-unit="${u}">+ ${esc(n)}</button>`).join('')}</div>` : ''}${addBtn}`;
  },

  checklist(w) {
    const c = w.config; const items = c.items || []; const stores = c.stores || [];
    const word = secWord(w);
    const done = (it) => c.daily ? !!entry(w.id, sel)?.[it.id] : !!it.done;
    const row = (it) => `<div class="row ${done(it) ? 'done' : ''}">
      <button class="check ${done(it) ? 'on' : ''}" data-a="cl-toggle" data-wid="${w.id}" data-item="${it.id}" aria-label="Check">${ICON.check}</button>
      <button class="txt" style="text-align:left" data-a="cl-edit" data-wid="${w.id}" data-item="${it.id}"><div class="t">${esc(it.text)}</div></button>
      <button class="more" style="color:var(--text-3);width:28px;height:28px;display:grid;place-items:center" data-a="cl-del" data-wid="${w.id}" data-item="${it.id}" aria-label="Remove">${ICON.x}</button></div>`;
    const sorted = (list) => [...list.filter((x) => !done(x)), ...list.filter(done)];
    const addRow = (sid, ph) => `<form class="add-row" data-f="cl-add" data-wid="${w.id}" data-store="${sid || ''}"><span class="ic">${ICON.plus}</span><input name="t" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="done"></form>`;
    const n = items.filter(done).length;
    let html = items.length ? `<div class="bar" style="margin:0 0 8px"><i style="width:${(n / items.length) * 100}%"></i></div>` : '';
    const loose = items.filter((it) => !it.store || !stores.some((st) => st.id === it.store));
    const tops = stores.filter((st) => !st.parent || !stores.some((p) => p.id === st.parent));
    const kids = (pid) => stores.filter((st) => st.parent === pid);
    if (!stores.length) html += `<div class="rows">${sorted(loose).map(row).join('')}</div>${addRow('', 'Add an item')}`;
    else {
      if (loose.length) html += `<div class="rows">${sorted(loose).map(row).join('')}</div>`;
      for (const st of tops) {
        const subs = kids(st.id); const ids = [st.id, ...subs.map((x) => x.id)];
        const its = items.filter((it) => ids.includes(it.store)); const left = its.filter((x) => !done(x)).length;
        const own = items.filter((it) => it.store === st.id);
        const shut = c.shut?.[st.id];
        const subHtml = subs.map((sb) => {
          const sits = items.filter((it) => it.store === sb.id); const sl = sits.filter((x) => !done(x)).length; const ss = c.shut?.[sb.id];
          return `<div class="cl-sub"><div class="cl-sec sub"><button class="cl-sec-h" data-a="cl-shut" data-wid="${w.id}" data-store="${sb.id}"><span class="chev ${ss ? 'shut' : ''}">${ICON.chev}</span><b>${esc(sb.name)}</b><small>${sits.length ? (sl ? `${sl} left` : 'All got ✓') : 'Empty'}</small></button><button class="more" style="color:var(--text-3)" data-a="cl-store" data-wid="${w.id}" data-store="${sb.id}" aria-label="Edit ${esc(sb.name)}">${ICON.dots}</button></div>
            ${ss ? '' : `<div class="rows">${sorted(sits).map(row).join('')}</div>${addRow(sb.id, `Add to ${sb.name}`)}`}</div>`;
        }).join('');
        html += `<div class="cl-sec"><button class="cl-sec-h" data-a="cl-shut" data-wid="${w.id}" data-store="${st.id}"><span class="chev ${shut ? 'shut' : ''}">${ICON.chev}</span><b>${esc(st.name)}</b><small>${its.length ? (left ? `${left} left` : 'All got ✓') : 'Empty'}</small></button><button class="more" style="color:var(--text-3)" data-a="cl-store" data-wid="${w.id}" data-store="${st.id}" aria-label="Edit ${esc(word)}">${ICON.dots}</button></div>
          ${shut ? '' : `<div class="rows">${sorted(own).map(row).join('')}</div>${addRow(st.id, `Add to ${st.name}`)}${subHtml}<button class="link cl-addsub" data-a="cl-store" data-wid="${w.id}" data-parent="${st.id}">+ Add a section to ${esc(st.name)}</button>`}`;
      }
    }
    html += `<div class="hint" style="margin-top:10px">${!c.daily && n ? `${n} checked · <button class="link" data-a="cl-clear" data-wid="${w.id}">Remove checked</button> · <button class="link" data-a="cl-reset" data-wid="${w.id}">Uncheck all</button> · ` : ''}<button class="link" data-a="cl-store" data-wid="${w.id}">+ Add ${esc(word)}</button></div>`;
    return html;
  },

  number(w) {
    const c = w.config; const { v, src, from } = numberValue(w, sel);
    const goal = num(c.goal);
    let sub = '';
    if (src === 'health') sub = `<span class="src">From ${HEALTH_LABEL[c.source]}</span>`;
    else if (src === 'carry') sub = `Last logged ${parseKey(from).toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
    else if (goal) sub = v != null ? `${fmtNum(Math.max(goal - v, 0))} to go · goal ${fmtNum(goal)}` : `Goal ${fmtNum(goal)}`;
    if (goal && v != null && v >= goal && src !== 'carry') sub = `Goal reached 🎉`;
    let bars = '', max = 0; const vals = [];
    for (let i = 6; i >= 0; i--) { const kk = addDays(sel, -i); const x = entry(w.id, kk) ?? (c.source !== 'manual' ? S.health[kk]?.[c.source] : null); vals.push(x); if (x != null) max = Math.max(max, x); }
    max = Math.max(max, goal || 0) || 1;
    vals.forEach((x, i) => { bars += `<i class="${i === 6 ? 'cur' : x != null ? 'on' : ''}" style="height:${x != null ? Math.max(10, (x / max) * 100) : 10}%"></i>`; });
    return `<div class="num-wrap">
        <button class="num-val" data-a="num-set" data-wid="${w.id}">
          <div class="num-big">${v != null ? fmtNum(v, c.step % 1 ? 1 : 0) : '–'}<small>${esc(c.unit || '')}</small></div>
          <div class="num-sub">${sub}</div>
        </button>
        <span class="bars7" aria-hidden="true">${bars}</span>
        <span class="step-btns"><button class="step" data-a="num-step" data-wid="${w.id}" data-d="-1" aria-label="Decrease">${ICON.minus}</button><button class="step plus" data-a="num-step" data-wid="${w.id}" data-d="1" aria-label="Increase">${ICON.plus}</button></span>
      </div>
      ${goal && src !== 'carry' ? `<div class="bar"><i style="width:${Math.min(100, ((v || 0) / goal) * 100)}%"></i></div>` : ''}`;
  },

  note(w) {
    const c = w.config; const e = entry(w.id, sel) || {};
    let html = '';
    if (c.rating !== false) {
      const max = c.scale || 5;
      html += `<div class="stars">${Array.from({ length: max }, (_, i) => `<button class="${e.rating === i + 1 ? 'on' : ''}" data-a="rate" data-wid="${w.id}" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
    }
    if (c.text !== false) {
      html += e.text ? `<button class="note-prev" style="width:100%;text-align:left" data-a="note-edit" data-wid="${w.id}">${esc(e.text)}</button>`
        : `<button class="add-row" style="width:100%;height:42px;${c.rating !== false ? 'margin-top:10px' : ''}" data-a="note-edit" data-wid="${w.id}"><span class="ic">${ICON.pen}</span><span style="color:var(--text-3)">Write a note</span></button>`;
    }
    return html;
  },

  weather(w) {
    const k = wxKey(w); const st = S.weather[k]; const d = st?.data; const u = w.config.unit === 'C' ? 'C' : 'F';
    const chips = wxChips(w, k);
    if (!d) return chips + `<div class="empty">${st?.err ? esc(st.err) : 'Loading weather…'}</div>`;
    return chips + (st.note ? `<div class="hint" style="margin:-4px 0 8px">${esc(st.note)}</div>` : '') + wxBody(w, d, u);
  },


  mta(w) {
    const c = w.config; const m = S.mta[w.id];
    if (!c.stop) return `<div class="empty">Pick a station. <button data-a="edit-widget" data-id="${w.id}">Set up</button></div>`;
    if (sel !== todayKey()) return '<div class="empty">Live times show on today’s page.</div>';
    const nearbyLink = `<button class="near-btn" data-a="nearby">📍 Nearby stations &amp; search</button>`;
    if (!m) return '<div class="empty">Loading arrivals…</div>' + nearbyLink;
    return `${c.station ? `<div class="hint" style="margin:-4px 0 10px">${esc(c.station)}</div>` : ''}` + arrivalsHTML(m.arr, c.dirN || 'Uptown', c.dirS || 'Downtown', c.count || 3, m.err) + nearbyLink;
  },

  packages() {
    const list = S.packages.filter((p) => !p.archived && !(p.deliveredAt && Date.now() - new Date(p.deliveredAt) > 3 * 86400000));
    if (!S.settings.ship24Key && !S.packages.length) return `<div class="empty">Add a free Ship24 key in Settings for live status, then add a tracking number. <button data-a="goto-settings">Open Settings</button></div>`;
    if (!list.length) return `<div class="empty">No packages on the way. <button data-a="pkg-add">Add one</button></div>`;
    return `<div class="rows">${list.map((p) => {
      const ms = MILESTONE[p.milestone] || (p.err ? ['Not found yet', 'grey'] : S.settings.ship24Key ? ['Checking…', 'grey'] : [carrierOf(p.number).name, 'grey']);
      const sub = p.milestone === 'delivered' ? `Delivered ${p.deliveredAt ? fmtWhen(p.deliveredAt) : ''}` : p.eta ? `Arriving ${fmtDay(p.eta)}` : p.last ? `${p.last.status}${p.last.loc ? ' · ' + p.last.loc : ''}` : p.err ? p.err : carrierOf(p.number).name;
      return `<button class="pkg" data-a="pkg-open" data-id="${p.id}"><span class="pi">📦</span><span class="txt"><div class="t">${esc(p.name || p.number)}</div><div class="s">${esc(sub)}</div></span><span class="tag ${ms[1]}">${ms[0]}</span></button>`;
    }).join('')}</div>`;
  },

  exercise() {
    const st = S.strava; const acts = workoutList();
    const mins = S.health[sel]?.exercise;
    if (!acts.length && mins == null) return `<div class="empty">No workouts yet.</div><button class="btn ghost" style="margin-top:8px" data-a="wo-log">${ICON.plus} Log a workout</button>`;
    const mon = addDays(sel, -((parseKey(sel).getDay() + 6) % 7));
    const wk = acts.filter((a) => { const k = a.date.slice(0, 10); return k >= mon && k <= addDays(mon, 6); });
    const mi = wk.reduce((x, a) => x + (a.dist || 0), 0) / 1609.34; const secs = wk.reduce((x, a) => x + (a.time || 0), 0);
    const recent = acts.filter((a) => a.date.slice(0, 10) <= sel).slice(0, 4);
    const loggedToday = acts.some((a) => a.date.slice(0, 10) === sel);
    const ws = weekStats(sel); const curMon = addDays(todayKey(), -((parseKey(todayKey()).getDay() + 6) % 7));
    const wkMon = ws.days[0].k; const ago = Math.round((parseKey(curMon) - parseKey(wkMon)) / (7 * 86400000));
    const fmtS = (k) => parseKey(k).toLocaleDateString([], { month: 'short', day: 'numeric' });
    const nav = `<div class="wk-nav"><button class="rc-nav" data-a="wk-shift" data-d="-7" aria-label="Previous week">‹</button>
      <div><b>${ago === 0 ? 'This week' : ago === 1 ? 'Last week' : `${ago} weeks ago`}</b><small>${fmtS(wkMon)} – ${fmtS(addDays(wkMon, 6))}</small></div>
      <button class="rc-nav" data-a="wk-shift" data-d="7" aria-label="Next week" ${ago <= 0 ? 'style="visibility:hidden"' : ''}>›</button></div>`;
    const weekList = [...ws.wk].sort((a, b) => b.date.localeCompare(a.date));
    return `${nav}${weekDots(ws, true)}<div class="ex-tot"><div><b>${fmtNum(ws.mins)}</b><small>minutes</small></div><div><b>${ws.wk.length}</b><small>workouts</small></div><div><b>${fmtNum(ws.miles, 1)}</b><small>miles run</small></div></div>
      ${mins != null ? `<div class="wx-stats" style="margin:0 0 6px"><span>⏱️ ${Math.round(mins)} exercise min ${sel === todayKey() ? 'today' : 'that day'} · Apple Health</span></div>` : ''}
      ${mins > 0 && !loggedToday ? `<button class="nudge" data-a="wo-log" data-min="${Math.round(mins)}">You have ${Math.round(mins)} exercise minutes ${sel === todayKey() ? 'today' : 'that day'}. <b>Log what you did</b></button>` : ''}
      ${weekList.map((a) => `<div class="act-row" ${a.manual ? `data-a="wo-edit" data-id="${a.id}" role="button"` : ''}><span class="ae">${actEmoji(a.type)}</span><div class="txt"><div class="t">${esc(a.name)}</div><div class="s">${[a.dist ? fmtNum(a.dist / 1609.34, 1) + ' mi' : '', a.time ? fmtDur(a.time) : '', /^Run|^Running/.test(a.type) && a.dist ? pace(a) : ''].filter(Boolean).join(' · ')}</div></div><span class="meta" style="font-size:12px;color:var(--text-3);text-align:right">${fmtDay(a.date)}${/T\d\d:\d\d/.test(a.date) ? `<br>${new Date(a.date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}</span></div>`).join('') || `<div class="empty">No workouts ${ago === 0 ? 'yet this week' : 'that week'}.</div>`}
      ${st.access && st.err ? `<div class="hint" style="color:var(--bad);margin-top:6px">${esc(st.err)}</div>` : ''}
      <button class="near-btn" data-a="wo-log">${ICON.plus.replace('<svg', '<svg style="width:13px;height:13px;display:inline;vertical-align:-2px"')} Log a workout</button>`;
  },

  stocks(w) {
    const syms = w.config.symbols;
    if (!S.settings.finnhubKey) return `<div class="empty">Add a free Finnhub key in Settings to see prices. <button data-a="goto-settings">Open Settings</button></div>`;
    if (!syms.length) return `<div class="empty">No symbols yet. <button data-a="edit-widget" data-id="${w.id}">Add a ticker</button></div>`;
    return `<div class="rows">${syms.map((s) => {
      const q = S.quotes[s];
      if (!q || q.c == null) return `<div class="tick"><span class="sym">${esc(s)}</span><span class="spark"></span><span class="px" style="color:var(--text-3)">${q?.err ? esc(q.err) : '…'}</span></div>`;
      const cls = q.d > 0 ? 'up' : q.d < 0 ? 'down' : 'flat';
      return `<div class="tick"><span class="sym">${esc(s)}</span><span class="spark">${spark(q)}</span><span class="px">${q.c.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><span class="chg ${cls}">${fmtChg(q.d)}</span></div>`;
    }).join('')}</div>
    <div class="hint" style="margin-top:6px;font-size:12px;color:var(--text-3)">${syms.some((s) => S.quotes[s]?.at) ? 'Updated ' + relTime(Math.min(...syms.map((s) => S.quotes[s]?.at ? new Date(S.quotes[s].at).getTime() : Date.now()))) : ''}</div>`;
  },
};

function fmtChg(d) { const v = Number(d) || 0; return `${v > 0 ? '+' : v < 0 ? '−' : ''}$${Math.abs(v).toFixed(2)}`; }
function spark(q) {
  const pts = Object.entries(q.hist || {}).sort().slice(-20).map(([, v]) => v);
  if (q.pc != null && pts.length < 2) { pts.unshift(q.pc); }
  if (pts.length < 2) return '';
  const mn = Math.min(...pts), mx = Math.max(...pts), r = mx - mn || 1;
  const d = pts.map((v, i) => `${(i / (pts.length - 1)) * 100},${24 - ((v - mn) / r) * 20 - 2}`).join(' ');
  const col = pts[pts.length - 1] >= pts[0] ? 'var(--good)' : 'var(--bad)';
  return `<svg viewBox="0 0 100 26" preserveAspectRatio="none" style="width:100%;height:26px"><polyline points="${d}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}

const ROUTE_COLORS = { A: '#0039A6', C: '#0039A6', E: '#0039A6', B: '#FF6319', D: '#FF6319', F: '#FF6319', M: '#FF6319', G: '#6CBE45', J: '#996633', Z: '#996633', L: '#A7A9AC', N: '#FCCC0A', Q: '#FCCC0A', R: '#FCCC0A', W: '#FCCC0A', 1: '#EE352E', 2: '#EE352E', 3: '#EE352E', 4: '#00933C', 5: '#00933C', 6: '#00933C', 7: '#B933AD', S: '#808183', GS: '#808183', FS: '#808183', H: '#808183', SI: '#0039A6' };
function bullet(r) {
  const k = String(r || '').replace(/X$/, ''); const col = ROUTE_COLORS[k] || '#808183';
  const dark = ['N', 'Q', 'R', 'W'].includes(k);
  return `<span class="bullet" style="background:${col};color:${dark ? '#111' : '#fff'}">${esc(k.length > 2 ? k.slice(0, 1) : k)}</span>`;
}
const MILESTONE = { info_received: ['Label created', 'grey'], pending: ['Waiting', 'grey'], in_transit: ['In transit', ''], out_for_delivery: ['Out for delivery', 'amber'], available_for_pickup: ['Ready for pickup', 'amber'], failed_attempt: ['Missed delivery', 'red'], exception: ['Problem', 'red'], delivered: ['Delivered', 'green'] };
function carrierOf(n) {
  const x = String(n).replace(/\s+/g, '').toUpperCase();
  if (/^1Z[0-9A-Z]{16}$/.test(x)) return { name: 'UPS', url: `https://www.ups.com/track?tracknum=${x}` };
  if (/^(94|93|92|95|82)\d{18,20}$/.test(x) || /^[A-Z]{2}\d{9}US$/.test(x)) return { name: 'USPS', url: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${x}` };
  if (/^\d{12}$|^\d{15}$|^\d{20}$|^\d{22}$/.test(x)) return { name: 'FedEx', url: `https://www.fedex.com/fedextrack/?trknbr=${x}` };
  if (/^TBA\d+$/.test(x)) return { name: 'Amazon', url: 'https://www.amazon.com/your-orders' };
  return { name: 'Carrier', url: `https://www.ship24.com/tracking?p=${encodeURIComponent(x)}` };
}
function fmtDay(iso) {
  const d = new Date(iso); if (isNaN(d)) return '';
  const k = dkey(d), t = todayKey();
  if (k === t) return 'today'; if (k === addDays(t, 1)) return 'tomorrow'; if (k === addDays(t, -1)) return 'yesterday';
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}
function fmtWhen(iso) { const d = new Date(iso); return isNaN(d) ? '' : `${fmtDay(iso)}${/T\d/.test(iso) ? ' ' + fmtTime(d) : ''}`; }
function fmtDur(s) { if (!s) return '0m'; const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? `${h}h ${m}m` : `${m}m`; }
function pace(a) { const p = a.time / (a.dist / 1609.34); return `${Math.floor(p / 60)}:${pad(Math.round(p % 60))}/mi`; }
const isRun = (a) => /run|jog/i.test(`${a.type} ${a.name}`);
const isLift = (a) => /strength|lift|weight|functional|traditional|core/i.test(`${a.type} ${a.name}`);
function weekStats(day) {
  const mon = addDays(day, -((parseKey(day).getDay() + 6) % 7)); // Monday of that week
  const wk = workoutList().filter((a) => { const k = a.date.slice(0, 10); return k >= mon && k <= addDays(mon, 6); });
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => { const k = addDays(mon, i); const as = wk.filter((a) => a.date.slice(0, 10) === k); return { k, run: as.some(isRun), lift: as.some(isLift), other: as.some((a) => !isRun(a) && !isLift(a)) }; });
  const mins = Math.round(wk.reduce((x, a) => x + (a.time || 0), 0) / 60);
  const miles = wk.filter(isRun).reduce((x, a) => x + (a.dist || 0), 0) / 1609.34;
  return { wk, days, mins, miles };
}
function weekDots(st, big) {
  const t = todayKey();
  return `<div class="wkdots ${big ? 'big' : ''}">${st.days.map((d, i) => {
    const cls = d.run && d.lift ? 'both' : d.run ? 'run' : d.lift ? 'lift' : d.other ? 'other' : '';
    const label = `${parseKey(d.k).toLocaleDateString([], { weekday: 'long' })}: ${d.run && d.lift ? 'ran and lifted' : d.run ? 'ran' : d.lift ? 'lifted' : d.other ? 'worked out' : 'rest'}`;
    return `<div class="wkd${d.k === t ? ' today' : ''}" aria-label="${label}"><i class="${cls}"></i><span>${parseKey(d.k).toLocaleDateString([], { weekday: 'narrow' })}</span></div>`;
  }).join('')}</div>${big ? '<div class="wk-key"><span><i class="run"></i>Run</span><span><i class="lift"></i>Lift</span><span><i class="other"></i>Other</span></div>' : ''}`;
}
function workoutList() {
  const list = S.strava.access ? [...(S.strava.acts || []), ...(S.workouts || []).filter((w) => w.manual)] : (S.workouts || []);
  return list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
const WO_TYPES = [['Run', '🏃'], ['Walk', '🚶'], ['Strength', '🏋️'], ['Cycling', '🚴'], ['Yoga', '🧘'], ['Pilates', '🤸'], ['HIIT', '🔥'], ['Swim', '🏊'], ['Hike', '🥾'], ['Dance', '💃'], ['Boxing', '🥊'], ['Stretch', '🙆'], ['Sports', '⚽️']];
const WO_DIST = ['Run', 'Walk', 'Cycling', 'Swim', 'Hike'];
function sheetWorkout(wo, presetMin) {
  const isNew = !wo;
  const lastType = (S.workouts || []).filter((x) => x.manual).sort((a, b) => b.date.localeCompare(a.date))[0]?.type;
  wo = wo || { type: lastType || 'Run', date: `${sel}T${pad(new Date().getHours())}:00:00`, time: (presetMin || 30) * 60, dist: 0 };
  const known = WO_TYPES.some(([n]) => n === wo.type);
  openSheet(`<h2>${isNew ? 'Log a workout' : 'Edit workout'}</h2>
    <form data-f="wo" data-id="${wo.id || ''}">
      <div class="field"><label>What did you do?</label><div class="wo-types">${WO_TYPES.map(([n, e]) => `<label><input type="radio" name="type" value="${n}" ${wo.type === n ? 'checked' : ''}><span>${e} ${n}</span></label>`).join('')}
        <label><input type="radio" name="type" value="__other" ${!known ? 'checked' : ''}><span>✏️ Other</span></label></div>
        <input name="other" placeholder="e.g. Spin class, Tennis" value="${known ? '' : esc(wo.type)}" style="margin-top:8px;${known ? 'display:none' : ''}"></div>
      <div class="two"><div class="field"><label>Minutes</label><input name="min" type="number" inputmode="numeric" min="1" value="${Math.round((wo.time || 0) / 60) || ''}" required></div>
        <div class="field wo-dist" style="${WO_DIST.includes(wo.type) ? '' : 'opacity:.45'}"><label>Miles (optional)</label><input name="mi" type="number" inputmode="decimal" step="any" value="${wo.dist ? fmtNum(wo.dist / 1609.34, 2) : ''}"></div></div>
      <div class="two"><div class="field"><label>Day</label><input name="day" type="date" value="${wo.date.slice(0, 10)}"></div>
        <div class="field"><label>Time</label><input name="at" type="time" value="${wo.date.slice(11, 16)}"></div></div>
      <button class="btn" type="submit">${isNew ? 'Save workout' : 'Save'}</button>
      ${!isNew ? `<button class="btn danger" type="button" data-a="wo-del" data-id="${wo.id}">Delete</button>` : ''}
    </form>`, (sh) => {
    sh.querySelectorAll('[name=type]').forEach((r) => r.addEventListener('change', () => {
      const v = sh.querySelector('[name=type]:checked').value;
      sh.querySelector('[name=other]').style.display = v === '__other' ? '' : 'none';
      if (v === '__other') sh.querySelector('[name=other]').focus();
      sh.querySelector('.wo-dist').style.opacity = WO_DIST.includes(v) ? '' : '.45';
    }));
  });
}
// Reads a duration however Shortcuts formats it: 34, "34 min", "1 hr 5 min", "1:05:00", "2,040 s"
function durSecs(v, unit) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return unit === 's' ? v : v * 60;
  const t = String(v).trim().toLowerCase().replace(/,/g, '');
  const clock = t.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (clock) return clock[3] != null ? (+clock[1]) * 3600 + (+clock[2]) * 60 + (+clock[3]) : (+clock[1]) * 60 + (+clock[2]);
  let total = 0, hit = false;
  const re = /([\d.]+)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes|s|sec|secs|second|seconds)\b/g; let m;
  while ((m = re.exec(t))) { hit = true; const n = +m[1]; total += /^h/.test(m[2]) ? n * 3600 : /^m/.test(m[2]) ? n * 60 : n; }
  if (hit) return total;
  const n = parseFloat(t); if (isNaN(n)) return null;
  return unit === 's' ? n : n * 60;
}
function actEmoji(t) {
  const x = String(t || '').toLowerCase();
  const apple = [[/pilates/, '🤸'], [/stretch/, '🙆'], [/sport/, '⚽️'], [/run/, '🏃'], [/cycl|bik|ride/, '🚴'], [/walk/, '🚶'], [/hik/, '🥾'], [/swim/, '🏊'], [/strength|weight/, '🏋️'], [/yoga|pilates|mind/, '🧘'], [/high intensity|hiit/, '🔥'], [/row/, '🚣'], [/ellipt/, '⚙️'], [/stair/, '🪜'], [/danc/, '💃'], [/core|functional|cross/, '💪'], [/soccer/, '⚽️'], [/tennis|pickle/, '🎾'], [/basketball/, '🏀'], [/box|kick/, '🥊']];
  const hit = apple.find(([r]) => r.test(x)); if (hit && !/^[A-Z][a-z]+[A-Z]/.test(t)) return hit[1];
  return actEmojiStrava(t);
}
function actEmojiStrava(t) { return { Run: '🏃', TrailRun: '🏃', VirtualRun: '🏃', Ride: '🚴', VirtualRide: '🚴', EBikeRide: '🚴', MountainBikeRide: '🚵', GravelRide: '🚴', Walk: '🚶', Hike: '🥾', Swim: '🏊', WeightTraining: '🏋️', Workout: '💪', Yoga: '🧘', Rowing: '🚣', Elliptical: '⚙️', StairStepper: '🪜', HighIntensityIntervalTraining: '🔥', Pilates: '🧘', Soccer: '⚽️', Tennis: '🎾', Basketball: '🏀' }[t] || '⚡️'; }

// ---------- trends ----------
function trendSeries(w, days = 14) {
  const vals = []; const t = todayKey();
  for (let i = days - 1; i >= 0; i--) {
    const k = addDays(t, -i); let v = null;
    if (w.type === 'number') v = entry(w.id, k) ?? (w.config.source !== 'manual' ? S.health[k]?.[w.config.source] : null);
    else if (w.type === 'exercise') v = S.health[k]?.exercise ?? null;
    else if (w.type === 'checkin') { const it = w.config.items; v = it.length ? Math.round((it.filter((x) => isDone(w, x.id, k)).length / it.length) * 100) : null; }
    else if (w.type === 'note') v = entry(w.id, k)?.rating ?? null;
    vals.push([k, v]);
  }
  const have = vals.filter(([, v]) => v != null).map(([, v]) => v);
  const avg = have.length ? have.reduce((a, b) => a + b, 0) / have.length : null;
  return { vals, avg };
}
const hasTrend = (w) => ['number', 'exercise', 'note'].includes(w.type) && !(w.type === 'note' && w.config.rating === false) || (w.type === 'checkin' && w.config.items.length);
function trendUnit(w) {
  if (w.type === 'number') { const c = w.config; return `${c.mode === 'sum' || c.source === 'steps' ? 'avg / day' : 'average'}${c.unit ? ' · ' + c.unit : ''}`; }
  return { exercise: 'min avg / day', checkin: 'of habits done', note: 'average rating' }[w.type] || '';
}
function fmtAvg(w, avg) { return avg == null ? '–' : w.type === 'checkin' ? `${Math.round(avg)}%` : fmtNum(avg, w.type === 'note' || (w.config.step % 1) ? 1 : 0); }
function miniBars(vals, goal) {
  const have = vals.map(([, v]) => v).filter((v) => v != null);
  if (!have.length) return '<div class="t-sub" style="margin-top:auto">No data yet</div>';
  const mx = Math.max(...have, goal || 0) || 1;
  return `<div class="mini-bars">${vals.map(([, v], i) => `<i class="${i === vals.length - 1 ? 'cur' : ''}" style="height:${v != null ? Math.max(6, (v / mx) * 100) : 4}%;${v == null ? 'opacity:.25' : ''}"></i>`).join('')}</div>`;
}
function workoutsTrend() {
  const all = workoutList(); if (!all.length) return '';
  const mon0 = addDays(todayKey(), -((new Date().getDay() + 6) % 7));
  const weeks = [];
  const inWeek = (m) => { const e = addDays(m, 6); return all.filter((a) => { const k = a.date.slice(0, 10); return k >= m && k <= e; }); };
  for (let i = 7; i >= 0; i--) { const m = addDays(mon0, -7 * i); weeks.push([m, inWeek(m).reduce((x, a) => x + (a.time || 0), 0) / 60]); }
  const avg = weeks.slice(0, -1).reduce((x, [, v]) => x + v, 0) / 7;
  const counts = {}; all.filter((a) => a.date.slice(0, 10) >= addDays(todayKey(), -27)).forEach((a) => { counts[a.name] = (counts[a.name] || 0) + 1; });
  const mix = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return `<section class="card chart-card"><div class="card-h"><span class="ico">🏃</span><span class="name">Logged workouts</span><span class="meta">8 weeks</span></div>
    <div class="big">${fmtNum(avg, 0)} <small>min / week average</small></div>${barChart(weeks, null)}
    ${mix.length ? `<div class="wx-stats" style="margin-top:10px">${mix.map(([n, c]) => `<span>${actEmoji(n)} ${esc(n)} × ${c}</span>`).join('')}</div><div class="hint" style="font-size:12px;margin-top:6px">Last 4 weeks</div>` : ''}</section>`;
}
// Full history shown under a tile's detail page
function trendDetail(w) {
  if (!hasTrend(w)) return '';
  let html = '';
  if (w.type === 'checkin') {
    html += `<section class="card chart-card"><div class="card-h"><span class="ico">📈</span><span class="name">Last 28 days</span></div>`;
    for (const it of w.config.items) {
      let cells = '', n = 0;
      for (let i = 27; i >= 0; i--) { const on = isDone(w, it.id, addDays(todayKey(), -i)); n += on; cells += `<i class="${on ? 'on' : ''}"></i>`; }
      html += `<div class="hrow"><span>${esc(it.text)}</span><span class="streak">${n}/28 · 🔥 ${streak(w, it.id)}</span></div><div class="grid28">${cells}</div>`;
    }
    return '<div class="d-sec">History</div>' + html + '</section>';
  }
  const { vals, avg } = trendSeries(w);
  html += `<section class="card chart-card"><div class="card-h"><span class="ico">📈</span><span class="name">Last 14 days</span></div>
    <div class="big">${fmtAvg(w, avg)} <small>${esc(trendUnit(w))}</small></div>${barChart(vals, w.type === 'number' ? num(w.config.goal) : null)}</section>`;
  if (w.type === 'exercise') html += workoutsTrend();
  return '<div class="d-sec">History</div>' + html;
}
function renderTrends() {
  const ws = S.widgets.filter((w) => !w.hidden && hasTrend(w));
  const ord = (w) => (isSteps(w) ? 0 : w.type === 'exercise' ? 1 : w.type === 'checkin' ? 2 : 3);
  ws.sort((a, b) => ord(a) - ord(b));
  if (!ws.length) return '<h1 class="page-title">Trends</h1><div class="card empty">Trends appear once you have a few days of data.</div>';
  return `<h1 class="page-title">Trends</h1><div class="subtitle" style="margin:-6px 2px 16px">Last 14 days · tap a tile for more</div><div class="tiles">${ws.map((w) => {
    const { vals, avg } = trendSeries(w); const k = isSteps(w) ? 'steps' : w.type;
    const hue = tileColor(k);
    let extra = '';
    if (w.type === 'checkin') { const best = Math.max(0, ...w.config.items.map((it) => streak(w, it.id))); extra = best ? `🔥 ${best}-day best streak going` : ''; }
    if (w.type === 'exercise') { const n = workoutList().filter((a) => a.date.slice(0, 10) >= addDays(todayKey(), -27)).length; extra = `${n} workout${n === 1 ? '' : 's'} in 4 weeks`; }
    if (w.type === 'number' && num(w.config.goal)) { const hit = vals.filter(([, v]) => v != null && v >= num(w.config.goal)).length; extra = `Goal hit ${hit} of 14 days`; }
    const full = w.type === 'checkin';
    return `<div class="tile ${full ? 'full' : 'half'} trend fill" style="--c1:${hue[0]};--c2:${hue[1]}" data-a="open-tile" data-id="${w.id}" role="button" tabindex="0">
      <div class="t-lbl">${esc(w.icon)} ${esc(w.title)}</div>
      <div class="t-big" style="margin-top:8px">${fmtAvg(w, avg)}</div><div class="t-sub" style="margin-top:0">${esc(trendUnit(w))}</div>
      ${miniBars(vals, w.type === 'number' ? num(w.config.goal) : w.type === 'checkin' ? 100 : null)}
      ${extra ? `<div class="t-sub">${esc(extra)}</div>` : ''}</div>`;
  }).join('')}</div>`;
}
function barChart(vals, goal, line = false) {
  const have = vals.map(([, v]) => v).filter((v) => v != null);
  if (!have.length) return '<div class="empty" style="margin-top:10px">No data yet.</div>';
  const W_ = 320, H = 110, n = vals.length, bw = W_ / n;
  let mn = line ? Math.min(...have) : 0; let mx = Math.max(...have, goal || 0);
  if (line) { const pad_ = (mx - mn) * 0.2 || 1; mn -= pad_; mx += pad_; }
  const y = (v) => H - 16 - ((v - mn) / (mx - mn || 1)) * (H - 26);
  let svg = `<svg class="chart" viewBox="0 0 ${W_} ${H}" preserveAspectRatio="none">`;
  if (goal && !line) svg += `<line x1="0" x2="${W_}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--text-3)" stroke-dasharray="3 4" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  if (line) {
    const pts = vals.map(([, v], i) => v != null ? `${i * bw + bw / 2},${y(v)}` : null).filter(Boolean).join(' ');
    svg += `<polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`;
    vals.forEach(([, v], i) => { if (v != null) svg += `<circle cx="${i * bw + bw / 2}" cy="${y(v)}" r="2.5" fill="var(--accent)"/>`; });
  } else {
    vals.forEach(([, v], i) => { if (v == null) return; const top = y(v); svg += `<rect x="${i * bw + bw * 0.2}" y="${top}" width="${bw * 0.6}" height="${Math.max(2, H - 16 - top)}" rx="3" fill="${i === n - 1 ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 50%, transparent)'}"/>`; });
  }
  vals.forEach(([k], i) => { if (i % 2 === (n - 1) % 2) svg += `<text x="${i * bw + bw / 2}" y="${H - 2}" text-anchor="middle" font-size="9" fill="var(--text-3)">${parseKey(k).getDate()}</text>`; });
  return svg + '</svg>';
}

// ---------- settings ----------
function appUrl() { return location.origin + location.pathname; }
function calNames() { return [...new Set(S.events.map((e) => e.cal).filter(Boolean))].sort(); }
function renderSettings() {
  const s = S.settings;
  return `<h1 class="page-title">Settings</h1>
  <div class="group-h">Sync across devices</div>
  <div class="group">
    <button class="set" style="width:100%;text-align:left" data-a="cloud"><span class="k">${cloudOn() ? 'Shared sync is on' : 'Set up shared sync'}<small>${cloudOn() ? esc(cloudStatus) : 'Same data on your iPhone and Mac, and no more pasting'}</small></span><span class="v">›</span></button>
  </div>
  <div class="group-h">iPhone Health &amp; Calendar</div>
  <div class="group">
    <div class="set"><span class="k">Last iPhone data</span><span class="v">${relTime(S.cloud?.fromAt || S.sync.at)}</span></div>
    <div class="set"><span class="k">Shortcut name<small>Must match the shortcut exactly</small></span><input type="text" data-s="shortcut" value="${esc(s.shortcut)}" autocapitalize="off"></div>
    ${cloudOn() ? '' : `<div class="set"><span class="k">Sync when I open the app<small>Only if the last sync is older than the time below</small></span><input type="checkbox" data-s="autoSync" ${s.autoSync ? 'checked' : ''}></div>
    <div class="set"><span class="k">Minutes between auto-syncs</span><input type="number" inputmode="numeric" data-s="autoSyncMins" value="${esc(s.autoSyncMins)}" style="width:70px"></div>`}
    <button class="set btnrow" style="width:100%;text-align:left" data-a="sync">${cloudOn() ? 'Run the shortcut now' : 'Sync now'}</button>
    <button class="set btnrow" style="width:100%;text-align:left" data-a="guide">Shortcut setup guide</button>
  </div>
  <div class="group-h">Personal &amp; work</div>
  <div class="group">
    <div class="set"><span class="k">Work calendars<small>Names as they appear on your iPhone, comma-separated. Everything else counts as personal.</small></span><input type="text" data-s="workCals" value="${esc(s.workCals)}" placeholder="e.g. Work, Outlook"></div>
  </div>
  ${calNames().length ? `<div class="hint" style="margin:-6px 4px 0">Calendars seen in your last sync: ${calNames().map(esc).join(', ')}</div>` : ''}
  <div class="group-h">Packages</div>
  <div class="group">
    <div class="set"><span class="k">Ship24 API key<small>Free plan at ship24.com · 10 new packages a month</small></span><input type="password" data-s="ship24Key" value="${esc(s.ship24Key)}" placeholder="Paste key" autocomplete="off"></div>
  </div>
  <div class="group-h">Strava</div>
  <div class="group">
    ${S.strava.access ? `<div class="set"><span class="k">Connected${S.strava.athlete?.name ? ' as ' + esc(S.strava.athlete.name) : ''}<small>${S.strava.err ? esc(S.strava.err) : 'Last update ' + relTime(S.strava.at)}</small></span></div>
      <button class="set btnrow" style="width:100%;text-align:left" data-a="strava-refresh">Refresh now</button>
      <button class="set btnrow red" style="width:100%;text-align:left" data-a="strava-off">Disconnect</button>`
    : `<div class="set"><span class="k">Client ID</span><input type="text" inputmode="numeric" data-s="stravaId" value="${esc(s.stravaId)}" placeholder="From strava.com/settings/api"></div>
      <div class="set"><span class="k">Client Secret</span><input type="password" data-s="stravaSecret" value="${esc(s.stravaSecret)}" placeholder="Paste secret" autocomplete="off"></div>
      <button class="set btnrow" style="width:100%;text-align:left" data-a="strava-connect">Connect Strava</button>
      <button class="set btnrow" style="width:100%;text-align:left" data-a="strava-paste">Paste Strava link</button>`}
  </div>
  <div class="group-h">Stocks</div>
  <div class="group">
    <div class="set"><span class="k">Finnhub API key<small>Free at finnhub.io</small></span><input type="password" data-s="finnhubKey" value="${esc(s.finnhubKey)}" placeholder="Paste key" autocomplete="off"></div>
  </div>
  <div class="group-h">Appearance</div>
  <div class="group">
    <div class="set"><span class="k">Theme</span><select data-s="theme" class="v" style="border:0;background:none;font-size:15px"><option value="auto" ${s.theme === 'auto' ? 'selected' : ''}>Match iPhone</option><option value="light" ${s.theme === 'light' ? 'selected' : ''}>Light</option><option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Dark</option></select></div>
    <button class="set btnrow" style="width:100%;text-align:left" data-a="toggle-edit-go">Rearrange widgets</button>
  </div>
  <div class="group-h">Your data</div>
  <div class="group">
    <button class="set btnrow" style="width:100%;text-align:left" data-a="export">Export backup</button>
    <label class="set btnrow" style="cursor:pointer">Restore from backup<input type="file" accept="application/json,.json" data-a="import" class="hidden"></label>
    <button class="set btnrow red" style="width:100%;text-align:left" data-a="reset">Erase everything</button>
  </div>
  <div class="hint" style="margin:16px 4px">Homegirl version ${APP_VERSION}.<br>Everything is stored only on this device. Export a backup now and then. App address for your shortcut:<br><code>${esc(appUrl())}</code></div>`;
}

// ---------- sheets ----------
function openSheet(html, onMount) {
  closeSheet(true);
  const bd = document.createElement('div'); bd.className = 'backdrop'; bd.dataset.a = 'close-sheet';
  const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog');
  sh.innerHTML = `<div class="grab"></div><button class="sheet-x" data-a="close-sheet" aria-label="Close">${ICON.x}</button>${html}`;
  document.body.append(bd, sh);
  requestAnimationFrame(() => { bd.classList.add('show'); sh.classList.add('show'); });
  // swipe down to close (only when the sheet is scrolled to the top)
  let y0 = null, dy = 0;
  sh.addEventListener('touchstart', (e) => { if (sh.scrollTop <= 0 && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; } }, { passive: true });
  sh.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0) sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; if (dy > 90) closeSheet(); else sh.style.transform = ''; y0 = null; });
  onMount && onMount(sh);
  return sh;
}
function closeSheet(instant) {
  nearbyOpen = false;
  document.querySelectorAll('.sheet, .backdrop').forEach((el) => {
    if (instant) return el.remove();
    el.style.transform = ''; el.classList.remove('show'); setTimeout(() => el.remove(), 280);
  });
}

const TYPES = {
  number: { label: 'Number tracker', emoji: '🔢', desc: 'Count or log a number each day: coffees, pages, hours' },
  checkin: { label: 'Yes/no check-in', emoji: '✔️', desc: 'Tap once a day and build a streak' },
  checklist: { label: 'Checklist', emoji: '📝', desc: 'A list for a trip, project, or daily routine' },
  note: { label: 'Note / rating', emoji: '⭐️', desc: 'A 1–5 score, a short note, or both' },
  todos: { label: 'To-do list', emoji: '✅', desc: 'Tasks with due dates; alerts via Reminders' },
  stocks: { label: 'Stock ticker', emoji: '📈', desc: 'Price and daily change for symbols you follow' },
  verse: { label: 'Verse of the day', emoji: '📖', desc: 'A KJV verse that changes daily' },
  calendar: { label: 'Schedule', emoji: '📅', desc: 'Your iPhone calendar for the day' },
  weather: { label: 'Weather', emoji: '🌤️', desc: 'Current conditions, feels-like and today’s forecast' },
  mta: { label: 'Train times', emoji: '🚇', desc: 'Live NYC subway arrivals at a station' },
  packages: { label: 'Package tracker', emoji: '📦', desc: 'Live delivery status (free Ship24 key)' },
  routines: { label: 'Routines', emoji: '🔁', desc: 'Recurring upkeep: plants, hair, nails, bills' },
  exercise: { label: 'Exercise (Strava)', emoji: '🏃', desc: 'This week’s workouts from Strava' },
};
const FEEDS = [['nyct/gtfs-ace', 'A C E'], ['nyct/gtfs-bdfm', 'B D F M'], ['nyct/gtfs-g', 'G'], ['nyct/gtfs-jz', 'J Z'], ['nyct/gtfs-nqrw', 'N Q R W'], ['nyct/gtfs-l', 'L'], ['nyct/gtfs', '1 2 3 4 5 6 7 S'], ['nyct/gtfs-si', 'Staten Island Rwy']];
const EMOJIS = ['💧', '☕️', '📚', '🏃', '🧘', '💊', '🥗', '🍎', '😴', '⚖️', '👟', '💪', '🙏', '📖', '✍️', '🎸', '💰', '📈', '🧹', '🐶', '🌱', '🎯', '🔥', '⭐️', '😊', '🧠', '🚭', '📵', '🚰', '🛒', '✈️', '🏠'];

function sheetNewWidget() {
  openSheet(`<h2>New widget</h2><div class="menu">${Object.entries(TYPES).map(([k, t]) => `<button data-a="new-widget-type" data-type="${k}"><span class="e">${t.emoji}</span><span><b>${t.label}</b><small>${t.desc}</small></span></button>`).join('')}</div>`);
}

function widgetForm(w, isNew) {
  const c = w.config; const t = w.type;
  let f = `<div class="field"><label>Name</label><input name="title" value="${esc(w.title)}" required></div>
    <div class="field"><label>Icon</label><div class="emojis">${[w.icon, ...EMOJIS.filter((e) => e !== w.icon)].slice(0, 32).map((e) => `<button type="button" class="${e === w.icon ? 'on' : ''}" data-emoji="${e}">${e}</button>`).join('')}</div><input type="hidden" name="icon" value="${esc(w.icon)}"></div>
    <div class="field"><label>Section</label><select name="cat">${[['top', 'Pinned to top'], ...CATS].map(([v, l]) => `<option value="${v}" ${(w.cat || catFor(t)) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
  if (t === 'weather') {
    f += `<label class="toggle"><span>Follow my location<br><small style="color:var(--text-3)">Shows weather wherever you are, with your saved places one tap away</small></span><input type="checkbox" name="follow" ${c.follow !== false ? 'checked' : ''}></label>
      <div class="field"><label>Saved places</label><div class="chips" id="chips">${(c.places || []).map((p) => `<span class="chip">${esc(p.name)}<button type="button" data-rm="${esc(p.id)}" aria-label="Remove">${ICON.x}</button></span>`).join('')}</div>
      <div class="hint" style="margin-top:6px">Add places with the + on the weather card.</div></div>
      <div class="field"><label>Units</label><select name="unit"><option value="F" ${c.unit !== 'C' ? 'selected' : ''}>Fahrenheit, mph</option><option value="C" ${c.unit === 'C' ? 'selected' : ''}>Celsius, km/h</option></select></div>`;
  } else if (t === 'mta') {
    f += `<div class="two"><div class="field"><label>Station name</label><input name="station" value="${esc(c.station || '')}"></div>
      <div class="field"><label>Station ID</label><input name="stop" value="${esc(c.stop || '')}" autocapitalize="characters" placeholder="e.g. J30"></div></div>
      <div class="field"><label>Lines feed</label><select name="feed">${FEEDS.map(([v, l]) => `<option value="${v}" ${c.feed === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="two"><div class="field"><label>"N" direction label</label><input name="dirN" value="${esc(c.dirN || 'Uptown')}"></div>
      <div class="field"><label>"S" direction label</label><input name="dirS" value="${esc(c.dirS || 'Downtown')}"></div></div>
      <div class="hint">Station IDs are in the MTA's station list (GTFS stop ID). Gates Av is J30.</div>`;
  } else if (t === 'number') {
    f += `<div class="two"><div class="field"><label>Unit</label><input name="unit" value="${esc(c.unit || '')}" placeholder="cups, pages, hrs"></div>
      <div class="field"><label>Daily goal</label><input name="goal" type="number" inputmode="decimal" step="any" value="${c.goal ?? ''}" placeholder="optional"></div></div>
      <div class="two"><div class="field"><label>+/− step</label><input name="step" type="number" inputmode="decimal" step="any" value="${c.step ?? 1}"></div>
      <div class="field"><label>Each day is…</label><select name="mode"><option value="sum" ${c.mode === 'sum' ? 'selected' : ''}>A running total</option><option value="value" ${c.mode === 'value' ? 'selected' : ''}>A single reading</option></select></div></div>
      <div class="field"><label>Fill in from Apple Health</label><select name="source">${[['manual', 'No, I log it myself'], ['steps', 'Steps'], ['sleep', 'Sleep (hours)'], ['weight', 'Weight'], ['energy', 'Active calories'], ['exercise', 'Exercise minutes']].map(([v, l]) => `<option value="${v}" ${c.source === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <label class="toggle"><span>Show last value on days with no entry</span><input type="checkbox" name="carry" ${c.carry ? 'checked' : ''}></label>`;
  } else if (t === 'checkin') {
    f += `<div class="field"><label>Check-ins</label><div class="chips" id="chips">${(c.items || []).map((it) => `<span class="chip" data-id="${it.id}">${esc(it.text)}<button type="button" data-rm="${it.id}" aria-label="Remove">${ICON.x}</button></span>`).join('')}</div>
      <div class="add-row" style="margin-top:8px"><span class="ic">${ICON.plus}</span><input id="chip-in" placeholder="e.g. Read Bible, Vitamins, Stretch" enterkeyhint="done"><button type="button" class="btn-sm" id="chip-add">Add</button></div>
      <div class="hint" style="margin-top:6px">Add as many as you like, one at a time.</div></div>`;
  } else if (t === 'checklist') {
    f += `<label class="toggle"><span>Resets every day<br><small style="color:var(--text-3)">Like a morning routine</small></span><input type="checkbox" name="daily" ${c.daily ? 'checked' : ''}></label>`;
  } else if (t === 'note') {
    f += `<label class="toggle"><span>1–5 rating</span><input type="checkbox" name="rating" ${c.rating !== false ? 'checked' : ''}></label>
      <label class="toggle"><span>Written note</span><input type="checkbox" name="text" ${c.text !== false ? 'checked' : ''}></label>`;
  } else if (t === 'stocks') {
    f += `<div class="field"><label>Symbols</label><div class="chips" id="chips">${(c.symbols || []).map((s) => `<span class="chip" data-id="${esc(s)}">${esc(s)}<button type="button" data-rm="${esc(s)}" aria-label="Remove">${ICON.x}</button></span>`).join('')}</div>
      <div class="add-row" style="margin-top:8px"><span class="ic">${ICON.plus}</span><input id="chip-in" placeholder="AAPL, VOO, BTC-style symbols" autocapitalize="characters" enterkeyhint="done"></div>
      ${S.settings.finnhubKey ? '' : '<div class="hint">Prices need a free Finnhub key — add it in Settings.</div>'}</div>`;
  }
  return `<h2>${isNew ? 'New ' + TYPES[t].label.toLowerCase() : 'Edit widget'}</h2>
    <form data-f="widget" data-id="${w.id}" data-new="${isNew ? 1 : 0}">${f}
      <button class="btn" type="submit">${isNew ? 'Add to Today' : 'Save'}</button>
      ${!isNew ? `<button class="btn ghost" type="button" data-a="hide" data-id="${w.id}">${w.hidden ? 'Show on Today' : 'Hide from Today'}</button><button class="btn danger" type="button" data-a="delete-widget" data-id="${w.id}">Delete widget</button>` : ''}
    </form>`;
}
let draft = null; // widget being edited in a sheet
function sheetWidget(w, isNew) {
  draft = JSON.parse(JSON.stringify(w));
  draft.config.items ??= draft.type === 'checkin' || draft.type === 'checklist' ? [] : undefined;
  draft.config.symbols ??= draft.type === 'stocks' ? [] : undefined;
  openSheet(widgetForm(draft, isNew), mountWidgetForm);
}
function mountWidgetForm(sh) {
  sh.querySelectorAll('[data-emoji]').forEach((b) => b.addEventListener('click', () => {
    sh.querySelectorAll('[data-emoji]').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    sh.querySelector('[name=icon]').value = b.dataset.emoji;
  }));
  const chipIn = sh.querySelector('#chip-in');
  const redraw = () => {
    const list = draft.type === 'stocks' ? draft.config.symbols.map((s) => ({ id: s, text: s })) : draft.config.items;
    sh.querySelector('#chips').innerHTML = list.map((it) => `<span class="chip">${esc(it.text)}<button type="button" data-rm="${esc(it.id)}" aria-label="Remove">${ICON.x}</button></span>`).join('');
  };
  if (chipIn) {
    const add = () => {
      const v = chipIn.value.trim(); if (!v) return;
      if (draft.type === 'stocks') v.split(/[\s,]+/).filter(Boolean).forEach((s) => { s = s.toUpperCase(); if (!draft.config.symbols.includes(s)) draft.config.symbols.push(s); });
      else draft.config.items.push({ id: uid(), text: v });
      chipIn.value = ''; redraw();
    };
    chipIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); chipIn.focus(); } });
    chipIn.addEventListener('blur', add);
    sh.querySelector('#chip-add')?.addEventListener('click', () => { add(); chipIn.focus(); });
    sh.querySelector('#chips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      if (draft.type === 'stocks') draft.config.symbols = draft.config.symbols.filter((s) => s !== b.dataset.rm);
      else if (draft.type === 'weather') { draft.config.places = draft.config.places.filter((p) => p.id !== b.dataset.rm); b.closest('.chip').remove(); return; }
      else draft.config.items = draft.config.items.filter((it) => it.id !== b.dataset.rm);
      redraw();
    });
  }
}
function submitWidget(form) {
  // iPhone's "done" key can submit the form: if they were typing a habit/symbol, add it instead of closing
  const chipIn = form.querySelector('#chip-in');
  if (chipIn && chipIn.value.trim() && document.activeElement === chipIn) { chipIn.dispatchEvent(new Event('blur')); chipIn.focus(); return; }
  if (chipIn && chipIn.value.trim()) chipIn.dispatchEvent(new Event('blur'));
  const fd = new FormData(form); const isNew = form.dataset.new === '1';
  const w = draft; w.title = (fd.get('title') || '').trim() || TYPES[w.type].label; w.icon = fd.get('icon') || w.icon;
  const c = w.config;
  w.cat = fd.get('cat') || w.cat || catFor(w.type);
  if (w.type === 'weather') {
    c.follow = !!fd.get('follow'); c.unit = fd.get('unit');
  } else if (w.type === 'mta') {
    c.station = fd.get('station').trim(); c.stop = fd.get('stop').trim().toUpperCase(); c.feed = fd.get('feed'); c.dirN = fd.get('dirN').trim(); c.dirS = fd.get('dirS').trim();
    delete S.mta[w.id];
  } else if (w.type === 'number') {
    c.unit = fd.get('unit').trim(); c.goal = num(fd.get('goal')); c.step = num(fd.get('step')) || 1; c.mode = fd.get('mode'); c.source = fd.get('source'); c.carry = !!fd.get('carry');
  } else if (w.type === 'checklist') c.daily = !!fd.get('daily');
  else if (w.type === 'note') { c.rating = !!fd.get('rating'); c.text = !!fd.get('text'); if (!c.rating && !c.text) c.text = true; }
  if (isNew) S.widgets.push(w); else S.widgets[S.widgets.findIndex((x) => x.id === w.id)] = w;
  save(); closeSheet(); render();
  if (w.type === 'stocks') refreshStocks(true);
  if (w.type === 'mta') refreshMTA(true);
  if (w.type === 'weather') refreshWeather(true);
  toast(isNew ? 'Widget added' : 'Saved');
}

function sheetTodo(t, wid) {
  const isNew = !t; t = t || { text: '', due: '', time: '', wid };
  const lists = S.widgets.filter((w) => w.type === 'todos');
  openSheet(`<h2>${isNew ? 'New to-do' : 'Edit to-do'}</h2>
    <form data-f="todo" data-id="${t.id || ''}">
      <div class="field"><label>What needs doing?</label><input name="text" value="${esc(t.text)}" required autocomplete="off"></div>
      <div class="two"><div class="field"><label>Due date</label><input type="date" name="due" value="${esc(t.due || '')}"></div>
      <div class="field"><label>Alert time</label><input type="time" name="time" value="${esc(t.time || '')}"></div></div>
      ${S.clients.length && ((t.ctx || ctx()) === 'work') ? `<div class="field"><label>Client</label><select name="client"><option value="">No client</option>${S.clients.map((c) => `<option value="${c.id}" ${(t.client ?? (isNew ? S.settings.openClient : '')) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label>Personal or work</label><select name="ctx"><option value="personal" ${(t.ctx || ctx()) === 'personal' ? 'selected' : ''}>Personal</option><option value="work" ${(t.ctx || ctx()) === 'work' ? 'selected' : ''}>Work</option></select></div>
      ${lists.length > 1 ? `<div class="field"><label>List</label><select name="wid">${lists.map((w) => `<option value="${w.id}" ${w.id === t.wid ? 'selected' : ''}>${esc(w.title)}</option>`).join('')}</select></div>` : `<input type="hidden" name="wid" value="${esc(t.wid || lists[0]?.id || '')}">`}
      <div class="hint">To-dos with a due date go to your iPhone's Reminders app on the next sync. With an alert time, Reminders notifies you then.</div>
      <button class="btn" type="submit">${isNew ? 'Add' : 'Save'}</button>
      ${isNew ? `<button class="btn ghost" type="submit" name="again" value="1">Add &amp; add another</button>` : ''}
      ${!isNew ? `<button class="btn danger" type="button" data-a="todo-del" data-id="${t.id}">Delete</button>` : ''}
    </form>`, (sh) => { if (isNew) setTimeout(() => sh.querySelector('[name=text]').focus(), 300); });
}

function sheetUpcoming(wid, client) {
  const list = S.todos.filter((t) => t.wid === wid && inCtx(t) && (client === undefined || (clientOf(t)?.id || '') === client) && !t.done && t.due && t.due > sel).sort((a, b) => (a.due + (a.time || '')).localeCompare(b.due + (b.time || '')));
  openSheet(`<h2>Upcoming</h2><div class="card"><div class="rows">${list.map((t) => `<div class="row"><button class="check" data-a="todo-toggle" data-id="${t.id}">${ICON.check}</button><button class="txt" style="text-align:left" data-a="todo-edit" data-id="${t.id}"><div class="t">${esc(t.text)}</div><div class="s">${dueLabel(t, sel)}</div></button></div>`).join('')}</div></div>`);
}

function sheetNumber(w) {
  const { v } = numberValue(w, sel);
  openSheet(`<h2>${esc(w.icon)} ${esc(w.title)}</h2>
    <form data-f="num" data-wid="${w.id}">
      <div class="field"><label>${sel === todayKey() ? 'Today' : parseKey(sel).toLocaleDateString([], { month: 'short', day: 'numeric' })}${w.config.unit ? ' (' + esc(w.config.unit) + ')' : ''}</label><input name="v" type="number" inputmode="decimal" step="any" value="${v ?? ''}"></div>
      <button class="btn" type="submit">Save</button>
      ${entry(w.id, sel) != null ? `<button class="btn ghost" type="button" data-a="num-clear" data-wid="${w.id}">${w.config.source !== 'manual' ? 'Use Apple Health value' : 'Clear'}</button>` : ''}
    </form>`, (sh) => setTimeout(() => { const i = sh.querySelector('[name=v]'); i.focus(); i.select(); }, 300));
}

function sheetNote(w) {
  const e = entry(w.id, sel) || {};
  openSheet(`<h2>${esc(w.icon)} ${esc(w.title)}</h2><form data-f="note" data-wid="${w.id}"><div class="field"><textarea name="text" placeholder="How did it go?">${esc(e.text || '')}</textarea></div><button class="btn" type="submit">Save</button></form>`,
    (sh) => setTimeout(() => sh.querySelector('textarea').focus(), 300));
}

function sheetQuick() {
  const nums = S.widgets.filter((w) => w.type === 'number' && !w.hidden);
  const lists = S.widgets.filter((w) => w.type === 'todos');
  openSheet(`<h2>Add</h2><div class="menu">
    ${lists.length ? `<button data-a="quick-todo"><span class="e">✅</span><span><b>To-do</b><small>With an optional due date and alert</small></span></button>` : ''}
    ${nums.map((w) => `<button data-a="quick-num" data-wid="${w.id}"><span class="e">${esc(w.icon)}</span><span><b>Log ${esc(w.title.toLowerCase())}</b><small>${esc(w.config.unit || '')}</small></span></button>`).join('')}
    <button data-a="new-widget"><span class="e">✨</span><span><b>New widget</b><small>Track something new</small></span></button>
  </div>`);
}

function sheetPlaceSearch(w) {
  openSheet(`<h2>Add a place</h2><div class="add-row"><span class="ic">🔎</span><input id="pl-q" placeholder="City, neighborhood or ZIP" autocomplete="off" enterkeyhint="search"></div><div id="pl-res" style="margin-top:10px"></div>`, (sh) => {
    const q = sh.querySelector('#pl-q'); let t;
    setTimeout(() => q.focus(), 300);
    q.addEventListener('input', () => {
      clearTimeout(t); t = setTimeout(async () => {
        const v = q.value.trim(); const box = sh.querySelector('#pl-res');
        if (v.length < 2) { box.innerHTML = ''; return; }
        try {
          const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=8&language=en&format=json`);
          const j = await r.json(); const res = j.results || [];
          box.innerHTML = res.length ? `<div class="card" style="padding:4px 14px">${res.map((p) => `<button class="st-row" data-a="wx-place" data-wid="${w.id}" data-name="${esc(p.name)}" data-lat="${p.latitude}" data-lon="${p.longitude}"><span class="txt">${esc(p.name)}<small>${esc([p.admin1, p.country_code === 'US' ? '' : p.country].filter(Boolean).join(', '))}</small></span></button>`).join('')}</div>` : '<div class="empty">No places found.</div>';
        } catch (e) { box.innerHTML = '<div class="empty">Couldn’t search right now.</div>'; }
      }, 300);
    });
  });
}

function secWord(w) { return /shop|grocer|store/i.test(w.title || '') || w.icon === '🛒' ? 'store' : 'section'; }
function sheetStore(w, sid, parentId) {
  const stores = w.config.stores || [];
  const st = stores.find((x) => x.id === sid); const parent = stores.find((x) => x.id === (st ? st.parent : parentId));
  const word = parent ? 'section' : secWord(w);
  const n = st ? (w.config.items || []).filter((it) => it.store === st.id).length : 0;
  openSheet(`<h2>${st ? `Edit ${word}` : `Add a ${word}`}${parent ? ` <small style="color:var(--text-3);font-weight:500">in ${esc(parent.name)}</small>` : ''}</h2><form data-f="cl-store" data-wid="${w.id}" data-store="${st?.id || ''}" data-parent="${parent?.id || ''}">
    <div class="field"><label>${word === 'store' ? 'Store name' : 'Section name'}</label><input name="name" value="${esc(st?.name || '')}" placeholder="${word === 'store' ? 'e.g. Trader Joe’s, Target' : parent ? 'e.g. Dairy, Produce, Frozen' : 'e.g. Bathroom, Kitchen'}" required autocomplete="off"></div>
    <button class="btn" type="submit">${st ? 'Save' : 'Add'}</button>
    ${st ? `<button class="btn ghost" type="button" data-a="cl-store-move" data-wid="${w.id}" data-store="${st.id}" data-d="-1">Move up</button><button class="btn ghost" type="button" data-a="cl-store-move" data-wid="${w.id}" data-store="${st.id}" data-d="1">Move down</button>
      <button class="btn danger" type="button" data-a="cl-store-del" data-wid="${w.id}" data-store="${st.id}">Delete ${word}${n ? ` (keeps its ${n} item${n > 1 ? 's' : ''})` : ''}</button>` : ''}</form>`,
    (sh) => setTimeout(() => sh.querySelector('[name=name]').focus(), 300));
}
function sheetClItem(w, iid) {
  const it = w.config.items.find((x) => x.id === iid); if (!it) return;
  const stores = w.config.stores || []; const word = secWord(w);
  openSheet(`<h2>Edit item</h2><form data-f="cl-item" data-wid="${w.id}" data-item="${it.id}">
    <div class="field"><label>Item</label><input name="text" value="${esc(it.text)}" required autocomplete="off"></div>
    ${stores.length ? `<div class="field"><label>${word === 'store' ? 'Store' : 'Section'}</label><select name="store"><option value="">None</option>${stores.filter((st) => !st.parent).flatMap((st) => [st, ...stores.filter((x) => x.parent === st.id)]).map((st) => `<option value="${st.id}" ${it.store === st.id ? 'selected' : ''}>${st.parent ? '&nbsp;&nbsp;↳ ' : ''}${esc(st.name)}</option>`).join('')}</select></div>` : ''}
    <button class="btn" type="submit">Save</button>
    <button class="btn danger" type="button" data-a="cl-del" data-wid="${w.id}" data-item="${it.id}">Delete</button></form>`);
}
function sheetHabit(w, iid) {
  const it = w.config.items.find((x) => x.id === iid); if (!it) return;
  openSheet(`<h2>Edit habit</h2><form data-f="hb-item" data-wid="${w.id}" data-item="${it.id}">
    <div class="field"><label>Habit</label><input name="text" value="${esc(it.text)}" required autocomplete="off"></div>
    <button class="btn" type="submit">Save</button>
    <button class="btn ghost" type="button" data-a="hb-move" data-wid="${w.id}" data-item="${it.id}" data-d="-1">Move up</button>
    <button class="btn ghost" type="button" data-a="hb-move" data-wid="${w.id}" data-item="${it.id}" data-d="1">Move down</button>
    <button class="btn danger" type="button" data-a="hb-del" data-wid="${w.id}" data-item="${it.id}">Delete habit</button></form>`);
}

// ---------- routines ----------
const RT_SUGGEST = [['Water plants', 4, 'day'], ['Wash hair', 3, 'day'], ['Nails', 2, 'week'], ['Change sheets', 1, 'week'], ['Pay rent', 1, 'month']];
function rtAdd(k, r, n) {
  if (r.unit === 'month') { const d = parseKey(k); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n * r.every); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return dkey(d); }
  return addDays(k, n * r.every * (r.unit === 'week' ? 7 : 1));
}
const rtNone = (r) => r.unit === 'none';
const RT_COLORS = ['#c0573f', '#c99a2e', '#6e8c58', '#5f7fa3', '#9a5e86', '#3f8a86', '#b5763c', '#7c6f62'];
function rtColor(r, all) { if (r.color) return r.color; const i = Math.max(0, (all || []).findIndex((x) => x.id === r.id)); return RT_COLORS[i % RT_COLORS.length]; }
let rtMonth = null; // 'YYYY-MM' shown in the routines calendar
function rtCalendar(w) {
  const all = w.config.items || []; const t = todayKey();
  const ym = rtMonth || t.slice(0, 7); const [y, m] = ym.split('-').map(Number);
  const first = new Date(y, m - 1, 1); const days = new Date(y, m, 0).getDate(); const lead = (first.getDay() + 6) % 7;
  const done = {}, due = {};
  for (const r of all) {
    const col = rtColor(r, all);
    for (const h of new Set([...(r.history || []), ...(r.last ? [r.last] : [])])) (done[h] ||= []).push(col);
    const n = rtNext(r); if (n && n >= t && r.last !== t) (due[n] ||= []).push(col);
  }
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div class="rc-cell blank"></div>';
  for (let dd = 1; dd <= days; dd++) {
    const k = `${y}-${pad(m)}-${pad(dd)}`; const dn = done[k] || [], du = due[k] || [];
    cells += `<div class="rc-cell${k === t ? ' today' : ''}${k > t ? ' fut' : ''}"><span class="rc-n">${dd}</span><span class="rc-dots">${dn.slice(0, 4).map((c) => `<i style="background:${c}"></i>`).join('')}${du.slice(0, 3).map((c) => `<i class="due" style="border-color:${c}"></i>`).join('')}</span></div>`;
  }
  const name = first.toLocaleDateString([], { month: 'long', year: 'numeric' });
  return `<div class="rt-cal"><div class="rc-h"><button class="rc-nav" data-a="rt-month" data-d="-1" aria-label="Previous month">‹</button><b>${name}</b><button class="rc-nav" data-a="rt-month" data-d="1" aria-label="Next month">›</button></div>
    <div class="rc-grid">${'MTWTFSS'.split('').map((x) => `<div class="rc-dow">${x}</div>`).join('')}${cells}</div>
    <div class="rc-key"><span><i></i>Done</span><span><i class="due"></i>Next due</span></div></div>`;
}
function rtNext(r) {
  const t = todayKey();
  if (rtNone(r)) return r.remindOn || null;
  if (r.mode === 'flex') return r.last ? rtAdd(r.last, r, 1) : (r.start || t);
  // fixed: the first scheduled date after the last time it was done (or the start)
  const base = r.last || addDays(r.start || t, -1);
  let k = r.start || t, i = 0;
  while (k <= base && i < 2000) { i++; k = rtAdd(r.start, r, i); }
  return k;
}
function rtDiff(r) { const n = rtNext(r); return n ? Math.round((parseKey(n) - parseKey(todayKey())) / 86400000) : Infinity; }
function agoText(k) { const d = Math.round((parseKey(todayKey()) - parseKey(k)) / 86400000); return d === 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : d < 60 ? `${Math.round(d / 7)} weeks ago` : `${Math.round(d / 30)} months ago`; }
function rtRhythm(r) {
  if (rtNone(r)) return 'As needed';
  const u = r.unit === 'month' ? 'month' : r.unit === 'week' ? 'week' : 'day';
  return r.every === 1 ? (u === 'day' ? 'Daily' : u === 'week' ? 'Weekly' : 'Monthly') : `Every ${r.every} ${u}s`;
}
function rtOccId(wid, r) { return `r:${r.id}:${rtNext(r)}`; }
function rtHistHTML(w, r) {
  const hs = [...new Set(r.history || [])].sort().reverse(); const t = todayKey();
  const gaps = []; for (let i = 0; i < hs.length - 1; i++) gaps.push(Math.round((parseKey(hs[i]) - parseKey(hs[i + 1])) / 86400000));
  const avg = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : null;
  const summary = hs.length ? `${hs.length} time${hs.length === 1 ? '' : 's'}${avg != null ? ` · every ${avg < 10 ? fmtNum(avg, 1) : Math.round(avg)} days on average` : ''}` : 'Nothing logged yet';
  return `<div class="rt-hist" data-wid="${w.id}" data-item="${r.id}">
    <div class="rt-hist-h"><b>History</b><small>${summary}</small></div>
    <div class="rt-hist-add"><input type="date" name="histDate" max="${t}" value="" aria-label="Past date to add"><button type="button" class="chip" data-a="rt-hist-add" data-wid="${w.id}" data-item="${r.id}">+ Add a past date</button></div>
    ${hs.length ? `<div class="rt-hist-list">${hs.map((h, i) => `<div class="rt-hist-row"><span class="d">${parseKey(h).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: h.slice(0, 4) === t.slice(0, 4) ? undefined : 'numeric' })}</span><span class="g">${h === t ? 'today' : gaps[i] != null ? `${gaps[i]} day${gaps[i] === 1 ? '' : 's'} after the one before` : 'first logged'}</span><button type="button" class="x" data-a="rt-hist-del" data-wid="${w.id}" data-item="${r.id}" data-k="${h}" aria-label="Remove ${h}">${ICON.x}</button></div>`).join('')}</div>` : ''}
  </div>`;
}
function rtHistChanged(w, r) {
  r.history = [...new Set(r.history || [])].sort();
  r.last = r.history[r.history.length - 1] || null;
  save(); render();
  const box = document.querySelector('.sheet .rt-hist'); if (box) box.outerHTML = rtHistHTML(w, r);
  const li = document.querySelector('.sheet [name=last]'); if (li) li.value = r.last || '';
}
function sheetRoutine(w, rid) {
  const r = (w.config.items || []).find((x) => x.id === rid) || null; const isNew = !r;
  const v = r || { name: '', every: 1, unit: 'week', mode: 'flex', start: todayKey(), alert: true, time: '09:00', last: null };
  openSheet(`<h2>${isNew ? 'New routine' : 'Edit routine'}</h2><form data-f="rt" data-wid="${w.id}" data-item="${r?.id || ''}">
    <div class="field"><label>What is it?</label><input name="name" value="${esc(v.name)}" placeholder="e.g. Water plants" required autocomplete="off"></div>
    <div class="field"><label>Color</label><div class="rt-colors">${RT_COLORS.map((c) => `<label><input type="radio" name="color" value="${c}" ${(r ? rtColor(r, w.config.items) : RT_COLORS[(w.config.items || []).length % RT_COLORS.length]) === c ? 'checked' : ''}><span style="background:${c}"></span></label>`).join('')}</div></div>
    <div class="field"><label>How often</label><select name="unit" data-rt-unit>${[['day', 'Every few days'], ['week', 'Every few weeks'], ['month', 'Every few months'], ['none', 'No set schedule (as needed)']].map(([k, l]) => `<option value="${k}" ${(v.unit || 'week') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="rt-cad" ${rtNone(v) ? 'hidden' : ''}><div class="field"><label>Every how many?</label><input name="every" type="number" inputmode="numeric" min="1" value="${v.every || 1}"></div></div>
    <div class="field"><label>Last done</label><input name="last" type="date" value="${esc(v.last || '')}" max="${todayKey()}"><div class="hint" style="font-size:12px;margin-top:4px">It’s only overdue once the full time has passed since this date.</div></div>
    <div class="rt-none" ${rtNone(v) ? '' : 'hidden'}><div class="field"><label>Remind me next on (optional)</label><input name="remindOn" type="date" value="${esc(v.remindOn || '')}"></div></div>
    <div class="rt-cad" ${rtNone(v) ? 'hidden' : ''}>
    <div class="field"><label>When I do it late or early</label><select name="mode">
      <option value="flex" ${v.mode !== 'fixed' ? 'selected' : ''}>Count from when I did it (hair, nails)</option>
      <option value="fixed" ${v.mode === 'fixed' ? 'selected' : ''}>Keep the set schedule (rent on the 1st)</option></select></div>
    <div class="field"><label>Set schedule starts (only for a set schedule)</label><input name="start" type="date" value="${esc(v.start || todayKey())}"></div></div>
    <label class="toggle"><span>Remind me on the ${rtNone(v) ? 'reminder' : 'due'} day<br><small style="color:var(--text-3)">Through Reminders, next time your iPhone syncs</small></span><input type="checkbox" name="alert" ${v.alert !== false ? 'checked' : ''}></label>
    <div class="field"><label>Reminder time</label><input name="time" type="time" value="${esc(v.time || '09:00')}"></div>
    ${!isNew && r.last && rtNext(r) && !rtNone(r) ? `<div class="hint">Next due ${fmtDay(parseKey(rtNext(r)).toISOString())}.</div>` : ''}
    <button class="btn" type="submit">${isNew ? 'Add routine' : 'Save'}</button>
    ${!isNew ? rtHistHTML(w, r) : ''}
    ${!isNew ? `<button class="btn danger" type="button" data-a="rt-del" data-wid="${w.id}" data-item="${r.id}">Delete routine</button>` : ''}
  </form>`, (sh) => { if (isNew) setTimeout(() => sh.querySelector('[name=name]').focus(), 300); });
}
// Reminder times for the shortcut, written the way Shortcuts writes dates ("Dec 17, 2026 at 9:00 AM")
function shortcutWhen(day, hhmm) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day || ''))) return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ''));
  let h = m ? Number(m[1]) : 9, mi = m ? Number(m[2]) : 0;
  if (!(h >= 0 && h < 24 && mi >= 0 && mi < 60)) { h = 9; mi = 0; }
  const d = parseKey(day); if (isNaN(d)) return null;
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
  return `${mon} ${d.getDate()}, ${d.getFullYear()} at ${h % 12 || 12}:${String(mi).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
function routineReminders() {
  const out = [], current = new Set(); const t = todayKey(); const horizon = addDays(t, 7);
  for (const w of S.widgets.filter((x) => x.type === 'routines')) for (const r of w.config.items || []) {
    const due = rtNext(r); if (!due) continue; const id = `r:${r.id}:${due}`; current.add(id);
    if (r.alert === false || due > horizon || r.last === due) continue;
    if ((S.routineSent || []).includes(id)) continue;
    const when = shortcutWhen(due < t ? t : due, r.time); if (!when) continue;
    out.push({ id, title: r.name, due: when, alert: 1 });
  }
  const remove = (S.routineSent || []).filter((id) => !current.has(id) && !(S.routineCleared || []).includes(id));
  return { reminders: out, remove };
}
function markRoutineIds(sent, removed) {
  let ch = false;
  for (const id of sent || []) if (String(id).startsWith('r:') && !S.routineSent.includes(id)) { S.routineSent.push(id); ch = true; }
  for (const id of removed || []) if (String(id).startsWith('r:') && !S.routineCleared.includes(id)) { S.routineCleared.push(id); ch = true; }
  if (S.routineSent.length > 300) S.routineSent = S.routineSent.slice(-300);
  if (S.routineCleared.length > 300) S.routineCleared = S.routineCleared.slice(-300);
  return ch;
}

function sheetGuide() {
  const name = esc(S.settings.shortcut);
  openSheet(`<h2>Set up syncing</h2><div class="guide">
  <p class="hint" style="margin-top:0">Two shortcuts in Apple's Shortcuts app connect this app to Apple Health, Calendar and Reminders. You build them once. The full step-by-step version is in <b>SETUP.md</b>.</p>
  <div class="box"><b>1. "${name}"</b> (runs when you tap Sync)
  <ol><li>Receives your dated to-dos and adds them to a Reminders list called <code>Homegirl</code>.</li>
  <li>Saves the next week of verses for the morning rundown.</li>
  <li>Reads today's steps, sleep and active calories from Health, and this week's calendar events.</li>
  <li>Copies the result, then you switch back here and tap <b>Bring in</b>.</li></ol></div>
  <div class="box"><b>2. "Morning Rundown"</b> (an automation every morning)
  <ol><li>Reads today's verse, today's reminders in <code>Homegirl</code> and today's events.</li>
  <li>Shows them in one notification.</li></ol></div>
  <div class="box"><b>App address</b> for the shortcut:<br><code>${esc(appUrl())}</code></div>
  </div><button class="btn ghost" data-a="close-sheet">Done</button>`);
}

// ---------- sync with Shortcuts ----------
function b64utf8(str) { return btoa(unescape(encodeURIComponent(str))); }
// Shortcuts sometimes copies a list as one JSON object per line instead of a single object.
function parseJsonLoose(s) {
  try { return JSON.parse(s); } catch (e) {
    const parts = s.split(/\n(?=\s*\{)/).map((x) => x.trim()).filter(Boolean);
    if (parts.length < 1) throw e;
    const objs = parts.map((x) => JSON.parse(x));
    const merged = {}; const events = [];
    for (const o of objs) { if (o && (o.title != null || o.start != null) && o.steps == null) events.push(o); else Object.assign(merged, o); }
    if (events.length) merged.events = [...(merged.events || []), ...events];
    return merged;
  }
}
// Reads ISO dates and Shortcuts' default style, e.g. "Dec 17, 2026 at 3:30 PM"
function parseWhen(v) {
  if (v == null || v === '') return null;
  const t = String(v).trim();
  let d = new Date(t); if (!isNaN(d)) return d;
  const m = t.match(/([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})(?:,?\s*(?:at)?\s*(\d{1,2})(?::(\d{2}))?\s*([AaPp][Mm])?)?/);
  if (m) {
    const mi = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[1].slice(0, 3).toLowerCase());
    if (mi >= 0) {
      let h = m[4] != null ? +m[4] : 0; const min = m[5] != null ? +m[5] : 0;
      if (m[6]) { const pm = /p/i.test(m[6]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; }
      return new Date(+m[3], mi, +m[2], h, min);
    }
  }
  d = new Date(t.replace(/\s+at\s+/i, ' ')); return isNaN(d) ? null : d;
}
function decodePayload(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (s.startsWith('{') || s.startsWith('[')) { const j = parseJsonLoose(s); return Array.isArray(j) ? { events: j } : j; }
  try { s = decodeURIComponent(s); } catch (e) {}
  if (s.trim().startsWith('{')) return JSON.parse(s);
  s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s); const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
function buildSyncInput() {
  const reminders = S.todos.filter((t) => !t.done && t.due && !t.sent && shortcutWhen(t.due, t.time)).map((t) => ({
    id: t.id, title: clientOf(t) ? `${clientOf(t).name}: ${t.text}` : t.text, due: shortcutWhen(t.due, t.time), alert: t.time ? 1 : 0,
  }));
  const remove = S.todos.filter((t) => t.done && t.sent && !t.cleared).map((t) => t.id);
  S.routineSent ??= []; S.routineCleared ??= [];
  const rt = routineReminders(); reminders.push(...rt.reminders); remove.push(...rt.remove);
  const verses = {};
  for (let i = 0; i < 8; i++) { const k = addDays(todayKey(), i); const v = verseFor(k); verses[k] = `${v.text} — ${v.ref}`; }
  return { reminders, remove, verses, app: appUrl() };
}
function runSync(auto = false) {
  if (cloudOn()) {
    cloudSync('before-shortcut').finally(() => {
      S.sync.pending = null; saveNow();
      if (!auto) toast('Running your shortcut…');
      setTimeout(() => { location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(S.settings.shortcut)}`; }, 300);
    });
    return;
  }
  const input = buildSyncInput();
  S.sync.pending = { at: new Date().toISOString(), sent: input.reminders.map((r) => r.id), removed: input.remove };
  saveNow();
  const url = `shortcuts://run-shortcut?name=${encodeURIComponent(S.settings.shortcut)}&input=text&text=${encodeURIComponent(JSON.stringify(input))}`;
  if (!auto) toast('Opening Shortcuts…');
  render();
  setTimeout(() => { location.href = url; }, auto ? 50 : 350);
}
// A list of daily values from Shortcuts, oldest first: [12000, "13,002 count", …] or one string with a value per line
function numList(v) {
  if (v == null || v === '') return [];
  const parts = Array.isArray(v) ? v : String(v).split(/\n|;/);
  const out = [];
  for (const p of parts) {
    if (typeof p === 'number') { out.push(p); continue; }
    const m = String(p).match(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g) || [];
    for (const x of m) out.push(Number(x.replace(/,/g, '')));
  }
  return out.filter((x) => Number.isFinite(x));
}
// Daily totals for the last several days (newest last). Fills in days a sync missed and corrects partial ones.
// Hourly steps per device (oldest first, newest = this hour). For each hour keep the higher of Watch and iPhone,
// like the Health app does when both count the same walk, then add up each day.
function applyHours(h) {
  const wv = numList(h.stepsWatchHours), pv = numList(h.stepsPhoneHours);
  const n = Math.max(wv.length, pv.length); if (!n) return false;
  const now = new Date(); now.setMinutes(0, 0, 0);
  const days = {};
  for (let i = 0; i < n; i++) {
    const a = wv[wv.length - 1 - i] || 0, b = pv[pv.length - 1 - i] || 0;
    const d = new Date(now); d.setHours(d.getHours() - i);
    const k = dkey(d); days[k] = (days[k] || 0) + Math.max(a, b);
  }
  const ks = Object.keys(days).sort(); if (ks.length > 1) ks.shift(); // the oldest day is only partly covered
  for (const k of ks) S.health[k] = { ...(S.health[k] || {}), steps: Math.round(days[k]) };
  return true;
}
function applyDays(h) {
  const t = todayKey(); const hourly = applyHours(h);
  for (const [key, field] of [['stepsDays', 'steps'], ['exerciseDays', 'exercise']]) {
    if (hourly && field === 'steps') continue;
    const vals = numList(h[key]); if (!vals.length) continue;
    vals.slice(-14).reverse().forEach((v, i) => {
      const k = addDays(t, -i); const rec = { ...(S.health[k] || {}) };
      rec[field] = Math.round(field === 'exercise' && v > 1440 ? v / 60 : v); S.health[k] = rec;
    });
  }
}
function applySync(data, fromCloud = false) {
  if (!data || typeof data !== 'object') throw new Error('bad');
  const k = todayKey();
  const h = (data.health && typeof data.health === 'object') ? data.health : data; // nested or flat both work
  const rec = { ...(S.health[k] || {}) };
  const steps = num(h.steps); if (steps != null) rec.steps = Math.round(steps);
  let sleep = num(h.sleep); if (sleep != null) { if (sleep > 1440) sleep /= 3600; else if (sleep > 24) sleep /= 60; rec.sleep = Math.round(sleep * 10) / 10; }
  const wt = num(h.weight); if (wt != null) rec.weight = Math.round(wt * 10) / 10;
  const en = num(h.energy); if (en != null) rec.energy = Math.round(en);
  const ex = num(h.exercise); if (ex != null) rec.exercise = Math.round(ex > 1440 ? ex / 60 : ex);
  let wos = data.workouts;
  if (typeof wos === 'string') { try { const j = parseJsonLoose(wos.trim()); wos = Array.isArray(j) ? j : (j.events || [j]); } catch (e) { wos = []; } }
  if (wos && !Array.isArray(wos)) wos = [wos];
  if (Array.isArray(wos)) {
    const keep = new Map((S.workouts || []).map((w) => [w.id, w]));
    for (const w of wos) {
      const start = w.start ?? w.Start ?? w.date; const d = parseWhen(start); if (!d) continue;
      const type = String(w.type ?? w.Type ?? 'Workout').trim() || 'Workout';
      const endD = parseWhen(w.end ?? w.End) || new Date(NaN);
      const span = !isNaN(endD) && endD > d ? (endD - d) / 1000 : null;
      const secs = durSecs(w.sec, 's') ?? durSecs(w.min ?? w.duration, 'm') ?? span;
      const meters = num(w.m) ?? (num(w.km) != null ? num(w.km) * 1000 : num(w.mi) != null ? num(w.mi) * 1609.34 : null);
      const z = (n) => String(n).padStart(2, '0');
      const local = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:00`;
      const id = `${local}|${type}`;
      const nice = { 'Traditional Strength Training': 'Strength training', 'Functional Strength Training': 'Functional strength', 'High Intensity Interval Training': 'HIIT', 'Mixed Cardio': 'Cardio', 'Core Training': 'Core' }[type];
      keep.set(id, { id, name: w.name || nice || type, type, date: local, dist: meters || 0, time: secs || 0, kcal: num(w.kcal) });
    }
    const cutoff = addDays(todayKey(), -63);
    S.workouts = [...keep.values()].filter((w) => w.manual || w.date.slice(0, 10) >= cutoff);
  }
  S.health[k] = rec; applyDays(h);
  let evs = data.events;
  if (typeof evs === 'string') { try { const j = parseJsonLoose(evs.trim()); evs = Array.isArray(j) ? j : (j.events || (j.title ? [j] : [])); } catch (e) { evs = []; } }
  if (evs && !Array.isArray(evs)) evs = [evs];
  if (Array.isArray(evs)) {
    S.events = evs.map((e) => ({
      title: String(e.title ?? e.Title ?? 'Event'), start: parseWhen(e.start ?? e.Start)?.toISOString(), end: parseWhen(e.end ?? e.End)?.toISOString(),
      allDay: e.allDay === true || e.allDay === 1 || /^(1|true|yes)$/i.test(String(e.allDay ?? '')), cal: e.cal ?? e.calendar ?? '', loc: String(e.loc ?? e.location ?? '').split('\n')[0].trim(),
    })).filter((e) => e.start && !isNaN(new Date(e.start)));
  }
  const p = S.sync.pending;
  if (p) {
    S.todos.forEach((t) => { if (p.sent?.includes(t.id)) t.sent = true; if (p.removed?.includes(t.id)) t.cleared = true; });
    S.routineSent ??= []; S.routineCleared ??= []; markRoutineIds(p.sent, p.removed);
  }
  S.sync.pending = null; S.sync.at = new Date().toISOString();
  save(); render();
  const got = [rec.steps != null ? `${fmtNum(rec.steps)} steps` : '', rec.exercise != null ? `${rec.exercise} ex min` : '', Array.isArray(evs) ? `${S.events.length} events` : ''].filter(Boolean);
  toast(got.length ? `${fromCloud ? 'iPhone data ✓' : 'Synced ✓'} ${got.join(' · ')}` : 'Synced, but no data came through');
  if (!fromCloud) cloudSoon(300);
}
function checkHashSync() {
  const m = location.hash.match(/sync=([^&]+)/);
  if (!m) return false;
  try { applySync(decodePayload(m[1])); } catch (e) { toast('Could not read the synced data'); }
  history.replaceState(null, '', location.pathname);
  return true;
}
async function pasteSync() {
  try {
    const txt = await navigator.clipboard.readText();
    applySync(decodePayload(txt));
  } catch (e) {
    openSheet(`<h2>Paste synced data</h2><form data-f="paste"><div class="field"><textarea name="t" placeholder="Long-press and paste here"></textarea></div><button class="btn" type="submit">Bring in</button></form>
      <div class="hint">If this keeps happening, make sure the shortcut ends with <b>Copy to Clipboard</b>.</div>`);
  }
}

// ---------- stocks ----------
async function refreshStocks(force = false) {
  const key = S.settings.finnhubKey; if (!key || stockBusy) return;
  const syms = [...new Set(S.widgets.filter((w) => w.type === 'stocks' && !w.hidden).flatMap((w) => w.config.symbols))];
  const stale = syms.filter((s) => force || !S.quotes[s]?.at || Date.now() - new Date(S.quotes[s].at) > 10 * 60 * 1000);
  if (!stale.length) return;
  stockBusy = true; if (tab === 'today') render();
  await Promise.all(stale.map(async (s) => {
    try {
      const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(s)}&token=${encodeURIComponent(key)}`);
      if (r.status === 401 || r.status === 403) throw new Error('Check key');
      if (r.status === 429) throw new Error('Rate limited');
      const j = await r.json();
      if (!j || (j.c === 0 && j.pc === 0)) throw new Error('Not found');
      const q = S.quotes[s] || { hist: {} };
      Object.assign(q, { c: j.c, d: j.d, dp: j.dp, pc: j.pc, at: new Date().toISOString(), err: null });
      q.hist ??= {}; q.hist[dkey(new Date((j.t || Date.now() / 1000) * 1000))] = j.c;
      const ks = Object.keys(q.hist).sort(); while (ks.length > 30) delete q.hist[ks.shift()];
      S.quotes[s] = q;
    } catch (e) { S.quotes[s] = { ...(S.quotes[s] || {}), err: e.message === 'Failed to fetch' ? 'Offline' : e.message }; }
  }));
  stockBusy = false; save(); if (tab === 'today') render();
}

// ---------- MTA subway (GTFS-realtime, protobuf) ----------
function pbFields(b, start, end) {
  const out = []; let p = start;
  const varint = () => { let r = 0, m = 1, x; do { x = b[p++]; r += (x & 0x7f) * m; m *= 128; } while (x & 0x80 && p < end); return r; };
  while (p < end) {
    const key = varint(); const f = Math.floor(key / 8), wt = key % 8;
    if (wt === 0) out.push([f, varint()]);
    else if (wt === 2) { const len = varint(); out.push([f, { s: p, e: p + len }]); p += len; }
    else if (wt === 1) p += 8; else if (wt === 5) p += 4; else break;
  }
  return out;
}
const td = new TextDecoder();
function parseArrivals(b, stop) {
  const res = []; const str = (v) => td.decode(b.subarray(v.s, v.e));
  for (const [f, ent] of pbFields(b, 0, b.length)) {
    if (f !== 2 || typeof ent !== 'object') continue;              // FeedMessage.entity
    for (const [ef, tu] of pbFields(b, ent.s, ent.e)) {
      if (ef !== 3 || typeof tu !== 'object') continue;            // FeedEntity.trip_update
      let route = ''; const stus = [];
      for (const [tf, tv] of pbFields(b, tu.s, tu.e)) {
        if (tf === 1 && typeof tv === 'object') for (const [xf, xv] of pbFields(b, tv.s, tv.e)) { if (xf === 5 && typeof xv === 'object') route = str(xv); } // trip.route_id
        else if (tf === 2 && typeof tv === 'object') stus.push(tv);  // stop_time_update
      }
      for (const su of stus) {
        let sid = '', t = 0, dep = 0;
        for (const [sf, sv] of pbFields(b, su.s, su.e)) {
          if (sf === 4 && typeof sv === 'object') sid = str(sv);
          else if ((sf === 2 || sf === 3) && typeof sv === 'object') for (const [af, av] of pbFields(b, sv.s, sv.e)) { if (af === 2 && typeof av === 'number') { if (sf === 2) t = av; else dep = av; } }
        }
        if (sid.startsWith(stop) && (t || dep)) res.push({ route, dir: sid.slice(-1), t: t || dep });
      }
    }
  }
  return res;
}
const mtaBusy = {};
async function refreshMTA(force = false) {
  for (const w of S.widgets.filter((x) => x.type === 'mta' && !x.hidden && x.config.stop)) {
    const m = S.mta[w.id];
    if (mtaBusy[w.id] || (!force && m?.at && Date.now() - new Date(m.at) < 25000)) continue;
    mtaBusy[w.id] = true;
    try {
      const feeds = w.config.routes ? feedsFor(w.config.routes) : [w.config.feed];
      const arr = [];
      for (const f of feeds) arr.push(...parseArrivals(await feedBytes(f), w.config.stop));
      S.mta[w.id] = { at: new Date().toISOString(), arr, err: null };
    } catch (e) { S.mta[w.id] = { ...(m || {}), err: e.message === 'Failed to fetch' || e.message === 'Load failed' ? 'Offline' : e.message }; }
    mtaBusy[w.id] = false;
  }
  if (tab === 'today' && quiet()) render();
}

// ---------- weather (Open-Meteo, no key) ----------
function wxDays(d) {
  const dl = d.daily; const t = todayKey();
  const idx = dl.time.map((k, i) => [k, i]).filter(([k]) => k >= t);
  if (!idx.length) return '';
  const lo = Math.min(...idx.map(([, i]) => dl.temperature_2m_min[i])), hi = Math.max(...idx.map(([, i]) => dl.temperature_2m_max[i])); const span = (hi - lo) || 1;
  return `<div class="wx-days-h">Next ${idx.length} days</div><div class="wx-days">${idx.map(([k, i]) => {
    const [ic, label] = wxInfo(dl.weather_code[i], true); const mn = dl.temperature_2m_min[i], mx = dl.temperature_2m_max[i]; const rain = dl.precipitation_probability_max[i] ?? 0;
    const name = k === t ? 'Today' : k === addDays(t, 1) ? 'Tomorrow' : `${parseKey(k).toLocaleDateString([], { weekday: 'short' })} ${parseKey(k).getDate()}`;
    return `<button class="wx-day ${k === sel ? 'on' : ''}" data-a="day" data-k="${k}" aria-label="${esc(name)}: ${esc(label)}, high ${Math.round(mx)}, low ${Math.round(mn)}">
      <span class="n">${esc(name)}</span><span class="i">${ic}</span><span class="r">${rain >= 20 ? `💧${rain}%` : ''}</span>
      <span class="lo">${Math.round(mn)}°</span><span class="rng"><i style="left:${((mn - lo) / span) * 100}%;right:${100 - ((mx - lo) / span) * 100}%"></i></span><span class="hi">${Math.round(mx)}°</span></button>`;
  }).join('')}</div>`;
}
function wxBody(w, d, u) { return wxNow(w, d, u) + wxDays(d); }
function wxHourCells(d, idxs) {
  const H = d.hourly;
  return `<div class="wx-hrs">${idxs.map((k) => {
    const h = new Date(H.time[k]); const day = H.is_day ? H.is_day[k] : (h.getHours() >= 7 && h.getHours() < 17);
    const fl = H.apparent_temperature?.[k]; const rain = H.precipitation_probability?.[k] ?? 0;
    return `<div><small>${h.toLocaleTimeString([], { hour: 'numeric' }).replace(' ', '').toLowerCase()}</small><span>${wxInfo(H.weather_code[k], day)[0]}</span><b>${Math.round(H.temperature_2m[k])}°</b>${fl != null ? `<i>feels ${Math.round(fl)}°</i>` : ''}<em>${rain >= 20 ? `💧${rain}%` : '&nbsp;'}</em></div>`;
  }).join('')}</div>`;
}
function wxNow(w, d, u) {
    const cur = d.current; const di = Math.max(0, d.daily.time.indexOf(sel)); const dl = d.daily;
    const tm = (iso) => iso ? new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '–';
    const wind = u === 'C' ? 'km/h' : 'mph';
    if (sel !== todayKey()) {
      if (dl.time.indexOf(sel) < 0) return '<div class="empty">No forecast for this day.</div>';
      const [ic, label] = wxInfo(dl.weather_code[di], true);
      const idxs = d.hourly.time.map((t, k) => [t, k]).filter(([t]) => t.slice(0, 10) === sel && +t.slice(11, 13) >= 6).map(([, k]) => k);
      const hum = d.hourly.relative_humidity_2m ? idxs.map((k) => d.hourly.relative_humidity_2m[k]).filter((x) => x != null) : [];
      const name = parseKey(sel).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
      return `<div class="wx-dayname">${esc(name)}</div><div class="wx"><div class="wx-main"><div class="wx-t">${Math.round(dl.temperature_2m_max[di])}°<small>/ ${Math.round(dl.temperature_2m_min[di])}°</small></div><div class="wx-c">${label}</div>
        <div class="wx-f">Feels like <b>${Math.round(dl.apparent_temperature_max[di])}°</b> / ${Math.round(dl.apparent_temperature_min[di])}°</div></div><div class="wx-ic">${ic}</div></div>
        <div class="wx-stats"><span>💧 ${dl.precipitation_probability_max[di] ?? 0}% rain</span>${dl.wind_speed_10m_max ? `<span>💨 up to ${Math.round(dl.wind_speed_10m_max[di])} ${wind}</span>` : ''}${hum.length ? `<span>Humidity ${Math.round(hum.reduce((a, b) => a + b, 0) / hum.length)}%</span>` : ''}${dl.uv_index_max ? `<span>UV ${Math.round(dl.uv_index_max[di])}</span>` : ''}${dl.sunrise ? `<span>🌅 ${tm(dl.sunrise[di])}</span><span>🌇 ${tm(dl.sunset[di])}</span>` : ''}</div>
        ${idxs.length ? `<div class="wx-sub">Hour by hour</div>${wxHourCells(d, idxs)}` : ''}`;
    }
    const [ic, label] = wxInfo(cur.weather_code, cur.is_day);
    const nowH = d.hourly.time.findIndex((t) => t >= cur.time.slice(0, 13));
    const idxs = []; for (let k = nowH + 1; k < Math.min(d.hourly.time.length, nowH + 13); k++) idxs.push(k);
    return `<div class="wx"><div class="wx-main"><div class="wx-t">${Math.round(cur.temperature_2m)}°<small>${u}</small></div><div class="wx-c">${label}</div>
        <div class="wx-f">Feels like <b>${Math.round(cur.apparent_temperature)}°</b></div></div><div class="wx-ic">${ic}</div></div>
      <div class="wx-stats"><span>H ${Math.round(dl.temperature_2m_max[di])}° · L ${Math.round(dl.temperature_2m_min[di])}°</span><span>💧 ${dl.precipitation_probability_max[di] ?? 0}%</span><span>💨 ${Math.round(cur.wind_speed_10m)} ${wind}</span><span>Humidity ${Math.round(cur.relative_humidity_2m)}%</span>${dl.uv_index_max ? `<span>UV ${Math.round(dl.uv_index_max[di])}</span>` : ''}${dl.sunrise ? `<span>🌅 ${tm(dl.sunrise[di])}</span><span>🌇 ${tm(dl.sunset[di])}</span>` : ''}</div>
      ${idxs.length ? `<div class="wx-sub">Next 12 hours</div>${wxHourCells(d, idxs)}` : ''}`;
}
function wxPlaces(w) { return w.config.places || []; }
function wxKey(w) {
  const sel = S.wxSel?.[w.id]; const ps = wxPlaces(w);
  if (sel === 'here' && w.config.follow) return 'here';
  if (sel && ps.some((p) => p.id === sel)) return sel;
  return w.config.follow ? 'here' : (ps[0]?.id || 'here');
}
function wxChips(w, k) {
  const ps = wxPlaces(w);
  const here = w.config.follow ? [{ id: 'here', name: `📍 ${S.here?.name || 'Here'}` }] : [];
  const all = [...here, ...ps];
  if (all.length < 2 && !w.config.follow) return '';
  return `<div class="wx-chips">${all.map((p) => `<button class="${p.id === k ? 'on' : ''}" data-a="wx-sel" data-wid="${w.id}" data-k="${esc(p.id)}">${esc(p.name)}</button>`).join('')}<button class="add" data-a="wx-add" data-wid="${w.id}" aria-label="Add a place">${ICON.plus}</button></div>`;
}
async function reverseName(lat, lon) {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    const j = await r.json();
    const nyc = /New York/.test(j.city || '') && j.locality;
    return (nyc ? j.locality : j.city || j.locality || j.principalSubdivision) || 'Here';
  } catch (e) { return 'Here'; }
}
async function wxCoords(w, k) {
  if (k !== 'here') { const p = wxPlaces(w).find((x) => x.id === k); return p ? { lat: p.lat, lon: p.lon, name: p.name } : null; }
  const pos = await getPosition(10);
  const moved = !S.here?.lat || distMi(S.here.lat, S.here.lon, pos.lat, pos.lon) > 1;
  const name = !moved && S.here?.name ? S.here.name : await reverseName(pos.lat, pos.lon);
  S.here = { lat: pos.lat, lon: pos.lon, name, at: new Date().toISOString() };
  return { ...pos, name };
}
function wxInfo(code, day = true) {
  const c = Number(code);
  if (c === 0) return [day ? '☀️' : '🌙', day ? 'Sunny' : 'Clear'];
  if (c === 1) return [day ? '🌤️' : '🌙', 'Mostly clear'];
  if (c === 2) return [day ? '⛅️' : '☁️', 'Partly cloudy'];
  if (c === 3) return ['☁️', 'Cloudy'];
  if (c === 45 || c === 48) return ['🌫️', 'Foggy'];
  if (c >= 51 && c <= 57) return ['🌦️', 'Drizzle'];
  if (c >= 61 && c <= 67) return ['🌧️', c >= 66 ? 'Freezing rain' : c >= 65 ? 'Heavy rain' : 'Rain'];
  if (c >= 71 && c <= 77) return ['🌨️', c >= 75 ? 'Heavy snow' : 'Snow'];
  if (c >= 80 && c <= 82) return ['🌦️', 'Showers'];
  if (c === 85 || c === 86) return ['🌨️', 'Snow showers'];
  if (c >= 95) return ['⛈️', 'Thunderstorms'];
  return ['🌡️', ''];
}
const wxBusy = {};
async function refreshWeather(force = false) {
  for (const w of S.widgets.filter((x) => x.type === 'weather' && !x.hidden)) {
    let k = wxKey(w); const c = w.config;
    const st = S.weather[k];
    if (wxBusy[w.id] || (!force && st?.at && !st.err && Date.now() - new Date(st.at) < 15 * 60000 && st.unit === c.unit && st.data?.daily?.sunrise)) continue;
    wxBusy[w.id] = true;
    let note = null;
    try {
      let at;
      try { at = await wxCoords(w, k); }
      catch (e) {
        // location unavailable: fall back to the first saved place
        const p = wxPlaces(w)[0]; if (!p) throw e;
        note = `${e.message} — showing ${p.name}`; k = p.id; at = p;
      }
      const f = c.unit === 'C' ? '' : '&temperature_unit=fahrenheit&wind_speed_unit=mph';
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${at.lat}&longitude=${at.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,relative_humidity_2m,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_speed_10m_max&timezone=auto&forecast_days=7${f}`);
      if (!r.ok) throw new Error('Weather unavailable');
      const data = await r.json();
      S.weather[k] = { at: new Date().toISOString(), data, err: null, unit: c.unit };
      if (k !== wxKey(w)) S.weather[wxKey(w)] = { at: new Date().toISOString(), data, err: null, note, unit: c.unit };
    } catch (e) { const kk = wxKey(w); S.weather[kk] = { ...(S.weather[kk] || {}), err: e.message === 'Failed to fetch' || e.message === 'Load failed' ? 'Offline' : e.message }; }
    wxBusy[w.id] = false;
  }
  save(); if (tab === 'today' && quiet()) render();
}

// ---------- MTA arrivals view + nearby stations ----------
function dirOrder(nLabel, sLabel) {
  // Manhattan-bound first; otherwise northbound first
  const n = ['N', nLabel || 'Uptown'], sd = ['S', sLabel || 'Downtown'];
  return /manhattan/i.test(sLabel || '') && !/manhattan/i.test(nLabel || '') ? [sd, n] : [n, sd];
}
function arrivalsHTML(arr, nLabel, sLabel, count = 3, err) {
  const now = Date.now() / 1000;
  return dirOrder(nLabel, sLabel).map(([d, label]) => {
    const list = (arr || []).filter((a) => a.dir === d && a.t >= now - 20).sort((a, b) => a.t - b.t).slice(0, count);
    return `<div class="dir"><div class="dir-h">To ${esc(label)}</div><div class="arr">${list.length ? list.map((a, i) => {
      const mins = Math.max(0, Math.floor((a.t - now) / 60));
      return `<span class="${i === 0 ? 'first' : ''}">${bullet(a.route)}${mins < 1 ? 'Now' : `${mins}<small>min</small>`}</span>`;
    }).join('') : `<span style="font-weight:500;color:var(--text-2);padding:0 12px">${err ? esc(err) : 'No trains scheduled'}</span>`}</div></div>`;
  }).join('');
}
const ROUTE_FEED = { A: 'nyct/gtfs-ace', C: 'nyct/gtfs-ace', E: 'nyct/gtfs-ace', H: 'nyct/gtfs-ace', FS: 'nyct/gtfs-ace', B: 'nyct/gtfs-bdfm', D: 'nyct/gtfs-bdfm', F: 'nyct/gtfs-bdfm', M: 'nyct/gtfs-bdfm', G: 'nyct/gtfs-g', J: 'nyct/gtfs-jz', Z: 'nyct/gtfs-jz', N: 'nyct/gtfs-nqrw', Q: 'nyct/gtfs-nqrw', R: 'nyct/gtfs-nqrw', W: 'nyct/gtfs-nqrw', L: 'nyct/gtfs-l', SIR: 'nyct/gtfs-si' };
function feedsFor(routes) {
  const out = new Set();
  String(routes || '').split(/\s+/).filter(Boolean).forEach((r) => { if (ROUTE_FEED[r]) out.add(ROUTE_FEED[r]); else if (r === 'S') { out.add('nyct/gtfs'); out.add('nyct/gtfs-ace'); } else out.add('nyct/gtfs'); });
  return [...out];
}
async function loadStations() {
  if (S.stations?.list?.length && Date.now() - new Date(S.stations.at) < 30 * 86400000) return S.stations.list;
  const r = await fetch('https://data.ny.gov/resource/39hk-dx4f.json?$limit=1000&$select=gtfs_stop_id,stop_name,daytime_routes,gtfs_latitude,gtfs_longitude,north_direction_label,south_direction_label');
  if (!r.ok) throw new Error('Station list unavailable');
  const j = await r.json();
  const list = j.map((x) => [x.gtfs_stop_id, x.stop_name, x.daytime_routes || '', +x.gtfs_latitude, +x.gtfs_longitude, x.north_direction_label || 'Uptown', x.south_direction_label || 'Downtown']).filter((x) => x[0] && !isNaN(x[3]));
  S.stations = { at: new Date().toISOString(), list }; save();
  return list;
}
const feedCache = {};
async function feedBytes(feed) {
  const c = feedCache[feed];
  if (c && Date.now() - c.at < 25000) return c.bytes;
  const r = await fetch('https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/' + encodeURIComponent(feed));
  if (!r.ok) throw new Error('MTA feed error');
  const bytes = new Uint8Array(await r.arrayBuffer()); feedCache[feed] = { at: Date.now(), bytes }; return bytes;
}
async function stationArrivals(st) {
  const arr = [];
  for (const f of feedsFor(st[2])) arr.push(...parseArrivals(await feedBytes(f), st[0]));
  return arr;
}
function getPosition(maxAgeMin = 10) {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Location isn’t available'));
    navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lon: p.coords.longitude }), () => rej(new Error('Location is off for Homegirl')), { timeout: 12000, maximumAge: maxAgeMin * 60000 });
  });
}
function distMi(a, b, c, d) {
  const R = 3958.8, t = Math.PI / 180; const x = Math.sin((c - a) * t / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin((d - b) * t / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
let nearbyOpen = false, nearbyTimer = null, nearbyShown = [];
async function sheetNearby() {
  openSheet(`<h2>Trains</h2>
    <div class="add-row" style="margin-bottom:6px"><span class="ic">🔎</span><input id="st-q" placeholder="Search any station, e.g. Bedford Av" autocomplete="off" enterkeyhint="search"></div>
    <div id="st-results"></div>
    <h3 id="near-h">Nearby</h3><div id="near-list"><div class="empty">Finding stations near you…</div></div>`, (sh) => {
    const q = sh.querySelector('#st-q');
    q.addEventListener('input', async () => {
      const v = q.value.trim().toLowerCase(); const box = sh.querySelector('#st-results');
      if (v.length < 2) { box.innerHTML = ''; return; }
      let list; try { list = await loadStations(); } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
      const hits = list.filter((x) => x[1].toLowerCase().includes(v) || x[2].toLowerCase().split(' ').includes(v)).slice(0, 8);
      box.innerHTML = hits.length ? `<div class="card" style="padding:4px 14px">${hits.map((x) => `<button class="st-row" data-a="st-pick" data-id="${esc(x[0])}"><span class="st-b">${x[2].split(' ').map(bullet).join('')}</span><span class="txt">${esc(x[1])}</span></button>`).join('')}</div>` : '<div class="empty">No stations match.</div>';
    });
  });
  nearbyOpen = true; nearbyShown = [];
  const listEl = () => document.querySelector('#near-list');
  try {
    const [stations, pos] = await Promise.all([loadStations(), getPosition(5)]);
    S.here = { ...(S.here || {}), lat: pos.lat, lon: pos.lon, at: new Date().toISOString() };
    nearbyShown = stations.map((x) => ({ st: x, d: distMi(pos.lat, pos.lon, x[3], x[4]) })).sort((a, b) => a.d - b.d).slice(0, 4);
    await drawNearby();
  } catch (e) {
    if (listEl()) listEl().innerHTML = `<div class="empty">${esc(e.message)}. You can still search for a station above.${/Location/.test(e.message) ? '<br><small>To allow it: iPhone Settings → Privacy &amp; Security → Location Services → Safari Websites → While Using.</small>' : ''}</div>`;
  }
}
async function drawNearby() {
  if (!nearbyOpen) return;
  const blocks = await Promise.all(nearbyShown.map(async ({ st, d }) => {
    let arr = [], err = null; try { arr = await stationArrivals(st); } catch (e) { err = 'Offline'; }
    const pinned = S.widgets.some((w) => w.type === 'mta' && w.config.stop === st[0]);
    return `<div class="card st-card"><div class="st-h"><span class="st-b">${st[2].split(' ').map(bullet).join('')}</span><span class="txt"><b>${esc(st[1])}</b>${d != null ? `<small>${d < 0.1 ? 'Right here' : `${fmtNum(d, 1)} mi · ~${Math.max(1, Math.round(d * 20))} min walk`}</small>` : ''}</span>
      ${pinned ? '<span class="tag grey">On Today</span>' : `<button class="btn-sm" data-a="st-pin" data-id="${esc(st[0])}">Pin</button>`}</div>${arrivalsHTML(arr, st[5], st[6], 3, err)}</div>`;
  }));
  const el = document.querySelector('#near-list'); if (!el) return;
  el.innerHTML = blocks.join('') || '<div class="empty">No stations found nearby.</div>';
  clearTimeout(nearbyTimer); nearbyTimer = setTimeout(drawNearby, 30000);
}
async function pickStation(id) {
  const list = await loadStations(); const st = list.find((x) => x[0] === id); if (!st) return;
  const here = S.here?.lat != null ? distMi(S.here.lat, S.here.lon, st[3], st[4]) : null;
  nearbyShown = [{ st, d: here }, ...nearbyShown.filter((x) => x.st[0] !== id)].slice(0, 5);
  const q = document.querySelector('#st-q'); if (q) q.value = ''; const r = document.querySelector('#st-results'); if (r) r.innerHTML = '';
  const h = document.querySelector('#near-h'); if (h) h.textContent = 'Stations';
  const el = document.querySelector('#near-list'); if (el) el.innerHTML = '<div class="empty">Loading…</div>';
  document.querySelector('.sheet')?.scrollTo({ top: 0, behavior: 'smooth' });
  await drawNearby();
}
async function pinStation(id) {
  const list = await loadStations(); const st = list.find((x) => x[0] === id); if (!st) return;
  const [feed] = feedsFor(st[2]);
  const w = W('mta', `Trains · ${st[1]}`, '🚇', { stop: st[0], feed, station: `${st[1]} (${st[2]})`, dirN: st[5], dirS: st[6], count: 3, routes: st[2] });
  const i = S.widgets.map((x) => x.type).lastIndexOf('mta'); S.widgets.splice(i + 1, 0, w);
  save(); toast(`${st[1]} added to Today`); refreshMTA(true); drawNearby();
}

// ---------- packages (Ship24) ----------
let pkgBusy = false;
async function trackPackage(p) {
  const key = S.settings.ship24Key; if (!key) { p.err = 'Add a Ship24 key in Settings'; return; }
  try {
    const r = await fetch('https://api.ship24.com/public/v1/trackers/track', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ trackingNumber: p.number }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error('Check your Ship24 key');
    if (r.status === 429 || r.status === 402) throw new Error('Ship24 free limit reached');
    if (!r.ok) throw new Error(j?.errors?.[0]?.message || 'Ship24 error ' + r.status);
    const tr = j?.data?.trackings?.[0] || {}; const sh = tr.shipment || {};
    const evs = (tr.events || []).slice().sort((a, b) => String(b.occurrenceDatetime).localeCompare(String(a.occurrenceDatetime)));
    p.milestone = sh.statusMilestone || (evs.length ? 'in_transit' : 'pending');
    p.eta = sh.delivery?.estimatedDeliveryDate || null;
    p.events = evs.slice(0, 12).map((e) => ({ status: e.status, at: e.occurrenceDatetime, loc: e.location }));
    p.last = p.events[0] || null;
    p.carrier = evs[0]?.courierCode || tr.tracker?.courierCode?.[0] || p.carrier || null;
    if (p.milestone === 'delivered') p.deliveredAt ??= evs[0]?.occurrenceDatetime || new Date().toISOString();
    p.err = null;
  } catch (e) { p.err = e.message === 'Failed to fetch' || e.message === 'Load failed' ? 'Offline' : e.message; }
  p.at = new Date().toISOString();
}
async function refreshPackages(force = false) {
  if (pkgBusy || !S.settings.ship24Key) return;
  const due = S.packages.filter((p) => !p.archived && p.milestone !== 'delivered' && (force || !p.at || Date.now() - new Date(p.at) > 60 * 60000));
  if (!due.length) return;
  pkgBusy = true;
  for (const p of due) await trackPackage(p);
  pkgBusy = false; save(); if (tab === 'today' && !document.querySelector('.sheet')) render();
}
function sheetPackageAdd() {
  openSheet(`<h2>Track a package</h2><form data-f="pkg">
    <div class="field"><label>What is it?</label><input name="name" placeholder="e.g. Running shoes" autocomplete="off"></div>
    <div class="field"><label>Tracking number</label><input name="number" required autocomplete="off" autocapitalize="characters" spellcheck="false"></div>
    <div class="hint">${S.settings.ship24Key ? 'Ship24’s free plan covers 10 new packages a month.' : 'Without a Ship24 key you’ll just get a link to the carrier’s tracking page. Add a key in Settings for live status.'}</div>
    <button class="btn" type="submit">Track</button></form>`, (sh) => setTimeout(() => sh.querySelector('[name=name]').focus(), 300));
}
function sheetPackage(p) {
  const c = carrierOf(p.number); const ms = MILESTONE[p.milestone];
  openSheet(`<h2>📦 ${esc(p.name || 'Package')}</h2>
    <div class="card" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="hint" style="font-family:ui-monospace,Menlo,monospace">${esc(p.number)}</span>${ms ? `<span class="tag ${ms[1]}">${ms[0]}</span>` : ''}</div>
      ${p.eta && p.milestone !== 'delivered' ? `<div style="margin-top:10px;font-weight:600">Expected ${esc(fmtDay(p.eta))}</div>` : ''}
      ${p.err ? `<div class="hint" style="color:var(--bad);margin-top:8px">${esc(p.err)}</div>` : ''}
      ${p.events?.length ? `<ul class="timeline">${p.events.map((e) => `<li>${esc(e.status || '')}<small>${esc([fmtWhen(e.at), e.loc].filter(Boolean).join(' · '))}</small></li>`).join('')}</ul>` : ''}
    </div>
    <a class="btn ghost" style="text-decoration:none" href="${esc(c.url)}" target="_blank" rel="noopener">Open ${esc(c.name)} tracking ${ICON.ext}</a>
    ${S.settings.ship24Key ? `<button class="btn ghost" data-a="pkg-refresh" data-id="${p.id}">Check now</button>` : ''}
    <button class="btn ghost" data-a="pkg-archive" data-id="${p.id}">${p.milestone === 'delivered' ? 'Done — hide it' : 'Hide from list'}</button>
    <button class="btn danger" data-a="pkg-del" data-id="${p.id}">Delete</button>`);
}

// ---------- Strava ----------
const STRAVA = 'https://www.strava.com';
function stravaConnect() {
  const { stravaId, stravaSecret } = S.settings;
  if (!stravaId || !stravaSecret) { toast('Add your Strava Client ID and Secret first'); return; }
  saveNow();
  location.href = `${STRAVA}/oauth/authorize?client_id=${encodeURIComponent(stravaId)}&redirect_uri=${encodeURIComponent(appUrl())}&response_type=code&approval_prompt=auto&scope=read,activity:read_all`;
}
async function stravaToken(body) {
  const r = await fetch(`${STRAVA}/oauth/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: S.settings.stravaId, client_secret: S.settings.stravaSecret, ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.message === 'Bad Request' ? 'Strava rejected the code or keys' : (j.message || 'Strava sign-in failed'));
  S.strava.access = j.access_token; S.strava.refresh = j.refresh_token || S.strava.refresh; S.strava.expires = j.expires_at;
  if (j.athlete) S.strava.athlete = { name: [j.athlete.firstname, j.athlete.lastname].filter(Boolean).join(' ') };
  save();
}
async function stravaExchange(code) {
  try { await stravaToken({ code, grant_type: 'authorization_code' }); S.strava.err = null; toast('Strava connected'); await refreshStrava(true); }
  catch (e) { toast(e.message); }
  render();
}
let stravaBusy = false;
async function refreshStrava(force = false) {
  const st = S.strava; if (!st.access || stravaBusy) return;
  if (!force && st.at && Date.now() - new Date(st.at) < 20 * 60000) return;
  stravaBusy = true;
  try {
    if (!st.expires || st.expires * 1000 < Date.now() + 60000) await stravaToken({ grant_type: 'refresh_token', refresh_token: st.refresh });
    const after = Math.floor(Date.now() / 1000) - 63 * 86400;
    const r = await fetch(`${STRAVA}/api/v3/athlete/activities?after=${after}&per_page=100`, { headers: { Authorization: 'Bearer ' + st.access } });
    if (r.status === 401) throw new Error('Strava needs reconnecting (Settings)');
    if (r.status === 429) throw new Error('Strava rate limit — try later');
    if (!r.ok) throw new Error('Strava error ' + r.status);
    const acts = await r.json();
    st.acts = acts.map((a) => ({ id: a.id, name: a.name, type: a.sport_type || a.type, date: a.start_date_local, dist: a.distance, time: a.moving_time, elev: a.total_elevation_gain }))
      .sort((a, b) => b.date.localeCompare(a.date));
    st.at = new Date().toISOString(); st.err = null;
  } catch (e) { st.err = e.message === 'Failed to fetch' || e.message === 'Load failed' ? 'Offline' : e.message; }
  stravaBusy = false; save(); if (!document.querySelector('.sheet') && !editing) render();
}
function codeFromText(t) {
  const m = String(t || '').match(/[?&]code=([^&#\s]+)/); return m ? decodeURIComponent(m[1]) : (/^[a-f0-9]{30,}$/i.test(String(t).trim()) ? String(t).trim() : null);
}
function checkStravaReturn() {
  const q = new URLSearchParams(location.search);
  if (!q.get('code') || !/activity/.test(q.get('scope') || '')) return false;
  const code = q.get('code'); const here = location.href;
  history.replaceState(null, '', location.pathname);
  if (S.settings.stravaId && S.settings.stravaSecret) { stravaExchange(code); return true; }
  // Opened in a different browser than the app (e.g. Safari vs home screen): hand the link over.
  openSheet(`<h2>Almost connected</h2><p class="hint">Strava sent you back to Safari instead of the home-screen app. Copy this link, open Homegirl from your home screen, and paste it under Settings → Strava → <b>Paste Strava link</b>.</p>
    <div class="field"><textarea readonly style="height:90px">${esc(here)}</textarea></div><button class="btn" data-a="copy-text" data-text="${esc(here)}">Copy link</button>`);
  return true;
}

// ---------- cloud sync (Supabase): one shared copy for iPhone, Mac and the shortcut ----------
const CONN_KEY = 'homegirl.conn', BASE_KEY = 'homegirl.base';
const LOCAL_ONLY = ['weather', 'wxSel', 'here', 'stations', 'mta', 'quotes', 'sync', 'cloud'];
let conn = null; try { conn = JSON.parse(localStorage.getItem(CONN_KEY) || 'null'); } catch (e) {}
let cloudBusy = false, cloudTimer = null, cloudStatus = conn ? 'Connecting…' : 'Not set up', cloudPushedHash = null;
const cloudOn = () => !!(conn && conn.url && conn.key && conn.vault);
function syncedPart(src = S) { const o = {}; for (const k of Object.keys(src)) if (!LOCAL_ONLY.includes(k)) o[k] = src[k]; return JSON.parse(JSON.stringify(o)); }
function getBase() { try { return JSON.parse(localStorage.getItem(BASE_KEY) || 'null'); } catch (e) { return null; } }
function setBase(b) { try { localStorage.setItem(BASE_KEY, JSON.stringify(b)); } catch (e) {} }
async function rpc(fn, body) {
  const headers = { apikey: conn.key, 'Content-Type': 'application/json' };
  if (/^eyJ/.test(conn.key)) headers.Authorization = 'Bearer ' + conn.key; // older "anon" keys
  const r = await fetch(`${conn.url.replace(/\/+$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify({ k: conn.vault, ...body }) });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
  if (!r.ok) throw new Error(j?.message || j?.hint || `Sync server error ${r.status}`);
  return j;
}
// 3-way merge: keep what changed on each side since the last time both agreed (base).
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function mergeVal(base, local, server) {
  if (same(local, server)) return local;
  if (same(local, base)) return server;
  if (same(server, base)) return local;
  if (Array.isArray(local) && Array.isArray(server) && [...local, ...server].every((x) => isObj(x) && x.id != null)) {
    const B = new Map((Array.isArray(base) ? base : []).filter((x) => isObj(x)).map((x) => [x.id, x]));
    const L = new Map(local.map((x) => [x.id, x])), R = new Map(server.map((x) => [x.id, x]));
    const out = [];
    for (const x of server) {
      const l = L.get(x.id), b = B.get(x.id);
      if (l) out.push(mergeVal(b, l, x));
      else if (!b || !same(b, x)) out.push(x); // new on the other device, or changed there after you deleted it
    }
    for (const x of local) if (!R.has(x.id) && !B.has(x.id)) out.push(x); // new here
    return out;
  }
  if (isObj(local) && isObj(server)) {
    const b = isObj(base) ? base : {}; const out = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(server)])) {
      const inL = k in local, inR = k in server;
      if (inL && inR) out[k] = mergeVal(b[k], local[k], server[k]);
      else if (inL) { if (!(k in b) || !same(b[k], local[k])) out[k] = local[k]; }
      else if (!(k in b) || !same(b[k], server[k])) out[k] = server[k];
    }
    return out;
  }
  return local; // both changed the same simple value: this device wins
}
function adoptSynced(data) { for (const k of Object.keys(data)) if (!LOCAL_ONLY.includes(k)) S[k] = data[k]; const d = defaultState(); for (const k of Object.keys(d)) if (S[k] == null) S[k] = d[k]; S.settings = { ...d.settings, ...S.settings }; }
function toPhonePayload() {
  const p = buildSyncInput(); delete p.app;
  return p;
}
async function cloudSync(reason = '') {
  if (!cloudOn() || cloudBusy) return;
  cloudBusy = true;
  try {
    const all = await rpc('hg_get_all', {});
    let changed = false;
    // 1) shared app data
    const local = syncedPart(); const base = getBase();
    if (all.state) {
      const server = all.state.data || {};
      // First sync on this device: the cloud copy wins (a new device joins your existing data).
      const merged = base ? mergeVal(base, local, server) : server;
      if (!same(merged, local)) { adoptSynced(merged); changed = true; }
      S.cloud = { ...(S.cloud || {}), rev: all.state.rev };
      if (same(merged, server)) setBase(server);
    }
    // 2) what the shortcut brought in (Health, Calendar)
    const fp = all.from_phone;
    if (fp && fp.at && (!S.cloud?.fromAt || new Date(fp.at) > new Date(S.cloud.fromAt))) {
      let d = fp.data; if (typeof d === 'string') { try { d = decodePayload(d); } catch (e) { d = null; } }
      if (d && typeof d === 'object' && !Array.isArray(d)) {
        const inner = d.d && typeof d.d === 'object' ? d.d : d;
        try { applySync(inner, true); changed = true; } catch (e) {}
      }
      S.cloud = { ...(S.cloud || {}), fromAt: fp.at };
    }
    // 3) reminders the shortcut already added / removed
    const tp = all.to_phone?.data || {};
    const sent = new Set(tp.sent || []), removed = new Set(tp.removed || []);
    S.todos.forEach((t) => { if (sent.has(t.id) && !t.sent) { t.sent = true; changed = true; } if (removed.has(t.id) && !t.cleared) { t.cleared = true; changed = true; } });
    S.routineSent ??= []; S.routineCleared ??= [];
    if (markRoutineIds([...sent], [...removed])) changed = true;
    // 4) push shared data if it differs from the server
    const now = syncedPart(); const h = JSON.stringify(now);
    if (!all.state || !same(now, all.state.data)) {
      let res = await rpc('hg_put', { n: 'state', d: now, base: all.state ? all.state.rev : null });
      if (res && res.ok === false) { // someone saved in between: merge and try once more
        const m = mergeVal(getBase() || res.data, now, res.data); adoptSynced(m); changed = true;
        res = await rpc('hg_put', { n: 'state', d: syncedPart(), base: res.rev });
      }
      if (res && res.ok) { S.cloud = { ...(S.cloud || {}), rev: res.rev }; setBase(syncedPart()); }
    } else setBase(now);
    cloudPushedHash = h;
    // 5) tell the shortcut what to do next time
    const tpNew = toPhonePayload();
    const want = { ...tpNew, sent: [], removed: [], at: new Date().toISOString() };
    const tpCur = { reminders: tp.reminders || [], remove: tp.remove || [], verses: tp.verses || {} };
    if (!same({ reminders: tpNew.reminders, remove: tpNew.remove, verses: tpNew.verses }, tpCur) || (tp.sent || []).length || (tp.removed || []).length) {
      await rpc('hg_put', { n: 'to_phone', d: want });
    }
    cloudStatus = `Synced ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    S.cloud = { ...(S.cloud || {}), at: new Date().toISOString(), err: null };
    saveNow();
    if (changed && quiet()) render();
    if (tab === 'settings' && !document.querySelector('.sheet')) render();
  } catch (e) {
    cloudStatus = /fetch|load failed/i.test(e.message) ? 'Offline — will retry' : e.message;
    S.cloud = { ...(S.cloud || {}), err: cloudStatus };
    if (tab === 'settings') render();
  }
  cloudBusy = false;
}
function cloudSoon(ms = 1500) { if (!cloudOn()) return; clearTimeout(cloudTimer); cloudTimer = setTimeout(() => { if (JSON.stringify(syncedPart()) !== cloudPushedHash) cloudSync('edit'); }, ms); }
function newVaultKey() { const a = new Uint8Array(24); crypto.getRandomValues(a); return 'hg_' + [...a].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 40); }
function connCode() { return 'HG1.' + btoa(JSON.stringify({ u: conn.url, k: conn.key, v: conn.vault })); }
function readConnCode(t) { const m = String(t || '').trim().match(/HG1\.([A-Za-z0-9+/=]+)/); if (!m) return null; try { const o = JSON.parse(atob(m[1])); return o.u && o.k && o.v ? { url: o.u, key: o.k, vault: o.v } : null; } catch (e) { return null; } }
function saveConn(c) { conn = c; try { c ? localStorage.setItem(CONN_KEY, JSON.stringify(c)) : localStorage.removeItem(CONN_KEY); } catch (e) {} }
function sheetCloud() {
  const c = conn || {};
  openSheet(`<h2>Sync across devices</h2>
    ${cloudOn() ? `<div class="card" style="margin-bottom:12px"><b>Connected</b><div class="hint">${esc(cloudStatus)}</div></div>
      <h3>Add your other device</h3><div class="hint">On your Mac (or phone), open Homegirl → Settings → Sync across devices → <b>Paste connection code</b>.</div>
      <button class="btn ghost" data-a="copy-text" data-text="${esc(connCode())}">Copy connection code</button>
      <h3>For the Homegirl Sync shortcut</h3>
      <button class="btn ghost" data-a="copy-text" data-text="${esc(c.url)}">Copy project URL</button>
      <button class="btn ghost" data-a="copy-text" data-text="${esc(c.key)}">Copy publishable key</button>
      <button class="btn ghost" data-a="copy-text" data-text="${esc(c.vault)}">Copy vault key</button>
      <button class="btn danger" data-a="cloud-off">Disconnect this device</button>`
    : `<form data-f="cloud">
      <div class="hint" style="margin-bottom:12px">First time? Follow “Shared sync” in SETUP.md to make your free Supabase project. Already set up on another device? Paste its connection code instead.</div>
      <div class="field"><label>Connection code (from your other device)</label><input name="code" placeholder="HG1.…" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <h3>Or set up for the first time</h3>
      <div class="field"><label>Project URL</label><input name="url" value="${esc(c.url || '')}" placeholder="https://xxxx.supabase.co" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <div class="field"><label>Publishable key</label><input name="key" value="${esc(c.key || '')}" placeholder="sb_publishable_…" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <div class="field"><label>Vault key (if you already have one)</label><input name="vault" placeholder="hg_…" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      <div class="hint">Reconnecting? Paste the vault key from your Homegirl Sync shortcut (the “k” value) so you get your existing data back. Leave it empty only for a brand-new setup.</div>
      <button class="btn" type="submit">Connect</button></form>`}`);
}
async function connectCloud(c) {
  saveConn(c); cloudStatus = 'Connecting…'; closeSheet(); render();
  try { await rpc('hg_get_all', {}); }
  catch (e) { const msg = /hg_get_all|function/i.test(e.message) ? 'Run supabase-setup.sql in your project first' : e.message; saveConn(null); cloudStatus = 'Not set up'; toast(msg); render(); return; }
  toast('Connected — syncing'); await cloudSync('connect'); render();
}

// ---------- reorder ----------
let sortable;
function initSortable() {
  if (!window.Sortable) return;
  document.querySelectorAll('.sortlist').forEach((el) => Sortable.create(el, {
    group: 'widgets', handle: '.handle', animation: 180, ghostClass: 'sortable-ghost', chosenClass: 'sortable-chosen',
    onEnd() {
      const order = [];
      document.querySelectorAll('.sortlist').forEach((l) => [...l.children].forEach((c) => { const w = widget(c.dataset.id); if (w) { w.cat = l.dataset.cat; order.push(w.id); } }));
      S.widgets.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); save();
    },
  }));
}

// ---------- toast ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- events ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a; const id = el.dataset.id; const wid = el.dataset.wid;
  if (el.tagName === 'INPUT') return;
  switch (a) {
    case 'tab': tab = el.dataset.tab; editing = false; detail = null; detailFrom = 'today'; sel = todayKey(); render(); window.scrollTo(0, 0); break;
    case 'open-tile': if (!editing) openTile(id); break;
    case 'close-tile': closeTile(); rtMonth = null; break;
    case 'wk-shift': { let k = addDays(sel, Number(el.dataset.d)); if (k > todayKey()) k = todayKey(); sel = k; render(); break; }
    case 'rt-month': { const [y, m] = (rtMonth || todayKey().slice(0, 7)).split('-').map(Number); const d = new Date(y, m - 1 + Number(el.dataset.d), 1); rtMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); break; }
    case 'wx-cycle': {
      const w = widget(wid); const ps = [...(w.config.follow ? ['here'] : []), ...wxPlaces(w).map((p) => p.id)];
      if (ps.length < 2) { openTile(wid); break; }
      const k = ps[(ps.indexOf(wxKey(w)) + 1) % ps.length];
      S.wxSel = { ...(S.wxSel || {}), [wid]: k }; save(); render(); refreshWeather(); break;
    }
    case 'day': sel = el.dataset.k; render(); break;
    case 'toggle-edit': editing = !editing; detail = null; render(); break;
    case 'toggle-edit-go': tab = 'today'; editing = true; render(); break;
    case 'close-sheet': closeSheet(); break;
    case 'sync': runSync(); break;
    case 'paste-sync': pasteSync(); break;
    case 'cancel-sync': S.sync.pending = null; save(); render(); break;
    case 'guide': sheetGuide(); break;
    case 'goto-settings': tab = 'settings'; render(); break;
    case 'fab': sheetQuick(); break;
    case 'new-widget': sheetNewWidget(); break;
    case 'new-widget-type': {
      const t = el.dataset.type; const d = TYPES[t];
      const cfg = { number: { unit: '', goal: null, step: 1, mode: 'sum', source: 'manual' }, checkin: { items: [] }, checklist: { items: [], daily: false }, note: { rating: true, text: true }, stocks: { symbols: [] }, mta: { feed: 'nyct/gtfs-jz', count: 3, dirN: 'Uptown', dirS: 'Downtown' }, weather: { ...WX_DEFAULT } }[t] || {};
      sheetWidget(W(t, t === 'number' || t === 'checkin' || t === 'checklist' || t === 'note' ? '' : d.label, d.emoji === '🔢' ? '⭐️' : d.emoji, cfg), true);
      break;
    }
    case 'edit-widget': sheetWidget(widget(id), false); break;
    case 'hide': { const w = widget(id); w.hidden = !w.hidden; save(); closeSheet(); render(); break; }
    case 'delete-widget': {
      const w = widget(id);
      if (!confirm(`Delete "${w.title}" and all of its history?`)) return;
      S.widgets = S.widgets.filter((x) => x.id !== id); delete S.entries[id];
      if (w.type === 'todos') S.todos = S.todos.filter((t) => t.wid !== id);
      save(); closeSheet(); render(); toast('Deleted');
      break;
    }
    case 'todo-toggle': {
      const t = S.todos.find((x) => x.id === id); t.done = !t.done; t.doneOn = t.done ? sel : null;
      if (!t.done) t.cleared = false;
      save(); render(); if (document.querySelector('.sheet')) closeSheet();
      break;
    }
    case 'todo-edit': sheetTodo(S.todos.find((x) => x.id === id)); break;
    case 'todo-del': S.todos = S.todos.filter((x) => x.id !== id); save(); closeSheet(); render(); break;
    case 'todo-upcoming': sheetUpcoming(wid, ctx() === 'work' ? (el.dataset.client ?? undefined) : undefined); break;
    case 'client-toggle': S.settings.openClient = S.settings.openClient === el.dataset.client ? null : el.dataset.client; save(); render(); break;
    case 'client-new': sheetClient(null); break;
    case 'client-edit': sheetClient(S.clients.find((c) => c.id === el.dataset.client)); break;
    case 'client-move': {
      const i = S.clients.findIndex((c) => c.id === el.dataset.client); const j = i + Number(el.dataset.d);
      if (j < 0 || j >= S.clients.length) return;
      [S.clients[i], S.clients[j]] = [S.clients[j], S.clients[i]]; save(); render(); toast(Number(el.dataset.d) < 0 ? 'Moved up' : 'Moved down');
      break;
    }
    case 'client-del': {
      const c = S.clients.find((x) => x.id === el.dataset.client);
      if (!confirm(`Delete ${c.name}?`)) return;
      S.clients = S.clients.filter((x) => x.id !== c.id); S.todos.forEach((t) => { if (t.client === c.id) t.client = null; });
      save(); closeSheet(); render(); break;
    }
    case 'quick-todo': sheetTodo(null, S.widgets.find((w) => w.type === 'todos')?.id); break;
    case 'quick-num': sheetNumber(widget(wid)); break;
    case 'checkin': {
      const w = widget(wid); const cur = { ...(entry(wid, sel) || {}) };
      if (cur[el.dataset.item]) delete cur[el.dataset.item]; else cur[el.dataset.item] = true;
      setEntry(wid, sel, cur); save(); render();
      break;
    }
    case 'cl-toggle': {
      const w = widget(wid); const it = w.config.items.find((x) => x.id === el.dataset.item);
      if (w.config.daily) { const cur = { ...(entry(wid, sel) || {}) }; if (cur[it.id]) delete cur[it.id]; else cur[it.id] = true; setEntry(wid, sel, cur); }
      else it.done = !it.done;
      save(); render(); break;
    }
    case 'cl-del': { const w = widget(wid); w.config.items = w.config.items.filter((x) => x.id !== el.dataset.item); save(); if (el.closest('.sheet')) closeSheet(); render(); break; }
    case 'cl-edit': sheetClItem(widget(wid), el.dataset.item); break;
    case 'cl-store': sheetStore(widget(wid), el.dataset.store, el.dataset.parent); break;
    case 'cl-shut': { const w = widget(wid); w.config.shut = { ...(w.config.shut || {}), [el.dataset.store]: !w.config.shut?.[el.dataset.store] }; save(); render(); break; }
    case 'cl-store-move': {
      const w = widget(wid); const a = w.config.stores; const i = a.findIndex((x) => x.id === el.dataset.store); const d = Number(el.dataset.d);
      let j = i + d; while (j >= 0 && j < a.length && (a[j].parent || '') !== (a[i].parent || '')) j += d;
      if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); render(); toast('Moved'); break;
    }
    case 'cl-store-del': {
      const w = widget(wid); const sid = el.dataset.store;
      const gone = (w.config.stores || []).find((x) => x.id === sid);
      (w.config.stores || []).forEach((x) => { if (x.parent === sid) delete x.parent; }); // its sections become stores
      w.config.stores = (w.config.stores || []).filter((x) => x.id !== sid);
      w.config.items.forEach((it) => { if (it.store === sid) { if (gone?.parent) it.store = gone.parent; else delete it.store; } });
      save(); closeSheet(); render(); break;
    }
    case 'hb-edit': sheetHabit(widget(wid), el.dataset.item); break;
    case 'rt-new': sheetRoutine(widget(wid), null); break;
    case 'rt-edit': sheetRoutine(widget(wid), el.dataset.item); break;
    case 'rt-quick': {
      const w = widget(wid); w.config.items ??= [];
      w.config.items.push({ id: uid(), name: el.dataset.name, every: +el.dataset.every, unit: el.dataset.unit, mode: el.dataset.unit === 'month' ? 'fixed' : 'flex', start: todayKey(), alert: true, time: '09:00', last: null, history: [] });
      save(); render(); toast(`${el.dataset.name} added — tap it to adjust`); break;
    }
    case 'rt-done': {
      const w = widget(wid); const r = w.config.items.find((x) => x.id === el.dataset.item); const t = todayKey();
      r.history ??= [];
      if (r.last === t) { r.history = r.history.filter((h) => h !== t); r.last = r.history[r.history.length - 1] || null; toast('Undone'); }
      else { r.history = [...r.history.filter((h) => h !== t), t].sort(); r.last = t; if (rtNone(r)) { r.remindOn = null; toast(`✓ ${r.name} · tap it to set a reminder for next time`); } else toast(`✓ ${r.name} · next ${fmtDay(parseKey(rtNext(r)).toISOString())}`); }
      save(); render(); break;
    }
    case 'rt-hist-add': {
      const w = widget(wid); const r = w.config.items.find((x) => x.id === el.dataset.item);
      const k = el.closest('.rt-hist').querySelector('[name=histDate]').value;
      if (!k) { toast('Pick a date first'); break; }
      if (k > todayKey()) { toast('That date is in the future'); break; }
      if ((r.history || []).includes(k)) { toast('Already logged'); break; }
      r.history = [...(r.history || []), k]; rtHistChanged(w, r); toast('Added'); break;
    }
    case 'rt-hist-del': {
      const w = widget(wid); const r = w.config.items.find((x) => x.id === el.dataset.item);
      r.history = (r.history || []).filter((h) => h !== el.dataset.k); rtHistChanged(w, r); toast('Removed'); break;
    }
    case 'rt-del': { const w = widget(wid); const r = w.config.items.find((x) => x.id === el.dataset.item); if (!confirm(`Delete "${r.name}"?`)) return; w.config.items = w.config.items.filter((x) => x.id !== r.id); save(); closeSheet(); render(); break; }
    case 'hb-move': {
      const w = widget(wid); const a = w.config.items; const i = a.findIndex((x) => x.id === el.dataset.item); const j = i + Number(el.dataset.d);
      if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); render(); toast('Moved'); break;
    }
    case 'hb-del': { const w = widget(wid); const it = w.config.items.find((x) => x.id === el.dataset.item); if (!confirm(`Delete "${it.text}" and its streak?`)) return; w.config.items = w.config.items.filter((x) => x.id !== it.id); save(); closeSheet(); render(); break; }
    case 'cl-reset': { const w = widget(wid); w.config.items.forEach((x) => (x.done = false)); save(); render(); break; }
    case 'num-step': {
      const w = widget(wid); const c = w.config; const d = Number(el.dataset.d) * (c.step || 1);
      const { v, src } = numberValue(w, sel);
      const base = src === 'carry' || src === 'health' || src === 'manual' ? (v ?? 0) : 0;
      const nv = Math.max(0, Math.round((base + d) * 100) / 100);
      setEntry(wid, sel, nv); save(); render(); break;
    }
    case 'num-set': sheetNumber(widget(wid)); break;
    case 'num-clear': setEntry(wid, sel, null); save(); closeSheet(); render(); break;
    case 'rate': { const cur = { ...(entry(wid, sel) || {}) }; const v = Number(el.dataset.v); cur.rating = cur.rating === v ? undefined : v; if (cur.rating === undefined) delete cur.rating; setEntry(wid, sel, cur); save(); render(); break; }
    case 'note-edit': sheetNote(widget(wid)); break;
    case 'stocks-refresh': refreshStocks(true); break;
    case 'wx-sel': S.wxSel = { ...(S.wxSel || {}), [wid]: el.dataset.k }; save(); render(); refreshWeather(); break;
    case 'wx-add': sheetPlaceSearch(widget(wid)); break;
    case 'wx-place': {
      const w = widget(wid); const p = { id: uid(), name: el.dataset.name, lat: +el.dataset.lat, lon: +el.dataset.lon };
      w.config.places = [...(w.config.places || []), p]; S.wxSel = { ...(S.wxSel || {}), [wid]: p.id };
      save(); closeSheet(); render(); refreshWeather(true); toast(`${p.name} added`);
      break;
    }
    case 'nearby': sheetNearby(); break;
    case 'cloud': sheetCloud(); break;
    case 'cloud-off': if (confirm('Disconnect this device from shared sync? Your data stays on this device and in the cloud.')) { saveConn(null); cloudStatus = 'Not set up'; closeSheet(); render(); } break;
    case 'wo-log': sheetWorkout(null, num(el.dataset.min)); break;
    case 'wo-edit': sheetWorkout((S.workouts || []).find((x) => x.id === id)); break;
    case 'wo-del': S.workouts = (S.workouts || []).filter((x) => x.id !== id); save(); closeSheet(); render(); toast('Workout deleted'); break;
    case 'st-pick': pickStation(el.dataset.id); break;
    case 'st-pin': pinStation(el.dataset.id); break;
    case 'ctx': S.settings.ctx = el.dataset.v; save(); render(); break;
    case 'collapse': { const c = el.dataset.cat; S.settings.collapsed = { ...(S.settings.collapsed || {}), [c]: !S.settings.collapsed?.[c] }; save(); render(); break; }
    case 'cl-clear': { const w = widget(wid); w.config.items = w.config.items.filter((x) => !x.done); save(); render(); break; }
    case 'pkg-add': sheetPackageAdd(); break;
    case 'pkg-open': sheetPackage(S.packages.find((p) => p.id === id)); break;
    case 'pkg-refresh': { const p = S.packages.find((x) => x.id === id); toast('Checking…'); trackPackage(p).then(() => { save(); sheetPackage(p); render(); }); break; }
    case 'pkg-archive': { const p = S.packages.find((x) => x.id === id); p.archived = true; save(); closeSheet(); render(); break; }
    case 'pkg-del': S.packages = S.packages.filter((x) => x.id !== id); save(); closeSheet(); render(); break;
    case 'strava-connect': stravaConnect(); break;
    case 'strava-paste': openSheet(`<h2>Paste Strava link</h2><form data-f="strava-paste"><div class="field"><textarea name="t" placeholder="The link Strava sent you back to (it contains code=…)"></textarea></div><button class="btn" type="submit">Connect</button></form>`); break;
    case 'strava-off': if (confirm('Disconnect Strava from Homegirl?')) { S.strava = {}; save(); render(); } break;
    case 'strava-refresh': refreshStrava(true); toast('Refreshing Strava…'); break;
    case 'copy-text': navigator.clipboard?.writeText(el.dataset.text).then(() => toast('Copied'), () => toast('Long-press the text to copy')); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const name = `homegirl-backup-${todayKey()}.json`;
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: name }).catch(() => {});
      else { const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
      break;
    }
    case 'reset':
      if (confirm('Erase all widgets, to-dos and history on this device? This cannot be undone.')) { S = defaultState(); save(); render(); toast('Erased'); }
      break;
  }
});

function refocus(selector) {
  const i = document.querySelector(selector); if (!i) return;
  i.focus({ preventScroll: true }); // same tap/return as the add, so iPhone keeps the keyboard up
  i.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-f]'); if (!f) return;
  e.preventDefault();
  const fd = new FormData(f); const kind = f.dataset.f;
  if (kind === 'todo-add') {
    const t = (fd.get('t') || '').trim(); if (!t) return;
    S.todos.push({ id: uid(), wid: f.dataset.wid, ctx: ctx(), client: ctx() === 'work' ? (f.dataset.client || null) : null, text: t, done: false, due: sel !== todayKey() ? sel : null, time: null, sent: false, created: Date.now() });
    save(); render(); refocus(`form[data-f="todo-add"][data-wid="${f.dataset.wid}"]${f.dataset.client != null ? `[data-client="${f.dataset.client}"]` : ''} input`);
  } else if (kind === 'client') {
    const name = (fd.get('name') || '').trim(); if (!name) return;
    const id = f.dataset.id;
    if (id) Object.assign(S.clients.find((c) => c.id === id), { name, color: fd.get('color') });
    else { const c = { id: uid(), name, color: fd.get('color') || 'sky' }; S.clients.push(c); S.settings.openClient = c.id; }
    save(); closeSheet(); render();
  } else if (kind === 'cl-add') {
    const t = (fd.get('t') || '').trim(); if (!t) return;
    const store = f.dataset.store || undefined;
    widget(f.dataset.wid).config.items.push({ id: uid(), text: t, done: false, ...(store ? { store } : {}) });
    save(); render(); refocus(`form[data-f="cl-add"][data-wid="${f.dataset.wid}"][data-store="${store || ''}"] input`);
  } else if (kind === 'hb-add') {
    const t = (fd.get('t') || '').trim(); if (!t) return;
    widget(f.dataset.wid).config.items.push({ id: uid(), text: t });
    save(); render(); refocus(`form[data-f="hb-add"][data-wid="${f.dataset.wid}"] input`);
  } else if (kind === 'rt') {
    const w = widget(f.dataset.wid); w.config.items ??= [];
    const last = fd.get('last') || null;
    const rec = { name: String(fd.get('name') || '').trim(), every: Math.max(1, Math.round(num(fd.get('every')) || 1)), unit: fd.get('unit'), mode: fd.get('mode'), start: fd.get('start') || todayKey(), alert: !!fd.get('alert'), time: fd.get('time') || '09:00', color: fd.get('color') || undefined, remindOn: fd.get('unit') === 'none' ? (fd.get('remindOn') || null) : null };
    if (!rec.name) return;
    if (f.dataset.item) { const r = w.config.items.find((x) => x.id === f.dataset.item); Object.assign(r, rec); r.history ??= []; if (last !== r.last) { if (last && !r.history.includes(last)) r.history = [...r.history, last].sort(); r.last = last; } }
    else w.config.items.push({ id: uid(), ...rec, last, history: last ? [last] : [] });
    save(); closeSheet(); render(); toast(f.dataset.item ? 'Saved' : 'Routine added');
  } else if (kind === 'hb-item') {
    const w = widget(f.dataset.wid); const it = w.config.items.find((x) => x.id === f.dataset.item); const t = (fd.get('text') || '').trim();
    if (it && t) it.text = t; save(); closeSheet(); render();
  } else if (kind === 'cl-store') {
    const w = widget(f.dataset.wid); const name = (fd.get('name') || '').trim(); if (!name) return;
    w.config.stores ??= [];
    if (f.dataset.store) { const st = w.config.stores.find((x) => x.id === f.dataset.store); if (st) st.name = name; }
    else w.config.stores.push({ id: uid(), name, ...(f.dataset.parent ? { parent: f.dataset.parent } : {}) });
    save(); closeSheet(); render();
  } else if (kind === 'cl-item') {
    const w = widget(f.dataset.wid); const it = w.config.items.find((x) => x.id === f.dataset.item); const t = (fd.get('text') || '').trim();
    if (it && t) { it.text = t; const st = fd.get('store'); if (st) it.store = st; else delete it.store; }
    save(); closeSheet(); render();
  } else if (kind === 'todo') {
    const id = f.dataset.id; const text = fd.get('text').trim(); if (!text) return;
    const due = fd.get('due') || null; const time = due ? (fd.get('time') || null) : null;
    if (id) {
      const t = S.todos.find((x) => x.id === id);
      if (t.due !== due || t.time !== time || t.text !== text) { if (t.sent) { t.cleared = false; } t.sent = false; }
      const tc = fd.get('ctx') || t.ctx;
      Object.assign(t, { text, due, time, wid: fd.get('wid') || t.wid, ctx: tc, client: tc === 'work' ? (fd.has('client') ? fd.get('client') || null : t.client) : null });
    } else { const tc = fd.get('ctx') || ctx(); S.todos.push({ id: uid(), wid: fd.get('wid'), ctx: tc, client: tc === 'work' ? (fd.get('client') || null) : null, text, done: false, due, time, sent: false, created: Date.now() }); }
    if (!id && e.submitter?.name === 'again') {
      save(); render(); toast('Added — next one');
      const ti = f.querySelector('[name=text]'); ti.value = ''; f.querySelector('[name=due]').value = ''; f.querySelector('[name=time]').value = ''; ti.focus();
      return;
    }
    save(); closeSheet(); render();
    if (due && time) toast('Will go to Reminders on next sync');
  } else if (kind === 'widget') submitWidget(f);
  else if (kind === 'num') { setEntry(f.dataset.wid, sel, num(fd.get('v'))); save(); closeSheet(); render(); }
  else if (kind === 'note') { const cur = { ...(entry(f.dataset.wid, sel) || {}) }; const t = fd.get('text').trim(); if (t) cur.text = t; else delete cur.text; setEntry(f.dataset.wid, sel, cur); save(); closeSheet(); render(); }
  else if (kind === 'pkg') {
    const number = String(fd.get('number') || '').replace(/\s+/g, '').toUpperCase(); if (!number) return;
    if (S.packages.some((p) => p.number === number && !p.archived)) { toast('Already tracking that one'); return; }
    const p = { id: uid(), name: (fd.get('name') || '').trim(), number, added: new Date().toISOString() };
    S.packages.unshift(p); save(); closeSheet(); render();
    if (S.settings.ship24Key) trackPackage(p).then(() => { save(); render(); });
  } else if (kind === 'cloud') {
    const fromCode = readConnCode(fd.get('code'));
    if (fromCode) { connectCloud(fromCode); return; }
    let url = String(fd.get('url') || '').trim(); const key = String(fd.get('key') || '').trim();
    if (!url || !key) { toast('Paste a connection code, or the project URL and key'); return; }
    if (!/^https?:\/\//.test(url)) url = 'https://' + url;
    url = url.replace(/\/rest\/v1.*$/, '').replace(/\/+$/, '');
    const vault = String(fd.get('vault') || '').trim();
    if (vault && vault.length < 24) { toast('That vault key looks too short — copy the whole “k” value'); return; }
    connectCloud({ url, key, vault: vault || newVaultKey() });
  } else if (kind === 'wo') {
    let type = fd.get('type'); if (type === '__other') type = (fd.get('other') || '').trim() || 'Workout';
    const min = num(fd.get('min')); if (!min) { toast('Add how many minutes'); return; }
    const mi = num(fd.get('mi'));
    const date = `${fd.get('day') || sel}T${fd.get('at') || '12:00'}:00`;
    const rec = { type, name: type, date, time: min * 60, dist: mi ? mi * 1609.34 : 0, manual: true };
    S.workouts ??= [];
    if (f.dataset.id) Object.assign(S.workouts.find((x) => x.id === f.dataset.id), rec);
    else S.workouts.push({ id: 'm-' + uid(), ...rec });
    save(); closeSheet(); render(); toast(`${actEmoji(type)} ${type} logged`);
  } else if (kind === 'strava-paste') {
    const code = codeFromText(fd.get('t'));
    if (!code) { toast('Couldn’t find a code in that link'); return; }
    closeSheet(); stravaExchange(code);
  } else if (kind === 'paste') { try { applySync(decodePayload(fd.get('t'))); closeSheet(); } catch (err) { toast('That doesn’t look like sync data'); } }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.s) {
    const k = el.dataset.s;
    S.settings[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (num(el.value) ?? 30) : el.value.trim();
    save();
    if (k === 'finnhubKey') refreshStocks(true);
    if (k === 'ship24Key') refreshPackages(true);
    if (k === 'workCals' || k === 'stravaId' || k === 'stravaSecret') render();
    if (k === 'theme') render();
  }
  if (el.dataset.a === 'import' && el.files?.[0]) {
    el.files[0].text().then((t) => {
      const d = JSON.parse(t); if (!Array.isArray(d.widgets)) throw new Error();
      if (!confirm('Replace everything on this device with this backup?')) return;
      const base = defaultState();
      S = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) } };
      save(); render(); toast('Backup restored');
    }).catch(() => toast('That file isn’t a Homegirl backup'));
  }
});

// Keep "Today" correct if the app stays open past midnight; refresh stuff when returning.
let lastDay = todayKey();
function onResume() {
  if (todayKey() !== lastDay) { if (sel === lastDay) sel = todayKey(); lastDay = todayKey(); }
  if (checkHashSync()) return;
  render(); refreshAll();
  cloudSync('resume');
  maybeAutoSync();
}
function refreshAll() { refreshWeather(); refreshStocks(); refreshMTA(); refreshPackages(); refreshStrava(); }
const quiet = () => document.visibilityState === 'visible' && !document.querySelector('.sheet') && !editing && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
function maybeAutoSync() {
  const s = S.settings;
  if (cloudOn()) return; // the shortcut runs on its own schedule; the app just reads the cloud
  if (!s.autoSync || S.sync.pending || !S.sync.at) return; // only after the shortcut has worked once
  const age = S.sync.at ? (Date.now() - new Date(S.sync.at)) / 60000 : Infinity;
  if (age >= (s.autoSyncMins || 30)) runSync(true);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') onResume(); });
window.addEventListener('hashchange', checkHashSync);
setInterval(() => { if (tab === 'today' && quiet()) render(); }, 60000);
setInterval(() => { if (document.visibilityState === 'visible') cloudSync('timer'); }, 60000);
setInterval(() => { if (tab === 'today' && document.visibilityState === 'visible' && S.widgets.some((w) => w.type === 'mta' && !w.hidden)) refreshMTA(); }, 30000);

// ---------- boot ----------
load();
if (!checkHashSync()) render();
checkStravaReturn();
refreshAll();
cloudSync('boot');
setTimeout(maybeAutoSync, 600);
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && !document.querySelector('.sheet')) { reloaded = true; location.reload(); } });
}

// expose for debugging
window.__lifeboard = { get state() { return S; }, applySync, decodePayload, buildSyncInput, cloudSync, mergeVal, get conn() { return conn; } };
})();
