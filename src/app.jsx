import { h, render, Fragment } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Flag, Seat, DYES, PATTERNS } from './flag.jsx';
import { Session, Breath, Chips, NewPart, Options } from './session.jsx';
import { PRACTICES, ROLES, BODY, DECKS, CARDS, ARTICLES, SOURCES, REGIONS } from './content.js';
import { load, save, status, native, uid, grade, today0, fmt, clean, blank, RISK } from './store.js';
import { roleLabel } from './flows.js';

const TABS = [['today', 'Today'], ['practise', 'Practise'], ['parts', 'Parts'], ['skills', 'Skills'], ['record', 'Record']];
const ICON = {
  today: 'M4 20H20M6 20V11H14V20M9 11V5M9 5H17L15 8L17 11H9', practise: 'M7 3V13H17V20M7 13V20M7 7H7',
  parts: 'M6 21V4M6 5H14V11H6M15 21V10M15 11H21L19.5 13.5L21 16H15', skills: 'M5 5H16V16H5ZM8 19H19V8', record: 'M6 4H18V20H6ZM9 9H15M9 13H15',
};
const route = () => (location.hash.replace(/^#\/?/, '') || 'today').split('/');

function App() {
  const [s, setS] = useState(load), [r, setR] = useState(route), [ground, setG] = useState(false), [help, setH] = useState(0), [prefs, setP] = useState(false);
  const [night, setNight] = useState(() => { try { return native ? native.night() : matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } });
  const set = (f) => setS((x) => { const n = typeof f === 'function' ? f(x) : f; save(n); return n; });
  const nav = (p) => { location.hash = '#/' + p; };
  useEffect(() => {
    const on = () => { setR(route()); if (!location.hash.startsWith('#/do')) window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    window.parleyNight = setNight;
    const m = matchMedia('(prefers-color-scheme: dark)'), mm = (e) => !native && setNight(e.matches);
    m.addEventListener ? m.addEventListener('change', mm) : m.addListener(mm);
    if (navigator.storage && navigator.storage.persist && !native) navigator.storage.persist().catch(() => {});
    return () => removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    window.parleyBack = () => {
      const dl = document.querySelector('dialog[open]');
      if (dl) { dl.close(); return true; }
      if (r[0] !== 'today') { r.length > 1 && r[0] !== 'do' ? nav(r[0]) : nav('today'); return true; }
      return false;
    };
  }, [r]);
  const dark = s.theme === 'dark' || (s.theme === 'auto' && night);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; const t = document.querySelector('meta[name=theme-color]'); t && (t.content = dark ? '#15212C' : '#DCE6E8'); try { native && native.bars(dark); } catch (e) { /* older shell */ } }, [dark]);

  const start = (pid, d) => { set((x) => ({ ...x, draft: d ? { pid, d, t: Date.now() } : x.draft && x.draft.pid === pid ? x.draft : null })); nav('do/' + pid); setR(['do', pid, uid()]); };
  const sheets = <Fragment>
    {ground && <Sheet title="Settle" close={() => setG(false)}><Ground help={() => { setG(false); setH(1); }} /></Sheet>}
    {help > 0 && <Sheet title="Talk to someone" close={() => setH(0)}><Help s={s} set={set} asked={help === 1} /></Sheet>}
    {prefs && <Sheet title="Settings" close={() => setP(false)}><Prefs s={s} set={set} /></Sheet>}
  </Fragment>;
  const openHelp = (auto) => setH(auto === true ? 2 : 1);

  if (!s.onboard) return <Fragment><Welcome s={s} set={set} openHelp={openHelp} />{sheets}</Fragment>;
  const pid = r[0] === 'do' && PRACTICES.some((p) => p.id === r[1]) ? r[1] : null;
  const bar = <header class="bar"><span class="mark">Parley</span><span><button class="link" onClick={() => setG(true)}>Settle</button><button class="link" onClick={() => openHelp()}>Help</button>{!pid && <button class="link" onClick={() => setP(true)}>Settings</button>}</span></header>;
  if (pid) return <div class="shell solo">{bar}<Session key={r[1] + (r[2] || '')} s={s} set={set} pid={pid} exit={() => nav('today')} openGround={() => setG(true)} openHelp={openHelp} start={start} />{sheets}</div>;
  const P = { s, set, nav, start, openHelp };
  const tab = TABS.some((t) => t[0] === r[0]) ? r[0] : r[0] === 'read' ? 'skills' : 'today';
  const part = r[0] === 'parts' && s.parts.find((p) => p.id === r[1]);
  return (
    <div class="shell">
      {bar}
      <main id="main" key={r.join('/')}>
        {!status.saved && <p class="alert">This browser isn’t letting Parley save. Anything you write will be lost when you close the page.</p>}
        {r[0] === 'read' ? <Read id={r[1]} nav={nav} /> : part ? <PartPage {...P} p={part} /> : { today: <Today {...P} />, practise: <Practise {...P} />, parts: <Parts {...P} />, skills: <Skills {...P} deck={r[1]} />, record: <Record {...P} /> }[tab]}
      </main>
      <nav class="tabs" aria-label="Sections">{TABS.map(([k, l]) => <a key={k} href={'#/' + k} aria-current={tab === k ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]} /></svg>{l}</a>)}</nav>
      {sheets}
    </div>
  );
}

function Sheet({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return <dialog ref={ref} onClose={close}><div class="dtop"><h2>{title}</h2><button class="link" onClick={() => ref.current.close()}>Close</button></div>{children}</dialog>;
}
function Ground({ help }) {
  const [k, setK] = useState('breath');
  return (
    <div>
      <Chips opts={[['breath', 'Breathe out'], ['look', 'Look around'], ['feet', 'Find the floor']]} value={k} onPick={(v) => setK(v || k)} />
      {k === 'breath' && <Breath secs={90} />}
      {k === 'look' && <ol class="look"><li>Name five things you can see.</li><li>Four you can touch. Touch one.</li><li>Three you can hear.</li><li>Two you can smell.</li><li>Say today’s date and where you are.</li></ol>}
      {k === 'feet' && <ol class="look"><li>Press both feet into the floor for five seconds. Let go.</li><li>Do it twice more.</li><li>Feel where the chair holds you.</li><li>Turn your head slowly, left then right, and notice the edges of the room.</li></ol>}
      <p class="hint">If settling doesn’t help, or you don’t feel safe, <button class="link inline" onClick={help}>talk to someone</button>.</p>
    </div>
  );
}
function Help({ s, set, asked }) {
  return (
    <div>
      {!asked && <p>Something you wrote made the app offer this. If you’re thinking about ending your life or hurting yourself, please reach a person now. You don’t need the right words.</p>}
      <ul class="help">{REGIONS[s.region].lines.map(([a, b, c, u]) => <li><a href={u}><strong>{b}</strong><span>{a}<small>{c}</small></span></a></li>)}</ul>
      <label>Where are you?<select value={s.region} onChange={(e) => set((x) => ({ ...x, region: e.target.value }))}>{Object.entries(REGIONS).map(([k, v]) => <option value={k}>{v.name}</option>)}</select></label>
      <p>If it isn’t urgent, text someone you trust: “Rough day. Can we talk tonight?” Or call your doctor or therapist.</p>
      <p class="hint">Parley runs only on this device. Nobody is reading what you write, and nobody has been alerted.{!asked && ' Close this to go back; your words are still there.'}</p>
    </div>
  );
}

function Welcome({ s, set, openHelp }) {
  const [n, setN] = useState(0);
  const a = { name: '', role: 'proactive', c1: 'madder', c2: 'linen', pat: 'bend' }, b = { ...a, role: 'reactive', c1: 'verdigris', c2: 'weld', pat: 'disc' }, c = { ...a, c1: 'heather', c2: 'linen', pat: 'halves' };
  const finish = (gentle) => { set((x) => ({ ...x, onboard: true, gentle })); location.hash = '#/today'; };
  return (
    <main class="welcome" id="main">
      <div class="crowd" aria-hidden="true"><Flag part={c} size={92} /><Flag part={a} size={140} /><Flag part={b} size={104} /></div>
      {n === 0 ? <Fragment>
        <h1>Parley</h1>
        <p class="lead">One part of you wants to start. Another wants to quit. Parley is a place to hear them out, one at a time, while you stay in your own seat.</p>
        <p>It’s practice in the style of Internal Family Systems. Each part gets a flag, so you can see it from a distance instead of looking out from behind it.</p>
        <p>What you write stays on this device.</p>
        <button class="btn" onClick={() => setN(1)}>Continue</button>
      </Fragment> : <Fragment>
        <h1>Before you start</h1>
        <p class="lead">Parley is for everyday inner friction: the critic, the procrastinator, the one who snaps. It isn’t treatment, and it hasn’t been tested in a study.</p>
        <p>Does any of this apply to you at the moment?</p>
        <ul class="plain"><li>Thoughts of ending your life or hurting yourself</li><li>Hearing or seeing things others don’t, or losing track of what’s real</li><li>Losing time, or often feeling unreal</li><li>Trauma that still floods you</li><li>An eating disorder, or an addiction that’s active</li></ul>
        <div class="stack"><button class="btn" onClick={() => finish(false)}>None of these</button><button class="btn quiet" onClick={() => finish(true)}>One or more, so keep it short and light</button><button class="link" onClick={() => openHelp()}>I need to talk to someone now</button></div>
        <p class="hint">The lighter version leaves out the longer inward practices. You can change this in Settings, ideally with a therapist who knows you’re using it.</p>
      </Fragment>}
    </main>
  );
}

const partName = (s, id) => (s.parts.find((p) => p.id === id) || {}).name;
function Field({ s, move, open, small }) {
  const box = useRef(null), [drag, setDrag] = useState(null);
  const W = 360, H = small ? 170 : 300;
  const pos = (p) => ({ x: 34 + (drag && drag.id === p.id ? drag.x : p.x) * (W - 68), y: (small ? 78 : 96) + (drag && drag.id === p.id ? drag.y : p.y) * (H - (small ? 100 : 130)) });
  const down = (p) => (e) => { if (!move) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id: p.id, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY, moved: false, ox: p.x, oy: p.y }); };
  const mv = (e) => { if (!drag) return; const b = box.current.getBoundingClientRect(), k = W / b.width; const dx = (e.clientX - drag.sx) * k, dy = (e.clientY - drag.sy) * k; if (!drag.moved && Math.hypot(dx, dy) < 6) return; const c = (v) => Math.max(0, Math.min(1, v)); setDrag({ ...drag, moved: true, x: c(drag.ox + dx / (W - 68)), y: c(drag.oy + dy / (H - (small ? 100 : 130))) }); };
  const upx = (p) => () => { if (drag && drag.moved) move(p.id, drag.x, drag.y); else open(p.id); setDrag(null); };
  const list = [...s.parts].sort((a, b) => a.y - b.y);
  return (
    <svg ref={box} class={'field' + (move ? ' live' : '')} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Your parts on the field">
      <rect width={W} height={H} class="sky" /><path class="far" d={`M0 58C70 38 150 52 210 44S320 36 ${W} 50V${H}H0Z`} /><path class="near" d={`M0 ${H * 0.45}C100 ${H * 0.36} 220 ${H * 0.5} ${W} ${H * 0.4}V${H}H0Z`} />
      {!small && s.links.map((l) => { const a = s.parts.find((p) => p.id === l.a), b = s.parts.find((p) => p.id === l.b); if (!a || !b) return null; const A = pos(a), B = pos(b); return <path class={'lnk ' + l.kind} d={`M${A.x} ${A.y}Q${(A.x + B.x) / 2} ${(A.y + B.y) / 2 + 22} ${B.x} ${B.y}`} />; })}
      {!small && <g><Seat x={W / 2} y={H - 34} s={1.15} /><text x={W / 2} y={H - 6} text-anchor="middle">you</text></g>}
      {list.map((p) => { const q = pos(p), z = 36 + p.y * 18; return (
        <g key={p.id} class="fl" tabindex="0" role="button" aria-label={p.name + ', ' + ROLES[p.role].label.toLowerCase()} onPointerDown={down(p)} onPointerMove={mv} onPointerUp={move ? upx(p) : undefined} onPointerCancel={() => setDrag(null)} onClick={move ? undefined : () => open(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(p.id); } }}>
          <g transform={`translate(${q.x - z * 0.15} ${q.y - z * 1.18})`}><rect width={z} height={z * 1.2} fill="transparent" /><Flag part={p} size={z} /></g>
          <text x={q.x + z * 0.3} y={q.y + 13} text-anchor="middle">{p.name.length > 14 ? p.name.slice(0, 13) + '…' : p.name}</text>
        </g>); })}
    </svg>
  );
}

function suggest(s) {
  if (s.logs.length < 3) return ['notice', 'You learn the most early on by catching parts in the act.'];
  const deep = !s.gentle;
  const last = s.logs[0];
  if (last && last.pid === 'notice' && last.space && last.space[0] != null && last.space[0] < 4) return ['unblend', `${partName(s, last.partId) || 'The last part you noticed'} was very close last time.`];
  if (deep) { const p = s.parts.find((x) => x.role !== 'tender' && !x.fear); if (p) return ['know', `You haven’t heard yet what ${p.name} is afraid of.`]; if (s.parts.length > 2 && !s.logs.some((l) => l.pid === 'odds')) return ['odds', 'With a few parts on the field, some of them probably disagree.']; }
  return ['notice', 'Two minutes. Who’s around today?'];
}
const due = (s) => CARDS.filter((c) => !s.cards[c.id] || s.cards[c.id].due <= Date.now());

function Today({ s, set, nav, start }) {
  const [pid, why] = suggest(s), pr = PRACTICES.find((p) => p.id === pid), open = s.promises.filter((p) => p.state === 'open');
  const seen = CARDS.filter((c) => s.cards[c.id]).length, dc = due(s).filter((c) => s.cards[c.id]).length;
  const mark = (id, state) => set((x) => ({ ...x, promises: x.promises.map((p) => (p.id === id ? { ...p, state, closed: Date.now() } : p)) }));
  const dr = s.draft && PRACTICES.find((p) => p.id === s.draft.pid);
  return (
    <div>
      {s.parts.length ? <Field s={{ ...s, parts: recent(s) }} small open={(id) => nav('parts/' + id)} /> : <div class="empty"><Seat2 /><p>Only you here so far. Notice one part, and it gets the first flag.</p></div>}
      <h1>Who’s here right now?</h1>
      <button class="btn big" onClick={() => start('notice')}>Notice who’s here</button>
      {dr && <div class="row"><div><strong>{dr.name}</strong><p>You left this part-way.</p></div><span class="acts"><button class="link" onClick={() => start(dr.id)}>Carry on</button><button class="link" onClick={() => set((x) => ({ ...x, draft: null }))}>Discard</button></span></div>}
      {open.length > 0 && <section><h2>Promises you made</h2>{open.map((p) => <div class="row" key={p.id}><Flag part={s.parts.find((x) => x.id === p.partId)} size={34} /><div><strong>{p.text}</strong><p>To {partName(s, p.partId) || 'a part'}{p.partB ? ` and ${partName(s, p.partB) || 'another'}` : ''}</p></div><span class="acts"><button class="link" onClick={() => mark(p.id, 'kept')}>Kept</button><button class="link" onClick={() => mark(p.id, 'dropped')}>Let go</button></span></div>)}<p class="hint">If you let one go, tell the part why. A changed plan costs less trust than a silent one.</p></section>}
      {(pid !== 'notice' || s.logs.length > 2) && <section><h2>A good next practice</h2><button class="prac" onClick={() => start(pid)}><strong>{pr.name}</strong><span>{why}</span><em>{pr.mins} min</em></button></section>}
      <section><h2>Skill cards</h2><p>{!seen ? 'Short situations that train your eye for parts.' : dc ? `${dc} ${dc === 1 ? 'card is' : 'cards are'} due.` : 'Nothing due. You can still learn new ones.'}</p><button class="btn quiet" onClick={() => nav('skills/go')}>{dc ? 'Review now' : 'Practise a few'}</button></section>
    </div>
  );
}
const Seat2 = () => <svg viewBox="0 0 360 150" class="field"><rect width="360" height="150" class="sky" /><path class="far" d="M0 58C70 38 150 52 210 44S320 36 360 50V150H0Z" /><path class="near" d="M0 80C100 64 220 86 360 72V150H0Z" /><Seat x={180} y={116} s={1.4} /></svg>;
function recent(s) {
  const o = []; for (const l of s.logs) { if (l.partId && !o.includes(l.partId)) o.push(l.partId); if (o.length > 4) break; }
  for (const p of s.parts) if (o.length < 5 && !o.includes(p.id)) o.push(p.id);
  return o.map((id) => s.parts.find((p) => p.id === id)).filter(Boolean).map((p, i, a) => ({ ...p, x: a.length > 1 ? 0.06 + (0.84 * i) / (a.length - 1) : 0.47, y: i % 2 ? 0.25 : 0.7 }));
}

function Practise({ s, start }) {
  const L = (t) => PRACTICES.filter((p) => p.tier === t).map((p) => <button class="prac" key={p.id} onClick={() => start(p.id)}><strong>{p.name}</strong><span>{p.line}</span><em>{p.mins} min</em></button>);
  return (
    <div>
      <h1>Practise</h1>
      <section><h2>Short, any day</h2>{L(1)}</section>
      <section><h2>Longer, when you’re steady</h2>{s.gentle ? <p>You chose the lighter version, so these are put away. With a therapist’s agreement, you can bring them back in Settings.</p> : <Fragment>{L(2)}<p class="hint">These start with a quick check. If a lot is going on, you’ll be asked to settle first.</p></Fragment>}</section>
    </div>
  );
}

function Parts({ s, set, nav }) {
  const [add, setAdd] = useState(false);
  const move = (id, x, y) => set((o) => ({ ...o, parts: o.parts.map((p) => (p.id === id ? { ...p, x, y } : p)) }));
  return (
    <div>
      <h1>Your parts</h1>
      {s.parts.length ? <Fragment><Field s={s} move={move} open={(id) => nav('parts/' + id)} /><p class="hint">Drag flags to where they belong: close to you, far off, side by side. {s.links.length > 0 && <Fragment><i class="k odds" /> at odds <i class="k guards" /> guards <i class="k allies" /> allies</Fragment>}</p></Fragment> : <p class="lead">Nobody’s on the field yet. Add one you already know, like an inner critic, or start from Today.</p>}
      <ul class="list">{s.parts.map((p) => <li><a href={'#/parts/' + p.id}><Flag part={p} size={38} /><span><strong>{p.name}</strong><small>{p.does || ROLES[p.role].label}</small></span></a></li>)}</ul>
      {add ? <NewPart s={s} onAdd={(p) => { set((x) => ({ ...x, parts: [...x.parts, p] })); nav('parts/' + p.id); }} /> : <button class="btn quiet" onClick={() => setAdd(true)}>Add a part</button>}
    </div>
  );
}

function PartPage({ s, set, nav, start, p, openHelp }) {
  const [edit, setEdit] = useState(false), [rel, setRel] = useState(''), [kind, setKind] = useState('odds'), [del, setDel] = useState(false);
  const up = (o) => set((x) => ({ ...x, parts: x.parts.map((q) => (q.id === p.id ? { ...q, ...o } : q)) }));
  const F = (k, l, ph) => <label>{l}<textarea rows="2" value={p[k] || ''} placeholder={ph} onInput={(e) => up({ [k]: e.target.value })} onBlur={(e) => RISK.test(e.target.value) && openHelp(true)} /></label>;
  const logs = s.logs.filter((l) => l.partId === p.id || l.partB === p.id), links = s.links.filter((l) => l.a === p.id || l.b === p.id), others = s.parts.filter((q) => q.id !== p.id);
  const say = (l) => { const o = partName(s, l.a === p.id ? l.b : l.a); return l.kind === 'guards' ? (l.a === p.id ? `Guards ${o}` : `Guarded by ${o}`) : l.kind === 'odds' ? `At odds with ${o}` : `Allied with ${o}`; };
  const tender = p.role === 'tender';
  return (
    <div>
      <button class="link" onClick={() => nav('parts')}>All parts</button>
      <div class="phead"><Flag part={p} size={120} /><div><h1>{p.name}</h1><p>{roleLabel(p.role)}</p>{p.body && <p>Often felt: {p.body.toLowerCase()}</p>}</div></div>
      {tender ? <p class="note">This one carries hurt. Knowing it exists is enough here. Meeting it is work to do with a therapist, so there’s no practice for it in this app.</p>
        : <div class="acts wide"><button class="btn" onClick={() => start(s.gentle ? 'unblend' : 'know', { partId: p.id })}>{s.gentle ? 'Make some room' : 'Sit down with it'}</button><button class="btn quiet" onClick={() => start('speak', { partId: p.id })}>Speak for it</button></div>}
      <div class="stack fields">{!tender && F('does', 'Its job', 'How it tries to help')}{!tender && F('fear', 'What it fears', 'What would happen if it stopped')}{!tender && F('wants', 'What it wants', 'At its best')}{F('msg', tender ? 'A note' : 'What it wants you to know', tender ? 'One line. No need for detail.' : '')}</div>
      <section><h2>Others around it</h2>
        {links.map((l) => <div class="row"><div>{say(l)}</div><button class="link" onClick={() => set((x) => ({ ...x, links: x.links.filter((q) => q.id !== l.id) }))}>Remove</button></div>)}
        {others.length ? <div class="rel"><select aria-label="Relationship" value={kind} onChange={(e) => setKind(e.target.value)}><option value="odds">At odds with</option><option value="guards">Guards</option><option value="allies">Allied with</option></select><select aria-label="Other part" value={rel} onChange={(e) => setRel(e.target.value)}><option value="">Choose a part</option>{others.map((o) => <option value={o.id}>{o.name}</option>)}</select><button class="btn quiet" disabled={!rel} onClick={() => { set((x) => ({ ...x, links: [...x.links.filter((l) => !(l.kind === kind && [l.a, l.b].includes(p.id) && [l.a, l.b].includes(rel))), { id: uid(), a: p.id, b: rel, kind }] })); setRel(''); }}>Add</button></div> : <p class="hint">Add a second part to connect them.</p>}
      </section>
      <section><h2>Flag</h2>{edit ? <div class="stack">
        <label>Name<input type="text" maxlength="40" value={p.name} onInput={(e) => up({ name: e.target.value })} onBlur={(e) => !e.target.value.trim() && up({ name: 'Unnamed' })} /></label>
        <p class="lab">Kind of job</p><Chips opts={Object.keys(ROLES).map((k) => [k, ROLES[k].label])} value={p.role} onPick={(v) => v && up({ role: v })} />
        <p class="lab">Cloth</p><div class="dyes">{Object.keys(DYES).map((k) => <button aria-label={k} aria-pressed={p.c1 === k} style={{ background: DYES[k] }} onClick={() => up({ c1: k })} />)}</div>
        <p class="lab">Mark</p><div class="dyes">{Object.keys(DYES).map((k) => <button aria-label={k} aria-pressed={p.c2 === k} style={{ background: DYES[k] }} onClick={() => up({ c2: k })} />)}</div>
        <div class="pats">{PATTERNS.map((k) => <button aria-label={k} aria-pressed={p.pat === k} onClick={() => up({ pat: k })}><Flag part={{ ...p, pat: k }} size={40} /></button>)}</div>
        <button class="btn quiet" onClick={() => setEdit(false)}>Done</button></div> : <button class="btn quiet" onClick={() => setEdit(true)}>Change name, job or flag</button>}</section>
      {logs.length > 0 && <section><h2>When it showed up</h2>{logs.slice(0, 10).map((l) => <Entry s={s} l={l} />)}</section>}
      <section>{del ? <div class="note"><p>Remove {p.name}? Your record entries stay, without its name.</p><div class="acts"><button class="btn danger" onClick={() => { set((x) => ({ ...x, parts: x.parts.filter((q) => q.id !== p.id), links: x.links.filter((l) => l.a !== p.id && l.b !== p.id), draft: null })); nav('parts'); }}>Remove</button><button class="btn quiet" onClick={() => setDel(false)}>Keep it</button></div></div> : <button class="link" onClick={() => setDel(true)}>Remove this part</button>}</section>
    </div>
  );
}

function Skills({ s, set, nav, deck }) {
  const going = deck === 'go' || DECKS[deck];
  if (going) return <Drill s={s} set={set} nav={nav} deck={DECKS[deck] ? deck : null} />;
  const st = (k) => { const c = CARDS.filter((x) => x.deck === k); return [c.length, c.filter((x) => s.cards[x.id] && s.cards[x.id].box >= 3).length]; };
  return (
    <div>
      <h1>Skills</h1>
      <p class="lead">Seeing a part is a skill, and it can be trained before you need it.</p>
      <section><h2>Cards</h2>{Object.keys(DECKS).map((k) => { const [n, m] = st(k); return <button class="prac" onClick={() => nav('skills/' + k)}><strong>{DECKS[k].name}</strong><span>{m ? `${m} of ${n} sticking` : `${n} cards`}</span></button>; })}<p class="hint">Cards you miss come back the same day. Cards you know return after 1, 3, 7, 16 and 35 days.</p></section>
      <section><h2>Reading</h2>{ARTICLES.map((a) => <a class="prac" href={'#/read/' + a.id}><strong>{a.title}</strong></a>)}</section>
    </div>
  );
}
function Drill({ s, set, nav, deck }) {
  const [q] = useState(() => {
    const pool = CARDS.filter((c) => !deck || c.deck === deck), now = Date.now();
    const d = pool.filter((c) => s.cards[c.id] && s.cards[c.id].due <= now), n = pool.filter((c) => !s.cards[c.id]).sort(() => Math.random() - 0.5);
    const rest = pool.filter((c) => s.cards[c.id] && s.cards[c.id].due > now).sort((a, b) => s.cards[a.id].box - s.cards[b.id].box);
    return (d.length || n.length ? [...d.sort(() => Math.random() - 0.5), ...n] : rest).slice(0, 8);
  });
  const [i, setI] = useState(0), [pick, setPick] = useState(null), [right, setRight] = useState(0);
  const c = q[i];
  const order = useOrder(c);
  if (!c) return <div class="drill"><h1>{right} of {q.length}</h1><p class="lead">{right === q.length ? 'Clean round.' : 'The ones you missed will come back.'} Now see if you can catch one of these in yourself today.</p><button class="btn" onClick={() => nav('skills')}>Finish</button></div>;
  const choose = (k) => { if (pick != null) return; setPick(k); const ok = k === c.a; if (ok) setRight(right + 1); set((x) => ({ ...x, cards: grade(x.cards, c.id, ok) })); };
  return (
    <div class="drill">
      <div class="top"><button class="link" onClick={() => nav('skills')}>Leave</button><span class="where">{i + 1} of {q.length}</span></div>
      <p>{DECKS[c.deck].ask}</p>
      <h1>{c.q}</h1>
      <div class="options">{order.map((k) => <button class={'option' + (pick != null ? (k === c.a ? ' yes' : k === pick ? ' no' : ' off') : '')} disabled={pick != null} onClick={() => choose(k)}>{c.opts[k]}</button>)}</div>
      {pick != null && <div class="why" role="status"><strong>{pick === c.a ? 'Yes.' : 'Not this time.'}</strong> {c.why}<button class="btn" onClick={() => { setPick(null); setI(i + 1); }}>Next</button></div>}
    </div>
  );
}
function useOrder(c) {
  const m = useRef({});
  if (!c) return [];
  if (!m.current[c.id]) { const o = c.opts.map((_, k) => k); m.current[c.id] = c.deck === 'next' ? o.sort(() => Math.random() - 0.5) : o; }
  return m.current[c.id];
}

function Read({ id, nav }) {
  const a = ARTICLES.find((x) => x.id === id) || ARTICLES[0];
  const used = [];
  const rich = (t) => t.split(/(\[[a-z]+\])/).map((x) => { const m = x.match(/^\[([a-z]+)\]$/), so = m && SOURCES.find((q) => q.k === m[1]); if (!so) return x; if (!used.includes(so)) used.push(so); return <a class="cite" href={so.u} target="_blank" rel="noopener">{so.t.split(',')[0]}</a>; });
  const body = a.body.map((t) => (t.startsWith('# ') ? <h2>{t.slice(2)}</h2> : <p>{rich(t)}</p>));
  return <article><button class="link" onClick={() => nav('skills')}>Skills</button><h1>{a.title}</h1>{body}{used.length > 0 && <Fragment><h2>Sources</h2><ul class="src">{used.map((x) => <li><a href={x.u} target="_blank" rel="noopener">{x.t}</a> <small>(we read the {x.d})</small></li>)}</ul></Fragment>}</article>;
}

function Entry({ s, l }) {
  const p = s.parts.find((x) => x.id === l.partId), pr = PRACTICES.find((x) => x.id === l.pid) || { name: 'Practice' };
  return <details class="entry"><summary><Flag part={p} size={30} /><span><strong>{p ? p.name : 'Someone'}{l.partB && partName(s, l.partB) ? ' and ' + partName(s, l.partB) : ''}</strong><small>{pr.name}, {fmt(l.at)}</small></span></summary><dl>{l.lines.map(([k, v]) => <Fragment><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl></details>;
}
function Record({ s, set }) {
  const [v, setV] = useState('log'), [t, setT] = useState(''), [n, setN] = useState(30);
  const drop = (id) => set((x) => ({ ...x, logs: x.logs.filter((l) => l.id !== id) }));
  return (
    <div>
      <h1>Record</h1>
      <Chips opts={[['log', 'Entries'], ['pat', 'Patterns'], ['bring', 'For a therapist']]} value={v} onPick={(x) => x && setV(x)} />
      {v === 'log' && (s.logs.length ? <div class="entries">{s.logs.slice(0, n).map((l) => <div key={l.id} class="ewrap"><Entry s={s} l={l} /><button class="link small" onClick={() => drop(l.id)}>Delete</button></div>)}{s.logs.length > n && <button class="btn quiet" onClick={() => setN(n + 30)}>Show more</button>}</div> : <p class="lead">What you practise is kept here. Start with two minutes of noticing.</p>)}
      {v === 'pat' && <Patterns s={s} />}
      {v === 'bring' && <div class="stack"><p class="lead">Things worth raising with someone trained.</p>{s.bring.map((b) => <div class="row"><div>{b.text}<p>{fmt(b.at)}</p></div><button class="link" onClick={() => set((x) => ({ ...x, bring: x.bring.filter((q) => q.id !== b.id) }))}>Remove</button></div>)}<label>Add a line<input type="text" value={t} onInput={(e) => setT(e.target.value)} /></label><button class="btn quiet" disabled={!t.trim()} onClick={() => { set((x) => ({ ...x, bring: [{ id: uid(), at: Date.now(), text: t.trim() }, ...x.bring] })); setT(''); }}>Add</button><button class="btn quiet" onClick={() => download('parley-summary.md', 'text/markdown', summaryText(s))}>Save a readable summary</button><p class="hint">The summary holds your parts, promises and this list, not your entries.</p></div>}
    </div>
  );
}
function Patterns({ s }) {
  if (s.logs.length < 5) return <p class="lead">Patterns appear after five entries. You have {s.logs.length}.</p>;
  const cnt = {}; s.logs.forEach((l) => [l.partId, l.partB].forEach((id) => partName(s, id) && (cnt[id] = (cnt[id] || 0) + 1)));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = top.length ? top[0][1] : 1;
  const mv = s.logs.filter((l) => l.space && l.space[0] != null && l.space[1] != null), avg = (k) => mv.reduce((a, l) => a + l.space[k], 0) / mv.length;
  const slot = [0, 0, 0, 0]; s.logs.filter((l) => l.pid === 'notice').forEach((l) => slot[Math.floor(new Date(l.at).getHours() / 6)]++);
  const kept = s.promises.filter((p) => p.state === 'kept').length, closed = s.promises.filter((p) => p.state !== 'open').length, sm = Math.max(1, ...slot);
  return (
    <div>
      <section><h2>Who turns up most</h2>{top.map(([id, k]) => <div class="barrow"><Flag part={s.parts.find((p) => p.id === id)} size={26} /><span>{partName(s, id)}</span><i style={{ width: (k / mx) * 45 + '%' }} /><b>{k}</b></div>)}</section>
      {mv.length > 2 && <section><h2>Room before and after</h2><p>On average the flag went from {avg(0).toFixed(1)} to {avg(1).toFixed(1)} out of 10 across {mv.length} practices.</p></section>}
      {slot.some(Boolean) && <section><h2>When you notice parts</h2>{['Night', 'Morning', 'Afternoon', 'Evening'].map((l, k) => <div class="barrow"><span>{l}</span><i style={{ width: (slot[k] / sm) * 45 + '%' }} /><b>{slot[k]}</b></div>)}</section>}
      {closed > 0 && <section><h2>Promises</h2><p>{kept} kept of {closed} closed.</p></section>}
      <p class="hint">These count what you wrote down, not what happened. They aren’t a measure of how you’re doing.</p>
    </div>
  );
}
function summaryText(s) {
  const o = ['# Parley summary', '', new Date().toLocaleDateString('en-CA'), '', '## To raise', ...(s.bring.length ? s.bring.map((b) => '- ' + b.text) : ['- Nothing noted']), '', '## Parts'];
  for (const p of s.parts) { o.push('', '### ' + p.name, '- Kind of job: ' + roleLabel(p.role)); for (const [k, l] of [['does', 'Its job'], ['fear', 'Fears'], ['wants', 'Wants'], ['msg', 'Wants me to know'], ['body', 'Felt in']]) if (p[k]) o.push(`- ${l}: ${p[k]}`); s.links.filter((l) => l.a === p.id).forEach((l) => o.push(`- ${{ guards: 'Guards', odds: 'At odds with', allies: 'Allied with' }[l.kind]}: ${partName(s, l.b)}`)); }
  o.push('', '## Open promises', ...(s.promises.filter((p) => p.state === 'open').map((p) => `- ${p.text} (to ${partName(s, p.partId) || 'a part'})`)));
  return o.join('\n') + '\n';
}
function download(name, type, text) {
  if (native) { native.save(name, type, text); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

function Prefs({ s, set }) {
  const [msg, setMsg] = useState(''), [wipe, setWipe] = useState(false), [pend, setPend] = useState(null);
  const file = async (e) => { const f = e.target.files[0]; if (!f) return; try { const n = clean(JSON.parse(await f.text())); if (!n) throw 0; setPend(n); setMsg(''); } catch (x) { setMsg('That file isn’t a Parley backup. Nothing was changed.'); } e.target.value = ''; };
  const rem = (o) => { const r = { ...s.reminder, ...o }; set((x) => ({ ...x, reminder: r })); native.setReminder(r.on, r.h, r.m); };
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <div class="stack prefs">
      <p class="lab">Look</p><Chips opts={[['auto', 'Follow device'], ['light', 'Light'], ['dark', 'Dark']]} value={s.theme} onPick={(v) => v && set((x) => ({ ...x, theme: v }))} />
      <label class="tog"><input type="checkbox" checked={!s.gentle} onChange={(e) => set((x) => ({ ...x, gentle: !e.target.checked }))} /><span>Longer inward practices<small>Leave off if any of the points on the first screen apply, unless your therapist agrees.</small></span></label>
      {native && <Fragment><label class="tog"><input type="checkbox" checked={s.reminder.on} onChange={(e) => rem({ on: e.target.checked })} /><span>Daily reminder<small>Says only “Who’s here right now?”. It may arrive a little late.</small></span></label>{s.reminder.on && <label>Around<input type="time" value={pad(s.reminder.h) + ':' + pad(s.reminder.m)} onChange={(e) => { const [h1, m1] = e.target.value.split(':').map(Number); if (Number.isFinite(h1)) rem({ h: h1, m: m1 }); }} /></label>}
        <label class="tog"><input type="checkbox" checked={s.secure} onChange={(e) => { const c = e.target.checked; set((x) => ({ ...x, secure: c })); native.setSecure(c); }} /><span>Hide from screenshots<small>Also blanks Parley in the list of recent apps.</small></span></label></Fragment>}
      <h3>Your data</h3>
      <p>Everything is on this device only. {native ? 'Uninstalling the app' : 'Clearing this site’s data'} erases it, so save a backup now and then. A backup is plain text, so keep it somewhere private.</p>
      <button class="btn quiet" onClick={() => download('parley-backup-' + new Date().toISOString().slice(0, 10) + '.json', 'application/json', JSON.stringify(s, null, 1))}>Save a backup</button>
      <label class="btn quiet file">Restore a backup<input type="file" accept="application/json,.json" onChange={file} /></label>
      {pend && <div class="note"><p>This backup has {pend.parts.length} parts and {pend.logs.length} entries. It will replace what’s here now.</p><div class="acts"><button class="btn" onClick={() => { set({ ...pend, onboard: true, reminder: s.reminder, secure: s.secure }); setPend(null); setMsg('Restored.'); }}>Replace</button><button class="btn quiet" onClick={() => setPend(null)}>Cancel</button></div></div>}
      {msg && <p role="status">{msg}</p>}
      {wipe ? <div class="note"><p>Erase every part, entry and promise? This can’t be undone.</p><div class="acts"><button class="btn danger" onClick={(e) => { e.target.closest('dialog').close(); if (native) { native.setReminder(false, 20, 0); native.setSecure(false); } set({ ...blank() }); location.hash = '#/today'; }}>Erase everything</button><button class="btn quiet" onClick={() => setWipe(false)}>Cancel</button></div></div> : <button class="link" onClick={() => setWipe(true)}>Erase everything</button>}
      <p class="hint">Parley {VERSION}. Independent, and not affiliated with the IFS Institute. <a href="#/read/limits" onClick={(e) => e.target.closest('dialog').close()}>Limits and sources</a></p>
    </div>
  );
}

render(<App />, document.getElementById('app'));
if ('serviceWorker' in navigator && WEB && isSecureContext && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
