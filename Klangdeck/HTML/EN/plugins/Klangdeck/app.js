/* Klangdeck – Deezer-Oberfläche für LMS. Kein Build-Schritt, kein Framework. */
(() => {
'use strict';

// ------------------------------------------------------------------ Icons (Material Icons, Apache-2.0)
const ICONS = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  library: 'M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 5h-3v5.5a2.5 2.5 0 1 1-2.5-2.5c.57 0 1.08.19 1.5.51V5h4v2zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6z',
  queue: 'M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18A3 3 0 1 0 19 17V8h3V6h-5z',
  play: 'M8 5v14l11-7z',
  pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
  next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
  prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
  shuffle: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
  repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
  repeatOne: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z',
  heart: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
  heartFill: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  down: 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
  speaker: 'M17 2H7c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm0 16a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  volume: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
  add: 'M14 10H2v2h12v-2zm0-4H2v2h12V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2 16h8v-2H2v2z',
  playNext: 'M3 10h11v2H3zm0-4h11v2H3zm0 8h7v2H3zm13-1v8l6-4z',
  radio: 'M3.24 6.15C2.51 6.43 2 7.17 2 8v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8c0-1.11-.89-2-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm13-8h-2v-2h-2v2H4V8h16v4z',
  album: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 14.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-5.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  up: 'M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z',
  arrowDown: 'M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z',
  flow: 'M7 18h2V6H7v12zm4 4h2V2h-2v20zm-8-8h2v-4H3v4zm12 4h2V6h-2v12zm4-8v4h2v-4h-2z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
  podcast: 'M14 12c0 .74-.4 1.38-1 1.72V22h-2v-8.28c-.6-.35-1-.98-1-1.72 0-1.1.9-2 2-2s2 .9 2 2zm-2-6c-3.31 0-6 2.69-6 6 0 1.74.75 3.31 1.94 4.4l1.42-1.42A3.957 3.957 0 0 1 8 12c0-2.21 1.79-4 4-4s4 1.79 4 4c0 1.19-.53 2.25-1.36 2.98l1.42 1.42A5.957 5.957 0 0 0 18 12c0-3.31-2.69-6-6-6zm0-4C6.48 2 2 6.48 2 12c0 2.85 1.2 5.41 3.11 7.24l1.42-1.42A7.987 7.987 0 0 1 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8c0 2.29-.98 4.36-2.53 5.82l1.42 1.42C20.8 17.41 22 14.85 22 12c0-5.52-4.48-10-10-10z',
  power: 'M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42A6.92 6.92 0 0 1 19 12c0 3.87-3.13 7-7 7A6.995 6.995 0 0 1 7.58 6.58L6.17 5.17A8.932 8.932 0 0 0 3 12a9 9 0 0 0 18 0c0-2.74-1.23-5.18-3.17-6.83z',
};
const icon = (name, cls) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'i' + (cls ? ' ' + cls : ''));
  s.innerHTML = `<path d="${ICONS[name] || ''}"/>`;
  return s;
};

// ------------------------------------------------------------------ DOM-Helfer
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const $ = (sel, root = document) => root.querySelector(sel);
const fmtTime = s => {
  s = Math.max(0, Math.floor(s || 0));
  const hh = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = String(s % 60).padStart(2, '0');
  return hh ? `${hh}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};
const fmtLong = s => {
  const m = Math.round((s || 0) / 60);
  return m >= 60 ? `${Math.floor(m / 60)} Std. ${m % 60} Min.` : `${m} Min.`;
};
const fmtDate = d => d ? new Date(d).toLocaleDateString('de-CH', { dateStyle: 'medium' }) : null;
const fmtNum = n => new Intl.NumberFormat('de-CH').format(n || 0);
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const store = {
  get(k, d) { try { const v = localStorage.getItem('kd.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kd.' + k, JSON.stringify(v)); } catch {} },
};
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#1d2028"/><path d="M58 28v32.5a9.5 9.5 0 1 1-4-7.7V34H40v-6z" fill="#3a3f4b"/></svg>');
function moodImg(src) {
  const el = h('img', { alt: '', loading: 'lazy', src });
  el.addEventListener('error', () => el.remove(), { once: true });
  return el;
}
function img(src, cls, alt = '') {
  const el = h('img', { class: cls, alt, loading: 'lazy', decoding: 'async', src: src || PLACEHOLDER });
  el.addEventListener('error', () => { if (el.src !== PLACEHOLDER) el.src = PLACEHOLDER; }, { once: true });
  return el;
}

// ------------------------------------------------------------------ Zustand
const STATUS_TAGS = 'tags:adlKcuNxJ';
const POLL_MS = 1500, POLL_HIDDEN_MS = 8000, POLL_NO_PLAYER_MS = 3000;
const QUEUE_LIMIT = 500;
const SEARCH_DEBOUNCE_MS = 200;
const VOLUME_HOLD_MS = 2500;   // so lange nach einer Eingabe überschreibt der Status den Regler nicht
const LIBRARY_RENDER_LIMIT = 400;

const S = {
  player: store.get('player', null),
  players: [],
  status: null,
  statusAt: 0,
  queue: [],
  queueStamp: null,
  live: null,             // laufender Titel eines Flows/Radios, siehe resolveLive()
  likes: { track: new Set(), album: new Set(), artist: new Set() },
};

// ------------------------------------------------------------------ LMS JSON-RPC
async function rpc(player, cmd) {
  const res = await fetch('/jsonrpc.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 1, method: 'slim.request', params: [player || '', cmd] }),
  });
  if (!res.ok) throw new Error('LMS antwortet nicht (' + res.status + ')');
  const j = await res.json();
  return j.result || {};
}
const cmd = (...c) => rpc(S.player, c.map(String));
const control = (...c) => cmd(...c).then(() => poll(true));

const cache = new Map();
async function kd(command, params = {}, { ttl = 300, fresh = false } = {}) {
  const args = Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => `${k}:${v}`);
  const key = command + '|' + args.join('|');
  const hit = cache.get(key);
  if (!fresh && hit && Date.now() - hit.t < ttl * 1000) return hit.v;
  const r = await rpc(S.player, ['klangdeck', command, ...args]);
  if (r.error) { const e = new Error(r.error); e.code = r.error; throw e; }
  cache.set(key, { t: Date.now(), v: r.data });
  return r.data;
}
const invalidate = prefix => { for (const k of cache.keys()) if (k.startsWith(prefix)) cache.delete(k); };

// ------------------------------------------------------------------ Feedback
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
}
const notice = (title, text) => h('div', { class: 'notice' }, h('b', null, title + ' '), text);
function errorView(e) {
  const code = e && (e.code || e.message);
  if (code === 'deezer_missing') return notice('Deezer-Plugin nicht gefunden.', 'Installiere und aktiviere das Deezer-Plugin in LMS (Einstellungen → Plugins) und starte LMS neu.');
  if (code === 'no_account') return notice('Kein Deezer-Konto verbunden.', 'Melde dich in den Einstellungen des Deezer-Plugins an.');
  return notice('Das hat nicht geklappt.', String(code || 'Unbekannter Fehler'));
}

// ------------------------------------------------------------------ Wiedergabe
const PLAYABLE_TYPES = new Set(['album', 'playlist', 'artist', 'podcast']);
const URI_PLAY_CMD = { play: 'play', add: 'add', next: 'insert' };
const PLAY_TOAST = { play: 'Wird abgespielt', add: 'Zur Warteschlange hinzugefügt', next: 'Wird als Nächstes gespielt' };

async function playItem(item, mode = 'play') {
  try {
    if (item.uri) {                                 // Flow, Stimmungen, Radios
      await cmd('playlist', URI_PLAY_CMD[mode], item.uri, item.title || '');
    } else if (item.type === 'track') {
      await kd('play', { src: 'ids', ids: item.id, mode }, { fresh: true });
    } else {
      const src = item.type === 'mix' ? item.kind : PLAYABLE_TYPES.has(item.type) ? item.type : null;
      if (!src) return;
      await kd('play', { src, id: item.id, mode }, { fresh: true });
    }
    toast(PLAY_TOAST[mode]);
    poll(true);
  } catch (e) { toast('Fehler: ' + e.message); }
}

// ctx: { src, id } oder { ids: [...] }
async function playContext(ctx, index = 0, shuffle = false) {
  try {
    if (shuffle !== null) await cmd('playlist', 'shuffle', shuffle ? 1 : 0);
    const p = ctx.ids ? { src: 'ids', ids: ctx.ids.join(',') } : { src: ctx.src, id: ctx.id };
    await kd('play', { ...p, index: shuffle ? 0 : index, mode: 'play' }, { fresh: true });
    poll(true);
  } catch (e) { toast('Fehler: ' + e.message); }
}

async function toggleLike(type, id, btn) {
  const set = S.likes[type];
  const liked = set.has(String(id));
  try {
    await kd('like', { type, id, action: liked ? 'remove' : 'add' }, { fresh: true });
    liked ? set.delete(String(id)) : set.add(String(id));
    invalidate('favorites|type:' + type + 's');
    toast(liked ? 'Aus deiner Bibliothek entfernt' : 'Zu deiner Bibliothek hinzugefügt');
    document.querySelectorAll(`[data-like="${type}:${id}"]`).forEach(b => setLikeBtn(b, !liked));
    if (btn) setLikeBtn(btn, !liked);
  } catch (e) { toast('Fehler: ' + e.message); }
}
function setLikeBtn(btn, liked) {
  btn.replaceChildren(icon(liked ? 'heartFill' : 'heart'));
  btn.classList.toggle('liked', liked);
}
function likeBtn(type, id) {
  const b = h('button', { class: 'icon-btn', 'data-like': `${type}:${id}`, 'aria-label': 'Gefällt mir',
    onclick: e => { e.stopPropagation(); toggleLike(type, id, b); } });
  setLikeBtn(b, S.likes[type].has(String(id)));
  return b;
}
function loadLikes() {
  for (const [type, key] of [['track', 'tracks'], ['album', 'albums'], ['artist', 'artists']]) {
    kd('favorites', { type: key }).then(list => { S.likes[type] = new Set((list || []).map(x => String(x.id))); }).catch(() => {});
  }
}

// ------------------------------------------------------------------ Bottom-Sheet
function openSheet(content) {
  const sheet = $('#sheet'), bd = $('#sheet-backdrop');
  sheet.replaceChildren(h('div', { class: 'grip' }), content);
  sheet.hidden = false; bd.hidden = false;
}
function closeSheet() {
  $('#sheet').hidden = true; $('#sheet-backdrop').hidden = true;
}
const sheetItem = (ic, label, fn, sub, cls) => h('button', { class: 'item' + (cls ? ' ' + cls : ''), onclick: () => { closeSheet(); fn(); } },
  icon(ic), h('div', null, h('div', null, label), sub ? h('div', { class: 'sub' }, sub) : null));

function itemMenu(item, extra = []) {
  const title = item.title || item.name;
  const sub = ['track', 'album'].includes(item.type) ? item.artist?.name
    : item.type === 'episode' ? item.podcast?.title
    : item.type === 'podcast' ? 'Podcast' : item.subtitle;
  const rows = [
    sheetItem('play', 'Abspielen', () => playItem(item)),
    sheetItem('playNext', 'Als Nächstes spielen', () => playItem(item, 'next')),
    sheetItem('add', 'Zur Warteschlange hinzufügen', () => playItem(item, 'add')),
  ];
  if (['track', 'album', 'artist'].includes(item.type)) {
    const liked = S.likes[item.type].has(String(item.id));
    rows.push(sheetItem(liked ? 'heartFill' : 'heart', liked ? 'Aus Bibliothek entfernen' : 'Zur Bibliothek hinzufügen', () => toggleLike(item.type, item.id)));
  }
  if (item.type === 'episode' && item.podcast?.id) rows.push(sheetItem('podcast', 'Zum Podcast', () => go(`#/podcast/${item.podcast.id}`)));
  if (item.type === 'track' && item.album?.id) rows.push(sheetItem('album', 'Zum Album', () => go(`#/album/${item.album.id}`)));
  const artistId = item.type === 'artist' ? item.id : item.artist?.id;
  if (artistId && item.type !== 'artist') rows.push(sheetItem('person', 'Zum Künstler', () => go(`#/artist/${artistId}`)));
  if (artistId) rows.push(sheetItem('radio', 'Künstler-Radio', () => playItem({ uri: `deezer://artist/${artistId}/radio.dzr`, title: (item.artist?.name || item.name) + ' Radio' })));
  rows.push(...extra);
  openSheet(h('div', null,
    h('div', { class: 'sheet-head' }, img(item.cover), h('div', { style: 'min-width:0' }, h('div', { class: 'tt' }, title), h('div', { class: 'ss' }, sub || ''))),
    rows));
}

// ------------------------------------------------------------------ Bausteine
function card(item, opts = {}) {
  const type = item.type;
  const title = item.title || item.name || '';
  let sub = opts.sub ?? item.subtitle ?? '';
  if (!sub) {
    if (type === 'album') sub = [item.artist?.name, item.year].filter(Boolean).join(' · ');
    else if (type === 'playlist') sub = item.creator ? 'von ' + item.creator : (item.nb_tracks ? item.nb_tracks + ' Titel' : 'Playlist');
    else if (type === 'artist') sub = item.fans ? fmtNum(item.fans) + ' Fans' : 'Künstler';
    else if (type === 'radio') sub = 'Radio';
    else if (type === 'podcast') sub = [LANGUAGE_NAME[item.language], item.fans ? fmtNum(item.fans) + ' Fans' : null].filter(Boolean).join(' · ') || 'Podcast';
    else if (type === 'track') sub = item.artist?.name || '';
  }
  const fab = playFab(item);
  const el = h('div', { class: 'card ' + type, onclick: () => openItem(item),
      oncontextmenu: e => { e.preventDefault(); itemMenu(item); } },
    h('div', { class: 'art' }, img(item.cover || item.image), type !== 'artist' ? fab : null),
    h('div', { class: 't' }, title),
    sub ? h('div', { class: 's' }, sub) : null);
  longPress(el, () => itemMenu(item));
  return el;
}
const playFab = item => h('button', { class: 'play-fab', 'aria-label': 'Abspielen', onclick: e => { e.stopPropagation(); playItem(item); } }, icon('play'));
function openItem(item) {
  const href = routeFor(item);
  href ? go(href, item) : playItem(item);
}
function routeFor(item) {
  switch (item.type) {
    case 'album': return `#/album/${item.id}`;
    case 'artist': return `#/artist/${item.id}`;
    case 'playlist': return `#/playlist/${item.id}`;
    case 'mix': return `#/mix/${item.kind}/${item.id}`;
    case 'podcast': return `#/podcast/${item.id}`;
    default: return null;
  }
}
function longPress(el, fn) {
  let t;
  el.addEventListener('touchstart', () => { t = setTimeout(() => { t = null; fn(); }, 500); }, { passive: true });
  ['touchend', 'touchmove', 'touchcancel'].forEach(ev => el.addEventListener(ev, () => clearTimeout(t), { passive: true }));
}

function trackRow(track, i, ctx, opts = {}) {
  const current = isCurrent(track.id);
  const menu = opts.menu || (() => itemMenu(track));
  const row = h('div', { class: 'track' + (current ? ' current' : ''), 'data-track': track.id,
      onclick: () => opts.onclick ? opts.onclick() : playContext(ctx, i, null) },
    opts.numbered ? h('div', { class: 'num' }, current ? eq() : String(opts.num ?? i + 1)) : img(track.cover, 'cover'),
    h('div', { class: 'meta' },
      h('div', { class: 'tt' }, !opts.numbered && current ? eq() : null, track.title),
      h('div', { class: 'ss' }, track.explicit ? h('span', { class: 'explicit' }, 'E') : null,
        [track.artist?.name, opts.showAlbum ? track.album?.title : null].filter(Boolean).join(' · '))),
    S.likes.track.has(String(track.id)) ? icon('heartFill', 'heart') : null,
    opts.duration !== false && track.duration ? h('div', { class: 'dur' }, fmtTime(track.duration)) : null,
    h('button', { class: 'icon-btn more', 'aria-label': 'Mehr', onclick: e => { e.stopPropagation(); menu(); } }, icon('more')));
  longPress(row, menu);
  return row;
}
const eq = () => h('span', { class: 'eq' }, h('i'), h('i'), h('i'));
function isCurrent(id, type = 'track') {
  const cur = currentTrack();
  return !!cur?.id && cur.type === type && String(cur.id) === String(id);
}

// Folgen spielen einzeln (wie in der Deezer-App), nicht als Liste ab dieser Folge
function episodeRow(ep, { showPodcast = false } = {}) {
  const current = isCurrent(ep.id, 'episode');
  const menu = () => itemMenu(ep);
  const row = h('div', { class: 'track episode' + (current ? ' current' : ''), 'data-track': ep.id, 'data-type': 'episode', onclick: () => playItem(ep) },
    img(ep.cover, 'cover'),
    h('div', { class: 'meta' },
      h('div', { class: 'tt' }, current ? eq() : null, ep.title),
      h('div', { class: 'ss' }, [showPodcast ? ep.podcast?.title : null, fmtDate(ep.date), ep.duration ? fmtLong(ep.duration) : null].filter(Boolean).join(' · ')),
      ep.description ? h('div', { class: 'desc' }, ep.description) : null),
    h('button', { class: 'icon-btn more', 'aria-label': 'Mehr', onclick: e => { e.stopPropagation(); menu(); } }, icon('more')));
  longPress(row, menu);
  return row;
}

function section(title, body, more) {
  return h('section', { class: 'section' },
    h('div', { class: 'section-head' }, h('h2', null, title), more), body);
}
const carousel = (items, opts) => h('div', { class: 'carousel' }, items.map(i => card(i, opts)));
const skeletonRow = n => h('div', { class: 'carousel' }, Array.from({ length: n }, () => h('div', null, h('div', { class: 'skel skel-card' }), h('div', { class: 'skel skel-line' }))));

// Lädt asynchron in einen Platzhalter
function lazy(placeholder, loader) {
  const slot = h('div', null, placeholder);
  loader().then(node => slot.replaceChildren(...[].concat(node || []).flat(Infinity).filter(Boolean))).catch(e => slot.replaceChildren(errorView(e)));
  return slot;
}

const loading = () => h('div', { class: 'empty' }, 'Lade …');
const totalDuration = tracks => tracks.reduce((s, t) => s + (t.duration || 0), 0);
const playButtons = ctx => [
  h('button', { class: 'btn primary', onclick: () => playContext(ctx, 0, false) }, icon('play'), 'Abspielen'),
  h('button', { class: 'btn', onclick: () => playContext(ctx, 0, true) }, icon('shuffle'), 'Zufall'),
];

// ------------------------------------------------------------------ Seiten
const PAGES = {};

PAGES.home = (q = '', type = 'all') => {
  setTitle('');

  const hero = h('div', { class: 'flow-hero', onclick: () => playItem({ uri: 'deezer://user.flow', title: 'Flow' }) },
    h('div', { class: 'eyebrow' }, 'Dein Flow'),
    h('h2', null, 'Flow'),
    h('p', null, 'Endlose Musik, abgestimmt auf dich'),
    h('button', { class: 'btn round', 'aria-label': 'Flow abspielen' }, icon('play')));

  const content = [
    hero,
    lazy(h('div', null), async () => {
      const f = await kd('flows', {}, { ttl: 3600 });
      const colors = ['#ff7a59', '#7b5cff', '#2bb3ff', '#ff4f8b', '#1fbf8f', '#ffb36b'];
      const tile = (m, i) => h('div', { class: 'mood', style: `background:${colors[i % colors.length]}`, onclick: () => playItem(m) },
        moodImg(m.image), h('span', null, m.title));
      return [
        section('Stimmungen', h('div', { class: 'moods' }, f.moods.map(tile))),
        section('Flow nach Genre', h('div', { class: 'chips' }, f.genres.map(g => h('button', { class: 'chip', onclick: () => playItem(g) }, icon('flow'), g.title)))),
      ];
    }),
    lazy(skeletonRow(4), async () => {
      const home = await kd('home', {}, { ttl: 900 });
      return (home.sections || []).map(s => section(s.title, carousel(s.items)));
    }),
    lazy(skeletonRow(4), async () => {
      const ch = await kd('chart', {}, { ttl: 1800 });
      const top = (ch.tracks || []).slice(0, 5);
      return [
        section('Charts', h('div', { class: 'tracks' }, top.map((t, i) => trackRow(t, i, { ids: ch.tracks.map(x => x.id) }, { numbered: true }))),
          h('a', { href: '#/chart' }, 'Alle anzeigen')),
        ch.albums?.length ? section('Top-Alben', carousel(ch.albums)) : null,
      ];
    }),
    lazy(skeletonRow(4), async () => {
      const rel = await kd('releases', {}, { ttl: 3600 });
      return rel?.length ? section('Neuerscheinungen', carousel(rel)) : null;
    }),
    lazy(skeletonRow(4), async () => {
      const r = await kd('radios', {}, { ttl: 3600 });
      return r?.length ? section('Radios', carousel(r)) : null;
    }),
  ];
  const { box, filters, results } = searchPanel({ path: 'home', q, type, idle: () => content });
  return h('div', { class: 'page' }, box, filters, results);
};

PAGES.chart = () => {
  setTitle('Charts', true);
  return h('div', { class: 'page' }, lazy(loading(), async () => {
    const ch = await kd('chart', {}, { ttl: 1800 });
    const ids = ch.tracks.map(t => t.id);
    return [
      h('div', { class: 'btn-row' }, playButtons({ ids })),
      h('div', { class: 'tracks' }, ch.tracks.map((t, i) => trackRow(t, i, { ids }, { numbered: true }))),
      ch.albums?.length ? section('Alben', carousel(ch.albums)) : null,
      ch.playlists?.length ? section('Playlists', carousel(ch.playlists)) : null,
      ch.artists?.length ? section('Künstler', carousel(ch.artists)) : null,
    ];
  }));
};

PAGES.search = (q = '', type = 'all') => {
  setTitle('');
  const { box, filters, results, input } = searchPanel({ path: 'search', q, type, idle: () => [recent()], alwaysChips: true });
  function recent() {
    const list = store.get('recent', []);
    if (!list.length) return h('div', { class: 'empty' }, h('h3', null, 'Was möchtest du hören?'), 'Suche nach Titeln, Künstlern, Alben und Playlists.');
    return h('div', null, h('div', { class: 'label' }, 'Zuletzt gesucht'),
      h('div', { class: 'recent' }, list.map(t => h('button', { class: 'chip', onclick: () => { input.value = t; input.dispatchEvent(new Event('search')); } }, t))));
  }
  setTimeout(() => { if (!q) input.focus(); }, 50);
  return h('div', { class: 'page' }, box, filters, results);
};

const SEARCH_TYPES = [['all', 'Alle'], ['track', 'Titel'], ['album', 'Alben'], ['artist', 'Künstler'], ['playlist', 'Playlists'], ['podcast', 'Podcasts'], ['episode', 'Folgen']];
const LANGUAGES = [['de', 'Deutsch'], ['en', 'Englisch'], ['fr', 'Französisch'], ['it', 'Italienisch'], ['es', 'Spanisch'], ['nl', 'Niederländisch'], ['pt', 'Portugiesisch']];
const LANGUAGE_NAME = Object.fromEntries(LANGUAGES);

// Filter der erweiterten Suche. Sie gelten für die ganze Sitzung, auf der Start- und der Suchseite.
// Künstler und Titel sucht Deezer selbst, alle anderen filtern hier die (bis zu 100) Treffer.
const EMPTY_FILTER = { artist: '', track: '', album: '', language: '', minMinutes: '', maxMinutes: '', hideExplicit: false };
const searchFilter = { ...EMPTY_FILTER };
const filterActive = () => Object.values(searchFilter).some(Boolean);

function filterResults(r) {
  const f = searchFilter;
  const has = (text, part) => !part || normalize(text).includes(normalize(part));
  const min = (Number(f.minMinutes) || 0) * 60, max = (Number(f.maxMinutes) || Infinity) * 60;
  const timed = x => (!f.minMinutes && !f.maxMinutes) || (x.duration >= min && x.duration <= max);
  const clean = x => !f.hideExplicit || !x.explicit;
  const spoken = x => !f.language || (x.language || guessLanguage(`${x.title} ${x.description || ''}`)) === f.language;
  const keep = {
    track: t => clean(t) && timed(t) && has(t.album?.title, f.album),
    album: a => clean(a) && has(a.artist?.name, f.artist) && has(a.title, f.album),
    artist: a => has(a.name, f.artist),
    podcast: p => clean(p) && spoken(p),
    episode: e => timed(e) && spoken(e),
  };
  let hidden = 0;
  const out = {};
  for (const [type, items] of Object.entries(r)) {
    out[type] = keep[type] ? items.filter(keep[type]) : items;
    hidden += items.length - out[type].length;
  }
  return { results: out, hidden };
}

function filterPanel(onChange, onReset) {
  const f = searchFilter;
  const field = (key, label, attrs = {}) => {
    const input = h('input', { class: 'field', value: f[key], placeholder: label, 'aria-label': label, autocomplete: 'off', ...attrs });
    input.addEventListener('input', () => { f[key] = input.value.trim(); onChange(); });
    return input;
  };
  const minutes = (key, label) => field(key, label, { type: 'number', min: 0, inputmode: 'numeric' });
  const language = h('select', { class: 'field', 'aria-label': 'Sprache' },
    h('option', { value: '' }, 'Alle Sprachen'),
    LANGUAGES.map(([code, name]) => h('option', { value: code, selected: f.language === code }, name)));
  language.addEventListener('change', () => { f.language = language.value; onChange(); });
  const explicit = h('input', { type: 'checkbox', checked: f.hideExplicit });
  explicit.addEventListener('change', () => { f.hideExplicit = explicit.checked; onChange(); });

  return h('div', { class: 'filters' },
    h('div', { class: 'filter-group' }, h('div', { class: 'label' }, 'Musik'),
      h('div', { class: 'filter-row' }, field('artist', 'Künstler'), field('track', 'Titel'), field('album', 'Album'))),
    h('div', { class: 'filter-group' }, h('div', { class: 'label' }, 'Sprache (Podcasts und Folgen)'),
      h('div', { class: 'filter-row' }, language)),
    h('div', { class: 'filter-group' }, h('div', { class: 'label' }, 'Dauer in Minuten (Titel und Folgen)'),
      h('div', { class: 'filter-row' }, minutes('minMinutes', 'von'), minutes('maxMinutes', 'bis'))),
    h('div', { class: 'filter-row' },
      h('label', { class: 'check' }, explicit, 'Explizite Inhalte ausblenden'),
      h('span', { class: 'spacer' }),
      h('button', { class: 'btn', onclick: onReset }, 'Zurücksetzen')));
}

// Suchfeld mit Ergebnissen für die Seite #/<path>. Bei leerem Feld zeigt es idle().
function searchPanel({ path, q, type, idle, alwaysChips = false }) {
  const results = h('div', { class: 'search-results' });
  const input = h('input', { type: 'search', placeholder: 'Titel, Künstler, Alben, Podcasts …', value: q, autocomplete: 'off', enterkeyhint: 'search' });
  const filterBtn = h('button', { class: 'chip filter-chip', onclick: () => { filters.hidden = !filters.hidden; } }, icon('tune'), 'Filter');
  const chips = h('div', { class: 'chips' },
    filterBtn,
    SEARCH_TYPES.map(([k, label]) => h('button', { class: 'chip' + (k === type ? ' active' : ''), 'data-type': k, onclick: () => showType(k) }, label)));
  const box = h('div', { class: 'searchbox' },
    h('div', { class: 'search-row' }, h('label', null, icon('search'), input), playerChip()), chips);
  const showChips = visible => { chips.hidden = !visible; box.classList.toggle('has-chips', visible); };
  showChips(alwaysChips || !!q);
  const filters = h('div', { class: 'filter-box', hidden: true });
  const renderFilters = () => filters.replaceChildren(filterPanel(debounce(run, SEARCH_DEBOUNCE_MS), () => {
    Object.assign(searchFilter, EMPTY_FILTER);
    renderFilters();
    run();
  }));
  renderFilters();

  function showType(k) {
    type = k;
    chips.querySelectorAll('.chip[data-type]').forEach(c => c.classList.toggle('active', c.dataset.type === k));
    window.scrollTo(0, 0);
    run();
  }
  function remember() {
    const term = input.value.trim();
    if (term) store.set('recent', [term, ...store.get('recent', []).filter(x => x !== term)].slice(0, 10));
  }

  let seq = 0, showsResults = false;
  async function run() {
    const term = input.value.trim();
    const { artist, track } = searchFilter;
    history.replaceState(history.state, '', `#/${path}${term ? '?q=' + encodeURIComponent(term) + '&type=' + type : ''}`);
    showChips(alwaysChips || !!term || filterActive());
    filterBtn.classList.toggle('on', filterActive());
    const my = ++seq;
    if (!term && !artist && !track) {
      showsResults = false;
      results.classList.remove('busy');
      results.replaceChildren(...idle());
      return;
    }
    // Alte Treffer bleiben bis zur Antwort sichtbar, statt kurz zu verschwinden
    if (showsResults) results.classList.add('busy');
    else results.replaceChildren(h('div', { class: 'empty' }, 'Suche …'));
    try {
      const r = await kd('search', { q: term, type, artist, track, wide: filterActive() ? 1 : null }, { ttl: 600 });
      if (my !== seq) return;
      results.replaceChildren(renderSearch(r, type, term || artist || track, showType));
      showsResults = true;
    } catch (e) {
      if (my !== seq) return;
      results.replaceChildren(errorView(e));
      showsResults = false;
    } finally {
      if (my === seq) results.classList.remove('busy');
    }
  }

  input.addEventListener('input', debounce(run, SEARCH_DEBOUNCE_MS));
  input.addEventListener('search', run);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { input.blur(); remember(); run(); } });
  results.addEventListener('click', remember, true);
  q ? run() : results.replaceChildren(...idle());

  return { box, filters, results, input };
}

// Fülltwörter je Sprache, ohne Akzente wie nach normalize()
const STOPWORDS = Object.fromEntries(Object.entries({
  de: 'und der die das ist nicht mit von zu den für auf sich auch wir ich ein eine es im dem wie aber oder über',
  en: 'the and is of to in that it for with you on this are was be we have what about your how our',
  fr: 'le la les et est des une un du dans pour que qui sur pas avec nous vous ce au sont plus',
  it: 'il che di e un una per non sono con del della gli come anche questo nel alla si',
  es: 'el los las de que y en un una es por con para no se del como su al lo más',
  nl: 'het een en van is dat niet op te zijn met voor ook maar je wij er bij naar',
  pt: 'o os as de que e do da em um uma para com não por se na no mais dos',
}).map(([lang, words]) => [lang, new Set(normalize(words).split(' '))]));

// Schätzt die Sprache eines Textes über Füllwörter. Für Folgen, deren Podcast Deezer nicht mitliefert.
// null, wenn der Text zu kurz oder nicht eindeutig ist.
function guessLanguage(text) {
  const words = normalize(text).split(' ');
  const [[lang, best], [, second]] = Object.entries(STOPWORDS)
    .map(([l, set]) => [l, words.filter(w => set.has(w)).length])
    .sort((a, b) => b[1] - a[1]);
  return best >= 3 && best >= second * 1.5 ? lang : null;
}

function normalize(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

// Bester Treffer. Deezer sortiert Künstler zuverlässig, deshalb zählt nur der erste (der „Hauptkünstler“).
// Punkte: exakter Name 3, Namensanfang 2, Teilwort 1, +1 für alles vom Hauptkünstler.
// Bei Gleichstand gewinnt Künstler vor Titel vor Album, jeweils in Deezers Reihenfolge.
// Playlists nur als letzte Wahl: gleichnamige Nutzer-Playlists sind fast immer zufällig.
function topResult(r, term) {
  const q = normalize(term);
  const lead = r.artist?.[0];
  const score = (item, name) => {
    const n = normalize(name);
    const m = !n ? 0 : n === q ? 3 : n.startsWith(q) ? 2 : n.includes(q) ? 1 : 0;
    const byLead = lead && (item.type === 'artist' ? item.id : item.artist?.id) === lead.id;
    return m && m + (byLead ? 1 : 0);
  };
  const candidates = [lead, ...(r.track || []).slice(0, 3), ...(r.album || []).slice(0, 3), ...(r.podcast || []).slice(0, 1)].filter(Boolean);
  let best = null, bestScore = 0;
  for (const c of candidates) {
    const s = score(c, c.name || c.title);
    if (s > bestScore) { best = c; bestScore = s; }
  }
  return best || r.track?.[0] || lead || r.album?.[0] || r.playlist?.[0] || null;
}

const TYPE_LABEL = { artist: 'Künstler', album: 'Album', track: 'Titel', playlist: 'Playlist', podcast: 'Podcast' };
function topCard(item) {
  const by = item.type === 'playlist' ? item.creator : item.type === 'podcast' ? LANGUAGE_NAME[item.language] : item.artist?.name;
  const el = h('div', { class: 'top-hit top-' + item.type, onclick: () => openItem(item),
      oncontextmenu: e => { e.preventDefault(); itemMenu(item); } },
    img(item.cover, 'cover'),
    h('div', { class: 't' }, item.title || item.name),
    h('div', { class: 's' }, [TYPE_LABEL[item.type], by].filter(Boolean).join(' · ')),
    playFab(item));
  longPress(el, () => itemMenu(item));
  return el;
}

function renderSearch(raw, type, term, showType) {
  const { results: r, hidden } = filterResults(raw);
  const tracks = r.track || [], albums = r.album || [], artists = r.artist || [], playlists = r.playlist || [];
  const podcasts = r.podcast || [], episodes = r.episode || [];
  const note = hidden ? h('div', { class: 'filter-note' }, `${hidden} Treffer durch Filter ausgeblendet`) : null;
  if (![tracks, albums, artists, playlists, podcasts, episodes].some(l => l.length))
    return h('div', null, note, h('div', { class: 'empty' }, h('h3', null, 'Nichts gefunden'),
      filterActive() ? 'Lockere die Filter oder versuch einen anderen Suchbegriff.' : 'Versuch es mit einem anderen Suchbegriff.'));
  const ids = tracks.map(t => t.id);
  if (type === 'track') return h('div', null, note, h('div', { class: 'tracks' }, tracks.map((t, i) => trackRow(t, i, { ids }, { showAlbum: true }))));
  if (type === 'episode') return h('div', null, note, h('div', { class: 'tracks' }, episodes.map(e => episodeRow(e, { showPodcast: true }))));
  if (type !== 'all') return h('div', null, note, h('div', { class: 'grid', style: 'margin-top:8px' }, [...albums, ...artists, ...playlists, ...podcasts].map(i => card(i))));
  const top = topResult(r, term);
  const showAll = k => h('button', { onclick: () => showType(k) }, 'Alle anzeigen');
  return h('div', null,
    note,
    h('div', { class: 'top-row' },
      top ? section('Top-Ergebnis', topCard(top)) : null,
      tracks.length ? section('Titel', h('div', { class: 'tracks' }, tracks.slice(0, 6).map((t, i) => trackRow(t, i, { ids }))), showAll('track')) : null),
    artists.length ? section('Künstler', carousel(artists), showAll('artist')) : null,
    albums.length ? section('Alben', carousel(albums), showAll('album')) : null,
    playlists.length ? section('Playlists', carousel(playlists), showAll('playlist')) : null,
    podcasts.length ? section('Podcasts', carousel(podcasts), showAll('podcast')) : null);
}

PAGES.library = (tab = 'tracks') => {
  setTitle('Bibliothek');
  const tabs = [['tracks', 'Titel'], ['albums', 'Alben'], ['artists', 'Künstler'], ['playlists', 'Playlists'], ['history', 'Verlauf']];
  const body = h('div');
  const filter = h('input', { class: 'filter', type: 'search', placeholder: 'In der Bibliothek filtern' });
  let data = [];

  const bar = h('div', { class: 'tabs' }, tabs.map(([k, label]) => h('button', { class: 'chip' + (k === tab ? ' active' : ''), 'data-tab': k,
    onclick: () => { tab = k; history.replaceState(history.state, '', '#/library/' + k); bar.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.tab === k)); filter.value = ''; load(); } }, label)));

  function render() {
    const f = filter.value.trim().toLowerCase();
    const list = f ? data.filter(x => [x.title, x.name, x.artist?.name, x.album?.title, x.creator].filter(Boolean).join(' ').toLowerCase().includes(f)) : data;
    if (!data.length) { body.replaceChildren(h('div', { class: 'empty' }, h('h3', null, 'Noch leer'), 'Markiere Titel, Alben oder Künstler mit dem Herz.')); return; }
    if (tab === 'tracks' || tab === 'history') {
      const ids = list.map(t => t.id);
      const ctx = f ? { ids } : tab === 'history' ? { src: 'history' } : { src: 'favtracks' };
      body.replaceChildren(
        h('div', { class: 'btn-row' }, playButtons(ctx),
          h('span', { class: 'spacer' }), h('span', { class: 'muted' }, list.length + ' Titel')),
        h('div', { class: 'tracks' }, list.slice(0, LIBRARY_RENDER_LIMIT).map((t, i) => trackRow(t, i, ctx, { showAlbum: true }))));
    } else {
      body.replaceChildren(h('div', { class: 'grid' }, list.map(i => card(i))));
    }
  }
  async function load(fresh = false) {
    body.replaceChildren(loading());
    try {
      data = tab === 'history' ? await kd('history', {}, { ttl: 60, fresh }) : await kd('favorites', { type: tab, refresh: fresh ? 1 : null }, { ttl: 300, fresh });
      data = data || [];
      const likeType = tab.replace(/s$/, '');
      if (likeType in S.likes) S.likes[likeType] = new Set(data.map(x => String(x.id)));
      render();
    } catch (e) { body.replaceChildren(errorView(e)); }
  }
  filter.addEventListener('input', debounce(render, 150));
  load();
  return h('div', { class: 'page library' }, bar, filter, body);
};

function detailHero({ cover, title, sub, kind, buttons }) {
  return h('div', { class: 'detail-hero ' + (kind || '') },
    h('div', { class: 'bg', style: cover ? `background-image:url("${cover}")` : '' }),
    h('div', { class: 'art' }, img(cover)),
    h('div', { class: 'info' }, h('h2', null, title), h('div', { class: 'sub' }, sub), h('div', { class: 'btn-row' }, buttons)));
}
const moreBtn = fn => h('button', { class: 'icon-btn', 'aria-label': 'Mehr', onclick: fn }, icon('more'));

PAGES.album = id => {
  setTitle('', true);
  return h('div', { class: 'page' }, lazy(loading(), async () => {
    const { album, tracks } = await kd('album', { id }, { ttl: 3600 });
    setTitle(album.title, true);
    const ctx = { src: 'album', id };
    const total = totalDuration(tracks);
    return [
      detailHero({
        cover: album.cover, title: album.title,
        sub: [album.artist?.id ? h('a', { href: `#/artist/${album.artist.id}` }, album.artist.name) : album.artist?.name,
          ' · ', [album.year, `${tracks.length} Titel`, fmtLong(total)].filter(Boolean).join(' · ')],
        buttons: [
          ...playButtons(ctx),
          likeBtn('album', album.id),
          moreBtn(() => itemMenu(album))],
      }),
      h('div', { class: 'tracks', style: 'margin-top:10px' }, tracks.map((t, i) => trackRow(t, i, ctx, { numbered: true }))),
      album.date ? h('p', { class: 'muted', style: 'font-size:13px;margin-top:18px' }, new Date(album.date).toLocaleDateString('de-CH', { dateStyle: 'long' })) : null,
    ];
  }));
};

PAGES.artist = id => {
  setTitle('', true);
  return h('div', { class: 'page' }, lazy(loading(), async () => {
    const d = await kd('artist', { id }, { ttl: 3600 });
    const a = d.artist || {};
    setTitle(a.name, true);
    const ctx = { src: 'artist', id };
    let showAll = false;
    const topBox = h('div', { class: 'tracks' });
    const renderTop = () => topBox.replaceChildren(...(showAll ? d.top : d.top.slice(0, 5)).map((t, i) => trackRow(t, i, ctx, { numbered: true })));
    renderTop();
    const albums = d.albums.filter(x => x.record !== 'single' && x.record !== 'ep');
    const singles = d.albums.filter(x => x.record === 'single' || x.record === 'ep');
    return [
      detailHero({
        cover: a.cover, title: a.name, kind: 'artist',
        sub: a.fans ? fmtNum(a.fans) + ' Fans' : '',
        buttons: [
          h('button', { class: 'btn primary', onclick: () => playContext(ctx, 0, false) }, icon('play'), 'Top-Titel'),
          h('button', { class: 'btn', onclick: () => playItem({ uri: `deezer://artist/${id}/radio.dzr`, title: a.name + ' Radio' }) }, icon('radio'), 'Radio'),
          likeBtn('artist', id)],
      }),
      d.top.length ? section('Beliebt', topBox, d.top.length > 5 ? h('button', { onclick: e => { showAll = !showAll; e.target.textContent = showAll ? 'Weniger' : 'Mehr'; renderTop(); } }, 'Mehr') : null) : null,
      albums.length ? section('Alben', carousel(albums, { sub: '' })) : null,
      singles.length ? section('Singles & EPs', carousel(singles)) : null,
      d.related.length ? section('Ähnliche Künstler', carousel(d.related)) : null,
    ];
  }));
};

PAGES.playlist = id => {
  setTitle('', true);
  return h('div', { class: 'page' }, lazy(loading(), async () => {
    const { playlist: p, tracks } = await kd('playlist', { id }, { ttl: 600 });
    setTitle(p.title, true);
    const ctx = { src: 'playlist', id };
    const total = totalDuration(tracks);
    return [
      detailHero({
        cover: p.cover, title: p.title,
        sub: [p.creator ? 'von ' + p.creator : null, `${tracks.length} Titel`, fmtLong(total)].filter(Boolean).join(' · '),
        buttons: [...playButtons(ctx), moreBtn(() => itemMenu(p))],
      }),
      h('div', { class: 'tracks', style: 'margin-top:10px' }, tracks.map((t, i) => trackRow(t, i, ctx, { showAlbum: true }))),
    ];
  }));
};

PAGES.mix = (kind, id) => {
  const meta = (history.state && history.state.item) || {};
  setTitle(meta.title || 'Mix', true);
  return h('div', { class: 'page' }, lazy(loading(), async () => {
    const { tracks } = await kd('mix', { kind, id }, { ttl: 600 });
    const ctx = { src: kind, id };
    return [
      detailHero({
        cover: meta.cover || tracks[0]?.cover, title: meta.title || 'Mix', sub: meta.subtitle || `${tracks.length} Titel`,
        buttons: playButtons(ctx),
      }),
      h('div', { class: 'tracks', style: 'margin-top:10px' }, tracks.map((t, i) => trackRow(t, i, ctx, { showAlbum: true }))),
    ];
  }));
};

PAGES.podcast = id => {
  const meta = history.state?.item || {};
  setTitle(meta.title || '', true);
  return h('div', { class: 'page' }, lazy(loading(), async () => {
    const { podcast: p, episodes } = await kd('podcast', { id }, { ttl: 900 });
    setTitle(p.title, true);
    return [
      detailHero({
        cover: p.cover || meta.cover, title: p.title,
        sub: [p.fans ? fmtNum(p.fans) + ' Fans' : null, `${episodes.length} Folgen`].filter(Boolean).join(' · '),
        buttons: [
          episodes.length ? h('button', { class: 'btn primary', onclick: () => playItem(episodes[0]) }, icon('play'), 'Neueste Folge') : null,
          moreBtn(() => itemMenu(p))],
      }),
      p.description ? h('p', { class: 'muted podcast-desc' }, p.description) : null,
      h('div', { class: 'tracks', style: 'margin-top:10px' }, episodes.map(e => episodeRow(e))),
    ];
  }));
};

PAGES.queue = () => {
  setTitle('Warteschlange');
  const box = h('div');
  const page = h('div', { class: 'page' }, box);
  page._refresh = () => renderQueue(box);
  renderQueue(box);
  loadQueue(true);
  return page;
};

function renderQueue(box) {
  const q = S.queue;
  const cur = Number(S.status?.playlist_cur_index ?? -1);
  if (!q.length) {
    box.replaceChildren(h('div', { class: 'empty' }, h('h3', null, 'Die Warteschlange ist leer'), 'Spiel etwas ab oder füge Titel mit „Zur Warteschlange“ hinzu.'));
    return;
  }
  const edit = (...c) => cmd(...c).then(() => loadQueue(true));
  const row = (t, i) => trackRow(t, i, null, {
    onclick: () => control('playlist', 'index', i),
    menu: () => openSheet(h('div', null,
      h('div', { class: 'sheet-head' }, img(t.cover), h('div', null, h('div', { class: 'tt' }, t.title), h('div', { class: 'ss' }, t.artist?.name || ''))),
      sheetItem('play', 'Jetzt spielen', () => control('playlist', 'index', i)),
      i > cur + 1 ? sheetItem('playNext', 'Als Nächstes', () => edit('playlist', 'move', i, cur + 1)) : null,
      i > 0 ? sheetItem('up', 'Nach oben', () => edit('playlist', 'move', i, i - 1)) : null,
      i < q.length - 1 ? sheetItem('arrowDown', 'Nach unten', () => edit('playlist', 'move', i, i + 1)) : null,
      t.album?.id ? sheetItem('album', 'Zum Album', () => go(`#/album/${t.album.id}`)) : null,
      sheetItem('trash', 'Entfernen', () => edit('playlist', 'delete', i)))),
  });
  const upNext = q.slice(cur + 1);
  box.replaceChildren(...[
    h('div', { class: 'queue-head' }, h('h2', null, `${q.length} Titel`),
      h('button', { class: 'btn', onclick: () => { if (confirm('Warteschlange leeren?')) edit('playlist', 'clear'); } }, icon('trash'), 'Leeren')),
    cur >= 0 && q[cur] ? [h('div', { class: 'label' }, 'Läuft gerade'), h('div', { class: 'tracks' }, row(q[cur], cur))] : null,
    upNext.length ? [h('div', { class: 'label' }, 'Als Nächstes'), h('div', { class: 'tracks' }, upNext.map((t, k) => row(t, cur + 1 + k)))] : null,
    cur > 0 ? [h('div', { class: 'label' }, 'Bereits gespielt'), h('div', { class: 'tracks', style: 'opacity:.6' }, q.slice(0, cur).map((t, k) => row(t, k)))] : null,
  ].flat(Infinity).filter(Boolean));
}

// ------------------------------------------------------------------ Router
let currentPage = null;
const scrollPos = {};
let skipPop = false;
function go(hash, item) {
  const state = { item: item ? { title: item.title || item.name, subtitle: item.subtitle, cover: item.cover } : null };
  if (npOpen) {                       // Vollbild-Player liegt als eigener Verlaufseintrag oben: ersetzen
    closeNP(false, true);
    history.replaceState(state, '', hash);
  } else {
    if (location.hash === hash) return;
    history.pushState(state, '', hash);
  }
  route();
}
// Ohne Titel und Zurück-Knopf entfällt die Kopfzeile (Seiten mit Suchfeld, siehe searchPanel)
function setTitle(t, sub) {
  $('#title').textContent = t || '';
  $('#back').hidden = !sub;
  $('#topbar').hidden = !t && !sub;
}
function route() {
  closeSheet();
  const hash = location.hash || '#/home';
  const [path, qs] = hash.slice(2).split('?');
  const parts = path.split('/').map(decodeURIComponent);
  const params = new URLSearchParams(qs || '');
  const name = parts[0] || 'home';

  if (currentPage) scrollPos[currentPage.key] = window.scrollY;

  let page;
  switch (name) {
    case 'search': page = PAGES.search(params.get('q') || '', params.get('type') || 'all'); break;
    case 'library': page = PAGES.library(parts[1] || 'tracks'); break;
    case 'queue': page = PAGES.queue(); break;
    case 'chart': page = PAGES.chart(); break;
    case 'album': page = PAGES.album(parts[1]); break;
    case 'artist': page = PAGES.artist(parts[1]); break;
    case 'playlist': page = PAGES.playlist(parts[1]); break;
    case 'mix': page = PAGES.mix(parts[1], parts[2]); break;
    case 'podcast': page = PAGES.podcast(parts[1]); break;
    default: page = PAGES.home(params.get('q') || '', params.get('type') || 'all');
  }
  page.key = hash;
  currentPage = page;
  $('#view').replaceChildren(page);
  const tab = ['search', 'library', 'queue'].includes(name) ? name : 'home';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.dataset.tab === tab));
  requestAnimationFrame(() => window.scrollTo(0, scrollPos[hash] || 0));
}

// ------------------------------------------------------------------ Status & Player
const artUrl = t => {
  if (!t) return null;
  const a = t.artwork_url;
  if (a) return /^https?:/.test(a) ? a : '/' + a.replace(/^\//, '');
  if (t.coverid) return `/music/${t.coverid}/cover_300x300`;
  return null;
};
// deezer://<id>.<format> ist ein Titel, deezerpodcast://<id> eine Folge
function refFromUrl(u) {
  const m = /^deezer(podcast)?:\/\/(-?\d+)(?:\.|$)/.exec(u || '');
  return m ? { type: m[1] ? 'episode' : 'track', id: m[2] } : { type: 'track', id: null };
}
function normTrack(t) {
  const { type, id } = refFromUrl(t.url);
  return {
    type, id, title: t.title || t.remote_title || '', duration: Number(t.duration || 0),
    artist: { name: t.artist || t.trackartist || '' }, album: { title: t.album || '' }, cover: artUrl(t), url: t.url,
  };
}
function currentTrack() {
  const st = S.status;
  if (!st || !st.playlist_loop || !st.playlist_loop[0]) return null;
  const t = normTrack(st.playlist_loop[0]);
  if (st.remoteMeta) {
    t.title = st.remoteMeta.title || t.title;
    t.artist.name = st.remoteMeta.artist || t.artist.name;
    t.cover = artUrl(st.remoteMeta) || t.cover;
  }
  if (!t.id && S.live?.url === t.url && sameSong(S.live.track, t)) {
    t.id = S.live.track.id;
    t.artist.id = S.live.track.artist?.id;
    t.album = S.live.track.album || t.album;
  }
  return t;
}
const sameSong = (a, b) => a.title === b.title && (a.artist?.name || '') === (b.artist?.name || '');

// Flow und Radios stehen nur mit ihrer Stream-URL in der Warteschlange. Die ID des laufenden Titels
// (für „Gefällt mir“, Album, Künstler) kennt das Deezer-Plugin. Wechselt der Titel zwischen den beiden
// Abfragen, passt die Antwort nicht zur Anzeige und der nächste Poll fragt nochmals.
async function resolveLive() {
  const t = currentTrack();
  if (!t || t.id || !/^deezer:\/\/.+\.(flow|dzr)$/.test(t.url || '')) return;
  const { track } = await kd('playing', {}, { fresh: true });
  if (!track || !sameSong(track, t)) return;
  S.live = { url: t.url, track };
  refreshCurrentMarks();
  renderMini(); renderNP();
}
function elapsed() {
  const st = S.status;
  if (!st) return 0;
  let t = Number(st.time || 0);
  if (st.mode === 'play') t += (Date.now() - S.statusAt) / 1000;
  const d = Number(st.duration || 0);
  return d ? Math.min(t, d) : t;
}

let pollTimer, lastTrackKey = '';
async function poll(soon) {
  clearTimeout(pollTimer);
  if (soon) await new Promise(r => setTimeout(r, 350));
  if (!S.player) { pollTimer = setTimeout(poll, POLL_NO_PLAYER_MS); return; }
  try {
    const st = await cmd('status', '-', 1, STATUS_TAGS);
    S.status = st; S.statusAt = Date.now();
    const key = (st.playlist_cur_index ?? '') + '|' + (st.playlist_loop?.[0]?.url || '');
    if (key !== lastTrackKey) { lastTrackKey = key; refreshCurrentMarks(); }
    if (st.playlist_timestamp !== S.queueStamp) loadQueue();
    renderMini(); renderNP();
    resolveLive().catch(() => {});
  } catch {}
  pollTimer = setTimeout(poll, document.hidden ? POLL_HIDDEN_MS : POLL_MS);
}
async function loadQueue(force) {
  if (!S.player) return;
  if (!force && !currentPage?._refresh) { S.queueStamp = null; return; }
  try {
    const r = await cmd('status', 0, QUEUE_LIMIT, STATUS_TAGS);
    S.queue = (r.playlist_loop || []).map(normTrack);
    S.queueStamp = r.playlist_timestamp;
    S.status = { ...(S.status || {}), playlist_cur_index: r.playlist_cur_index };
    currentPage?._refresh?.();
  } catch {}
}
function refreshCurrentMarks() {
  document.querySelectorAll('.track').forEach(row => row.classList.toggle('current', isCurrent(row.dataset.track, row.dataset.type)));
  const hero = $('.flow-hero');
  if (hero) hero.classList.toggle('playing', S.status?.mode === 'play' && /\.flow$/.test(S.status?.playlist_loop?.[0]?.url || ''));
  currentPage?._refresh?.();
}

function bindVolume(input) {
  input.addEventListener('input', debounce(() => cmd('mixer', 'volume', input.value), 120));
  input.addEventListener('input', () => { input.style.setProperty('--p', input.value + '%'); input.dataset.touched = Date.now(); });
}
function syncVolume(input) {
  if (Date.now() - (Number(input.dataset.touched) || 0) < VOLUME_HOLD_MS) return;
  const v = Math.abs(Number(S.status?.['mixer volume'] || 0));   // negativ = stummgeschaltet
  input.value = v;
  input.style.setProperty('--p', v + '%');
}

// Tauscht das Icon nur bei Änderung, damit der Button beim Polling nicht flackert
function setIcon(btn, name) {
  if (btn.dataset.state === name) return;
  btn.dataset.state = name;
  btn.replaceChildren(icon(name));
}

function renderMini() {
  const mini = $('#mini');
  const t = currentTrack();
  if (!t) { mini.hidden = true; return; }
  mini.hidden = false;
  const img = $('.mini-cover', mini);
  const src = t.cover || PLACEHOLDER;
  if (img.getAttribute('src') !== src) img.src = src;
  $('.mini-title', mini).textContent = t.title;
  $('.mini-artist', mini).textContent = t.artist.name;
  const playing = S.status.mode === 'play';
  setIcon($('.mini-play', mini), playing ? 'pause' : 'play');
  const lb = $('.mini-like', mini);
  const likeable = t.id && t.type === 'track';
  lb.hidden = !likeable;
  if (likeable) { const liked = S.likes.track.has(String(t.id)); if (lb.dataset.state !== t.id + liked) { lb.dataset.state = t.id + liked; setLikeBtn(lb, liked); } }
  const d = Number(S.status.duration || 0);
  syncVolume($('.mini-vol input', mini));
  $('.mini-progress div', mini).style.width = d ? (elapsed() / d * 100) + '%' : '0';
  document.body.classList.toggle('paused', !playing);
}

// Vollbild-Player
let npOpen = false, seeking = false;
function openNP() {
  npOpen = true;
  const np = $('#np');
  np.hidden = false;
  history.pushState({ np: true }, '');
  buildNP();
}
function closeNP(fromPop, keepHistory) {
  if (!npOpen) return;
  npOpen = false; $('#np').hidden = true;
  if (!fromPop && !keepHistory && history.state && history.state.np) { skipPop = true; history.back(); }
}
function buildNP() {
  const np = $('#np');
  const seek = h('input', { class: 'range', type: 'range', min: 0, max: 100, step: 'any', value: 0 });
  seek.addEventListener('input', () => { seeking = true; seek.style.setProperty('--p', (seek.value / seek.max * 100) + '%'); $('.t-cur', np).textContent = fmtTime(seek.value); });
  seek.addEventListener('change', () => { control('time', Math.floor(seek.value)); seeking = false; });
  const vol = h('input', { class: 'range', type: 'range', min: 0, max: 100, step: 1, value: 0, 'aria-label': 'Lautstärke' });
  bindVolume(vol);

  np.replaceChildren(
    h('div', { class: 'bg' }),
    h('div', { class: 'np-body' },
      h('div', { class: 'np-top' },
        h('button', { class: 'icon-btn', 'aria-label': 'Schliessen', onclick: () => closeNP() }, icon('down')),
        h('div', { class: 'ctx' }, 'Läuft auf ', h('span', { class: 'np-player' })),
        h('button', { class: 'icon-btn np-more', 'aria-label': 'Mehr' }, icon('more'))),
      h('div', { class: 'np-art' }, img(null)),
      h('div', { class: 'np-meta' },
        h('div', { class: 'm' }, h('div', { class: 'np-title' }), h('div', { class: 'np-artist', onclick: gotoCurrentArtist })),
        h('button', { class: 'icon-btn np-like', 'aria-label': 'Gefällt mir' })),
      h('div', { class: 'seek' }, seek, h('div', { class: 'times' }, h('span', { class: 't-cur' }, '0:00'), h('span', { class: 't-dur' }, '0:00'))),
      h('div', { class: 'controls' },
        h('button', { class: 'icon-btn np-shuffle', 'aria-label': 'Zufall', onclick: () => control('playlist', 'shuffle', S.status?.['playlist shuffle'] ? 0 : 1) }, icon('shuffle')),
        h('button', { class: 'icon-btn', 'aria-label': 'Zurück', onclick: () => control('playlist', 'index', '-1') }, icon('prev')),
        h('button', { class: 'big np-play', 'aria-label': 'Wiedergabe', onclick: togglePlay }),
        h('button', { class: 'icon-btn', 'aria-label': 'Weiter', onclick: () => control('playlist', 'index', '+1') }, icon('next')),
        h('button', { class: 'icon-btn np-repeat', 'aria-label': 'Wiederholen', onclick: () => control('playlist', 'repeat', ((Number(S.status?.['playlist repeat']) || 0) + 1) % 3) })),
      h('div', { class: 'vol' }, icon('volume'), vol),
      h('div', { class: 'np-actions' },
        h('button', { class: 'btn', 'aria-label': 'Warteschlange', onclick: () => go('#/queue') }, icon('queue'), h('span', null, 'Warteschlange')),
        h('button', { class: 'btn', 'aria-label': 'Player wählen', onclick: choosePlayer }, icon('speaker'), h('span', null, 'Player')))));
  np._seek = seek; np._vol = vol;
  renderNP(true);
}
function renderNP(force) {
  if (!npOpen) return;
  const np = $('#np'), st = S.status || {}, t = currentTrack();
  if (!t) { closeNP(); return; }
  const key = [t.url, t.id, t.title, t.cover].join('|');
  if (force || np.dataset.key !== key) {
    np.dataset.key = key;
    $('.np-art img', np).src = t.cover || PLACEHOLDER;
    $('.bg', np).style.backgroundImage = t.cover ? `url("${t.cover}")` : '';
    $('.np-title', np).textContent = t.title;
    $('.np-artist', np).textContent = t.artist.name;
    $('.np-more', np).onclick = () => t.id ? itemMenu(t) : null;
  }
  $('.np-player', np).textContent = playerName();
  const lb = $('.np-like', np);
  const likeable = t.id && t.type === 'track';
  lb.hidden = !likeable;
  if (likeable) { lb.onclick = () => toggleLike('track', t.id, lb); setLikeBtn(lb, S.likes.track.has(String(t.id))); }
  const playing = st.mode === 'play';
  setIcon($('.np-play', np), playing ? 'pause' : 'play');
  const d = Number(st.duration || 0), cur = elapsed();
  if (!seeking) {
    np._seek.max = d || 1; np._seek.value = cur;
    np._seek.style.setProperty('--p', d ? (cur / d * 100) + '%' : '0%');
    $('.t-cur', np).textContent = fmtTime(cur);
  }
  $('.t-dur', np).textContent = d ? fmtTime(d) : '–:––';
  syncVolume(np._vol);
  const sh = Number(st['playlist shuffle'] || 0), rp = Number(st['playlist repeat'] || 0);
  const sb = $('.np-shuffle', np); sb.classList.toggle('on', !!sh); sb.classList.toggle('dim', !sh);
  const rb = $('.np-repeat', np);
  setIcon(rb, rp === 1 ? 'repeatOne' : 'repeat');
  rb.classList.toggle('on', !!rp); rb.classList.toggle('dim', !rp);
}
function togglePlay() {
  const playing = S.status?.mode === 'play';
  if (S.status) S.status.mode = playing ? 'pause' : 'play';
  renderMini(); renderNP();
  control('pause', playing ? 1 : 0);
}
async function gotoCurrentArtist() {
  const t = currentTrack();
  if (!t || !t.artist.name) return;
  try {
    const r = await kd('search', { q: t.artist.name, type: 'artist' }, { ttl: 3600 });
    const a = (r.artist || []).find(x => x.name.toLowerCase() === t.artist.name.toLowerCase()) || (r.artist || [])[0];
    if (a) go(`#/artist/${a.id}`);
  } catch {}
}

// ------------------------------------------------------------------ Player-Auswahl
const playerName = () => (S.players.find(p => p.playerid === S.player) || {}).name || 'Kein Player';
async function loadPlayers() {
  try {
    const r = await rpc('', ['players', 0, 100]);
    S.players = r.players_loop || [];
    if (!S.players.find(p => p.playerid === S.player)) {
      const p = S.players.find(p => p.isplaying) || S.players.find(p => p.connected) || S.players[0];
      S.player = p ? p.playerid : null;
      store.set('player', S.player);
    }
  } catch { S.players = []; }
  renderPlayerChip();
}
const playerChip = () => h('button', { class: 'player-chip', 'aria-label': 'Player wählen', onclick: choosePlayer }, playerChipLabel());
const playerChipLabel = () => [icon('speaker'), h('span', null, playerName())];
function renderPlayerChip() {
  document.querySelectorAll('.player-chip').forEach(b => b.replaceChildren(...playerChipLabel()));
}
function choosePlayer() {
  loadPlayers().then(() => openSheet(h('div', null,
    h('div', { class: 'sheet-head' }, h('div', null, h('div', { class: 'tt' }, 'Wiedergabe auf'), h('div', { class: 'ss' }, 'Wähle einen Squeezelite-Player'))),
    S.players.length ? S.players.map(p => sheetItem(p.playerid === S.player ? 'check' : 'speaker', p.name,
      () => selectPlayer(p.playerid), [p.modelname, p.isplaying ? 'spielt' : null, !p.connected ? 'offline' : null].filter(Boolean).join(' · '),
      (p.playerid === S.player ? 'selected' : '') + (!p.connected ? ' off' : '')))
      : h('div', { class: 'empty' }, 'Keine Player am Server angemeldet.'))));
}
function selectPlayer(id) {
  S.player = id; store.set('player', id);
  S.status = null; S.queue = []; S.queueStamp = null; S.live = null; lastTrackKey = '';
  renderPlayerChip(); renderMini();
  invalidate('');
  loadLikes(); poll(); route();
}

// ------------------------------------------------------------------ Start
function init() {
  document.querySelectorAll('[data-icon]').forEach(el => el.replaceWith(icon(el.dataset.icon)));
  $('#back').append(icon('back'));
  $('#back').addEventListener('click', () => history.length > 1 ? history.back() : go('#/home'));
  $('#playerBtn').addEventListener('click', choosePlayer);
  $('#sheet-backdrop').addEventListener('click', () => closeSheet());
  $('.mini-play').addEventListener('click', e => { e.stopPropagation(); togglePlay(); });
  $('.mini-next').append(icon('next'));
  $('.mini-next').addEventListener('click', e => { e.stopPropagation(); control('playlist', 'index', '+1'); });
  $('.mini-like').addEventListener('click', e => { e.stopPropagation(); const t = currentTrack(); if (t?.id && t.type === 'track') toggleLike('track', t.id, $('.mini-like')); });
  bindVolume($('.mini-vol input'));
  $('.mini-vol').addEventListener('click', e => e.stopPropagation());
  $('#mini').addEventListener('click', openNP);
  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop = false; return; }
    if (!$('#sheet').hidden) closeSheet();
    if (npOpen) { closeNP(true); return; }
    route();
  });
  // Interne Links (#/…) über den Router führen
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });
  window.addEventListener('scroll', () => $('#topbar').classList.toggle('scrolled', window.scrollY > 8), { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  });
  setInterval(() => { if (S.status?.mode === 'play') { renderMini(); renderNP(); } }, 500);

  loadPlayers().then(() => {
    if (!S.player) {
      $('#view').replaceChildren(h('div', { class: 'page' }, notice('Kein Player gefunden.', 'Starte einen Squeezelite-Player und lade die Seite neu.')));
      return;
    }
    loadLikes();
    route();
    poll();
  });
}

init();
})();
