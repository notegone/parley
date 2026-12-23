import { DYES, PATTERNS } from './flag.jsx';
import { TOWARD } from './content.js';

const KEY = 'parley.v1';
export const native = typeof window !== 'undefined' && window.ParleyNative ? window.ParleyNative : null;

function guessRegion() {
  let z = '';
  try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* no timezone */ }
  if (/Toronto|Montreal|Vancouver|Halifax|Winnipeg|Edmonton|Regina|St_Johns|Moncton|Whitehorse|Iqaluit|Yellowknife/.test(z)) return 'ca';
  if (/London|Dublin|Belfast/.test(z)) return 'uk';
  if (/New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage|Honolulu|Indiana|Boise/.test(z)) return 'us';
  return 'xx';
}
export const blank = () => ({ v: 1, onboard: false, gentle: false, region: guessRegion(), theme: 'auto', parts: [], links: [], logs: [], promises: [], bring: [], cards: {}, draft: null, reminder: { on: false, h: 20, m: 0 }, secure: false });

const LISTS = ['parts', 'links', 'logs', 'promises', 'bring'];
const str = (v) => (typeof v === 'string' ? v.slice(0, 5000) : '');
// Accept only the shapes the app itself writes, so a damaged or foreign file can't break it.
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  const b = blank();
  for (const k of LISTS) if (Array.isArray(raw[k])) b[k] = raw[k].filter((x) => x && typeof x === 'object' && typeof x.id === 'string');
  b.parts = b.parts.map((p) => ({ ...p, name: str(p.name) || 'Unnamed', c1: DYES[p.c1] ? p.c1 : 'linen', c2: DYES[p.c2] ? p.c2 : 'gall', pat: PATTERNS.includes(p.pat) ? p.pat : 'plain', role: ['proactive', 'reactive', 'tender', 'unsure'].includes(p.role) ? p.role : 'unsure', x: +p.x || 0.5, y: +p.y || 0.5 }));
  const ids = new Set(b.parts.map((p) => p.id));
  b.links = b.links.filter((l) => ids.has(l.a) && ids.has(l.b));
  b.logs = b.logs.filter((l) => Number.isFinite(l.at)).map((l) => ({ ...l, lines: Array.isArray(l.lines) ? l.lines.filter((x) => Array.isArray(x) && x.length === 2).map((x) => [str(x[0]), str(x[1])]) : [] }));
  b.promises = b.promises.map((p) => ({ ...p, text: str(p.text) }));
  b.bring = b.bring.map((p) => ({ ...p, text: str(p.text) }));
  if (raw.cards && typeof raw.cards === 'object') for (const k in raw.cards) { const c = raw.cards[k]; if (c && Number.isFinite(c.box) && Number.isFinite(c.due)) b.cards[k] = { box: c.box, due: c.due }; }
  b.onboard = !!raw.onboard; b.gentle = !!raw.gentle; b.secure = !!raw.secure;
  if (['ca', 'us', 'uk', 'xx'].includes(raw.region)) b.region = raw.region;
  if (['auto', 'light', 'dark'].includes(raw.theme)) b.theme = raw.theme;
  if (raw.reminder && Number.isInteger(raw.reminder.h)) b.reminder = { on: !!raw.reminder.on, h: raw.reminder.h, m: raw.reminder.m | 0 };
  if (raw.draft && raw.draft.d && typeof raw.draft.d === 'object' && typeof raw.draft.pid === 'string') b.draft = raw.draft;
  return b;
}

export const status = { saved: true };
export function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))) || blank(); } catch (e) { return blank(); } }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); status.saved = true; } catch (e) { status.saved = false; } }

let c = 0;
export const uid = () => Date.now().toString(36) + (c++).toString(36) + Math.random().toString(36).slice(2, 6);

export function newPart(s, name, role = 'unsure', extra = {}) {
  const i = s.parts.length, dyes = Object.keys(DYES).slice(0, 8);
  const c1 = dyes[(i * 3) % 8];
  const c2 = ['weld', 'blush'].includes(c1) ? 'gall' : i % 3 === 1 ? 'blush' : 'linen';
  const a = i * 2.4 + 0.6;
  return { id: uid(), name: name.trim(), role, c1, c2, pat: PATTERNS[(1 + i * 4) % PATTERNS.length], x: 0.5 + 0.33 * Math.cos(a), y: 0.45 + 0.27 * Math.sin(a), made: Date.now(), ...extra };
}
export const isOpen = (id) => !!(TOWARD.find((t) => t.id === id) || {}).open;
export const DAY = 864e5;
export const today0 = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
const GAP = [0, 1, 3, 7, 16, 35];
export function grade(cards, id, right) {
  const cur = cards[id] || { box: 0 };
  const box = right ? Math.min(5, cur.box + 1) : 0;
  return { ...cards, [id]: { box, due: today0() + GAP[box] * DAY } };
}
export const RISK = /suicid|kill(ing)? my ?self|end(ing)? my life|end it all|want to die|wanna die|better off dead|hurt(ing)? my ?self|harm(ing)? my ?self|self[- ]?harm|cut(ting)? my ?self|me tuer|(veux|envie de) mourir|en finir avec la vie|me faire du mal/i;
export const fmt = (t) => new Date(t).toLocaleDateString('en-CA', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + new Date(t).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });
