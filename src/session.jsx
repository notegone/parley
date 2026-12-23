import { h, Fragment } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Flag, SpaceView } from './flag.jsx';
import { steps, summary, cap, low, HOT } from './flows.js';
import { BODY, TOWARD, PRACTICES, ROLES } from './content.js';
import { newPart, uid, RISK, isOpen } from './store.js';

export function Breath({ secs = 90, onDone }) {
  const [t, setT] = useState(0), [on, setOn] = useState(false);
  useEffect(() => { if (!on) return; const i = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(i); }, [on]);
  useEffect(() => { if (on && t >= secs) { setOn(false); onDone && onDone(); } }, [t, on]);
  const k = t % 10, inn = k < 4;
  const word = !on ? (t >= secs ? 'Done' : 'Ready') : inn ? 'In' : 'Out';
  return (
    <div class="breath">
      <div class={'lung ' + (on && inn ? 'full' : '')}><span aria-live="polite">{word}</span></div>
      <button class="btn quiet" onClick={() => { if (t >= secs) setT(0); setOn(!on); }}>{on ? 'Pause' : t && t < secs ? 'Go on' : 'Breathe with this'}</button>
      <p class="hint">In for four, out for six. {on ? Math.max(0, secs - t) + ' seconds left' : Math.round(secs / 10) + ' breaths'}</p>
    </div>
  );
}

function Wait({ quote }) {
  const [t, setT] = useState(0);
  useEffect(() => { const i = setInterval(() => setT((x) => Math.min(30, x + 1)), 1000); return () => clearInterval(i); }, []);
  return <Fragment>{quote && <blockquote>{quote}</blockquote>}<div class="wait" aria-hidden="true"><i style={{ width: t / 0.3 + '%' }} /></div><p class="hint">{t < 30 ? 'Give it half a minute. Go on sooner if you’re ready.' : 'Whatever happened, or didn’t, is fine.'}</p></Fragment>;
}

export function Scale({ value, onInput, label, lo = 'Calm', hi = 'Most stirred up' }) {
  return <label class="scale"><span class="sr">{label}</span><output>{value}</output><input type="range" min="0" max="10" value={value} onInput={(e) => onInput(+e.target.value)} /><span class="ends"><span>{lo}</span><span>{hi}</span></span></label>;
}
export function Chips({ opts, value, onPick }) {
  return <div class="chips" role="group">{opts.map(([v, l]) => <button key={v} type="button" class="chip" aria-pressed={value === v} onClick={() => onPick(value === v ? null : v)}>{l}</button>)}</div>;
}
export function Options({ opts, value, onPick }) {
  return <div class="options" role="group">{opts.map(([v, l]) => <button key={v} type="button" class="option" aria-pressed={value === v} onClick={() => onPick(v)}>{l}</button>)}</div>;
}
export function NewPart({ s, onAdd, suggest = '', reactiveOnly }) {
  const [name, setName] = useState(suggest), [role, setRole] = useState('unsure');
  const roles = Object.keys(ROLES).filter((r) => !(reactiveOnly && r === 'tender'));
  return (
    <form class="newpart" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onAdd(newPart(s, name, role)); }}>
      <label>A name for it<input type="text" maxlength="40" value={name} onInput={(e) => setName(e.target.value)} placeholder="The Checker" /></label>
      <p class="lab">What kind of job does it seem to do?</p>
      <Chips opts={roles.map((r) => [r, ROLES[r].label])} value={role} onPick={(r) => setRole(r || 'unsure')} />
      <p class="hint">{ROLES[role].blurb}</p>
      <button class="btn quiet" disabled={!name.trim()}>Add this part</button>
    </form>
  );
}
function Pick({ s, st, value, onPick, onNew, unknown }) {
  const list = s.parts.filter((p) => p.id !== st.not && !(st.noTender && p.role === 'tender'));
  const [add, setAdd] = useState(!list.length);
  return (
    <Fragment>
      <div class="picks">
        {list.map((p) => <button type="button" key={p.id} class="pick" aria-pressed={value === p.id} onClick={() => { onPick(p.id); setAdd(false); }}><Flag part={p} size={44} /><span>{p.name}</span></button>)}
        {unknown && <button type="button" class="pick" aria-pressed={value === '?'} onClick={() => { onPick('?'); setAdd(false); }}><Flag size={44} /><span>I don’t know</span></button>}
        <button type="button" class="pick" aria-expanded={add} onClick={() => setAdd(!add)}><svg width="44" height="53" viewBox="0 0 100 120" aria-hidden="true"><path d="M15 5V118M34 38H78M56 16V60" stroke="currentColor" stroke-width="5" stroke-linecap="round" /></svg><span>Someone new</span></button>
      </div>
      {add && <NewPart key={st.id} s={s} suggest={st.suggest} reactiveOnly={st.noTender} onAdd={(p) => { onNew(p); setAdd(false); }} />}
    </Fragment>
  );
}

export function Session({ s, set, pid, exit, openGround, openHelp, start }) {
  const pr = PRACTICES.find((p) => p.id === pid);
  const [d, setD] = useState(() => (s.draft && s.draft.pid === pid ? s.draft.d : {}));
  const [tender, setTender] = useState(false);
  const warned = useRef(false), head = useRef(null);
  const part = (id) => s.parts.find((p) => p.id === id);
  const name = (id) => (part(id) ? part(id).name : 'this part');
  const list = steps(pid, d, { name, part });
  let i = Math.max(0, list.findIndex((x) => x.id === d.at));
  const st = list[i];
  const up = (o) => setD((x) => ({ ...x, ...o }));
  useEffect(() => { if (st.kind !== 'done' && Object.keys(d).length) set((x) => ({ ...x, draft: { pid, d, t: Date.now() } })); }, [d]);
  useEffect(() => { window.scrollTo(0, 0); head.current && head.current.focus({ preventScroll: true }); }, [st.id]);

  const risky = (t) => { if (!warned.current && RISK.test(t || '')) { warned.current = true; openHelp(true); return true; } return false; };
  const go = (n) => {
    if (n > 0) {
      if (st.kind === 'text' && risky(d[st.key])) return;
      if (st.kind === 'signs' && risky([d.thought, d.feeling, d.urge].join(' '))) return;
      if ((st.kind === 'promise' && risky(d.promise)) || (st.kind === 'compose' && risky(d.composed))) return;
      const seed = {};
      if (st.kind === 'space' && d[st.id] == null) seed[st.id] = prevSpace(d, st.id);
      if (st.kind === 'scale' && d[st.key] == null) seed[st.key] = 3;
      if (st.kind === 'gate') { const k = st.two ? 'before2' : 'before'; if (d[k] == null) seed[k] = 3; }
      const nd = { ...d, ...seed };
      const l2 = steps(pid, nd, { name, part });
      const j = l2.findIndex((x) => x.id === st.id);
      const nx = l2[j + 1];
      if (!nx) return;
      if (nx.kind === 'done') finish(nd);
      setD({ ...nd, at: nx.id });
    } else if (i > 0) up({ at: list[i - 1].id }); else exit();
  };

  function finish(nd) {
    const sm = summary(pid, nd, name);
    const sp = [nd.space, nd.space3 ?? nd.space2].map((v) => (v == null ? null : v));
    set((x) => {
      const n = { ...x, draft: null };
      n.logs = [{ id: uid(), at: Date.now(), pid, partId: sm.target && sm.target !== '?' ? sm.target : null, partB: nd.partB || null, before: nd.before2 ?? nd.before ?? null, after: nd.after ?? null, space: sp, lines: sm.lines }, ...x.logs];
      if (nd.promise && nd.promise.trim()) n.promises = [{ id: uid(), at: Date.now(), partId: sm.target, partB: nd.partB || null, text: nd.promise.trim(), state: 'open' }, ...x.promises];
      n.parts = x.parts.map((p) => {
        const q = { ...p };
        if (p.id === sm.target) { if (nd.body && (pid !== 'know' || nd.swap !== 'swap')) q.body = nd.body; if (pid === 'know') { if (nd.does) q.does = nd.does; if (nd.fear) q.fear = nd.fear; if (nd.msg) q.msg = nd.msg; } }
        if (pid === 'odds') { if (p.id === nd.partId) { q.wants = nd.aWant; q.fear = q.fear || nd.aFear; } if (p.id === nd.partB) { q.wants = nd.bWant; q.fear = q.fear || nd.bFear; } }
        return q;
      });
      if (pid === 'odds' && nd.partId !== '?' && nd.partB && !x.links.some((l) => l.kind === 'odds' && [l.a, l.b].includes(nd.partId) && [l.a, l.b].includes(nd.partB))) n.links = [...x.links, { id: uid(), a: nd.partId, b: nd.partB, kind: 'odds' }];
      return n;
    });
  }

  const addPart = (key) => (p) => { set((x) => ({ ...x, parts: [...x.parts, p] })); up({ [key]: p.id }); };
  const field = (key, o = {}) => o.short
    ? <input type="text" aria-label={st.title} value={d[key] || ''} placeholder={o.ph} onInput={(e) => up({ [key]: e.target.value })} />
    : <textarea aria-label={st.title} rows={o.big ? 6 : 3} value={d[key] || ''} placeholder={o.ph} onInput={(e) => up({ [key]: e.target.value })} />;
  const flagOf = (id) => <Flag part={part(id)} size={56} />;
  const ok = !st.ok || st.ok(d);
  const showFlag = st.target || (['text', 'toward', 'body', 'wait'].includes(st.kind) && ['know', 'unblend', 'speak', 'rehearse'].includes(pid) && d.partId && st.id !== 'smaller' && st.id !== 'window' ? d.partId : null);
  let body = null;
  switch (st.kind) {
    case 'text': body = field(st.key, st); break;
    case 'scale': body = <Scale label={st.title} value={d[st.key] ?? 3} onInput={(v) => up({ [st.key]: v })} lo={st.key === 'heat' ? 'Easy' : undefined} hi={st.key === 'heat' ? 'Overwhelming' : undefined} />; break;
    case 'gate': { const b = st.two ? 'before2' : 'before', q = st.two ? 'present2' : 'present'; body = <Fragment><Scale label={st.title} value={d[b] ?? 3} onInput={(v) => up({ [b]: v })} /><p class="lab">Do you feel here, in the room?</p><Chips opts={[['yes', 'Yes'], ['no', 'Not really']]} value={d[q]} onPick={(v) => up({ [q]: v })} /></Fragment>; break; }
    case 'breath': body = <Breath />; break;
    case 'hold': body = <Fragment><p>This practice goes better when there’s less going on. That isn’t a failure; it’s the skill of choosing your moment. If you’ve felt like this for a while, a person will help more than an app.</p><div class="stack"><button class="btn" onClick={openGround}>Keep settling</button><button class="btn quiet" onClick={() => openHelp()}>Find someone to talk to</button></div></Fragment>; break;
    case 'pick': body = <Pick s={s} st={st} unknown={!st.noTender} value={d[st.id]} onPick={(v) => up({ [st.id]: v })} onNew={addPart(st.id)} />; break;
    case 'second': body = <Pick s={s} st={st} value={d[st.key]} onPick={(v) => up({ [st.key]: v })} onNew={addPart(st.key)} />; break;
    case 'body': body = <Chips opts={BODY.map((b) => [b, b])} value={d.body} onPick={(v) => up({ body: v })} />; break;
    case 'space': { const v = d[st.id] ?? prevSpace(d, st.id); body = <Fragment><SpaceView part={part(st.target || d.partId)} value={v} /><label class="scale"><span class="sr">{st.title}</span><input type="range" min="0" max="10" step="0.5" value={v} aria-valuetext={v < 3.5 ? 'very close' : v < 7 ? 'some room' : 'plenty of room'} onInput={(e) => up({ [st.id]: +e.target.value })} /><span class="ends"><span>It’s all I can see</span><span>It’s there, I’m here</span></span></label></Fragment>; break; }
    case 'wait': body = <Wait key={st.id} quote={st.quote} />; break;
    case 'read': body = st.quote && <blockquote>{st.quote}</blockquote>; break;
    case 'choice': body = <Options opts={st.opts} value={d[st.key]} onPick={(v) => up({ [st.key]: v })} />; break;
    case 'toward': body = <Fragment><Options opts={TOWARD.map((t) => [t.id, t.label])} value={d[st.key]} onPick={(v) => up({ [st.key]: v })} />{isOpen(d[st.key]) && <p class="hint">Good. That’s enough room to go on.</p>}</Fragment>; break;
    case 'signs': body = (
      <div class="stack">
        <label>A thought<input type="text" value={d.thought || ''} placeholder="They don’t take me seriously" onInput={(e) => up({ thought: e.target.value })} /></label>
        <label>A feeling<input type="text" value={d.feeling || ''} placeholder="Heat, irritation" onInput={(e) => up({ feeling: e.target.value })} /></label>
        <label>An urge to…<input type="text" value={d.urge || ''} placeholder="walk out" onInput={(e) => up({ urge: e.target.value })} /></label>
        <p class="lab">Somewhere in the body</p><Chips opts={BODY.map((b) => [b, b])} value={d.body} onPick={(v) => up({ body: v })} />
      </div>); break;
    case 'compose': { const txt = d.composed ?? compose(d); body = <Fragment><textarea aria-label="What you’ll say" rows="7" value={txt} onInput={(e) => up({ composed: e.target.value })} /><p class="hint">Check: does it describe your side, or accuse theirs?</p></Fragment>; break; }
    case 'promise': body = field('promise', { ph: 'Close the laptop at six on Thursday' }); break;
    case 'loop': body = <Loop a={part(d.partId)} b={part(d.partB)} />; break;
    case 'done': return <Done s={s} set={set} d={d} pid={pid} pr={pr} name={name} exit={exit} openGround={openGround} openHelp={openHelp} start={start} />;
  }
  if (st.kind === 'compose' && d.composed == null) setTimeout(() => up({ composed: compose(d) }), 0);
  return (
    <main class="session" id="main">
      <div class="top"><button class="link" onClick={() => exit()}>Save and leave</button><span class="where">{pr.name}</span></div>
      <progress max={Math.max(list.length, i + 2, { know: 19, odds: 15, rehearse: 13, unblend: 9 }[pid] || 0)} value={i + 1} aria-label="Progress" />
      {showFlag && part(showFlag) && <div class="who">{flagOf(showFlag)}<span>{name(showFlag)}</span></div>}
      <h1 tabindex="-1" ref={head}>{st.title}</h1>
      {st.body && <p class="lead">{st.body}</p>}
      <div class="body">{body}</div>
      <div class="nav">
        <button class="btn quiet" onClick={() => go(-1)}>Back</button>
        {st.kind === 'hold' ? <button class="btn" onClick={() => { set((x) => ({ ...x, draft: null })); exit(true); }}>Finish</button> : <button class="btn" disabled={!ok} onClick={() => go(1)}>Next</button>}
      </div>
      {pid !== 'notice' && st.kind !== 'gate' && st.kind !== 'hold' && <button class="link tenderlink" onClick={() => setTender(true)}>Something painful came up</button>}
      {tender && <Tender s={s} set={set} close={() => setTender(false)} ground={openGround} help={openHelp} risky={risky} leave={() => { set((x) => ({ ...x, draft: null })); exit(true); }} />}
    </main>
  );
}
const prevSpace = (d, id) => (id === 'space3' ? d.space2 ?? d.space ?? 3 : id === 'space2' ? d.space ?? 3 : 3);
export const compose = (d) => `When ${low(d.when)}, a part of me feels ${low(d.feels)}${d.fear && d.fear.trim() ? `, because it’s afraid that ${low(d.fear)}` : ''}. What I’d like is for you to ${low(d.request)}.`;

function Loop({ a, b }) {
  return (
    <svg class="loop" viewBox="0 0 320 170" role="img" aria-label="Each part’s push makes the other push harder">
      <defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor" /></marker></defs>
      <g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M92 58C130 22 190 22 226 56" marker-end="url(#ar)" /><path d="M226 104C190 140 130 140 94 106" marker-end="url(#ar)" /></g>
      <g transform="translate(30 42)"><Flag part={a} size={62} /></g><g transform="translate(230 42)"><Flag part={b} size={62} /></g>
      <text x="160" y="20" text-anchor="middle">pushes, which alarms</text><text x="160" y="154" text-anchor="middle">pushes back, which alarms</text>
    </svg>
  );
}

function Tender({ s, set, close, ground, help, risky, leave }) {
  const ref = useRef(null), [t, setT] = useState(''), [kept, setKept] = useState(false);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={close} onCancel={close}>
      <h2>You can stop here</h2>
      <p>You don’t need to look closer. If it helps, say inwardly: “I see that you’re hurting. I’m not going to dig. I’ll come back to this with someone beside me.”</p>
      <p>Then look up. Feel the chair. Name three things in the room.</p>
      <label>One line to bring to a therapist, if you’d like<input type="text" value={t} disabled={kept} onInput={(e) => setT(e.target.value)} /></label>
      <div class="stack">
        {!kept && t.trim() && <button class="btn quiet" onClick={() => { if (risky(t)) return; set((x) => ({ ...x, bring: [{ id: uid(), at: Date.now(), text: t.trim() }, ...x.bring] })); setKept(true); }}>Keep this line</button>}
        {kept && <p class="hint">Kept, under Record.</p>}
        <button class="btn" onClick={() => { ref.current.close(); ground(); }}>Settle your body</button>
        <button class="btn quiet" onClick={() => { ref.current.close(); help(); }}>Find someone to talk to</button>
        <button class="btn quiet" onClick={() => { ref.current.close(); leave(); }}>End this session</button>
        <button class="link" onClick={() => ref.current.close()}>I’m all right, go back</button>
      </div>
    </dialog>
  );
}

function Done({ d, pid, name, exit, openGround, openHelp, start, s }) {
  const b = d.before2 ?? d.before, rough = d.after != null && (d.after >= HOT + 1 || (b != null && d.after - b >= 3));
  const sm = summary(pid, d, name), p = s.parts.find((x) => x.id === sm.target);
  const last = d.space3 ?? d.space2, moved = d.space != null && last != null ? last - d.space : null;
  const [copied, setC] = useState(false);
  return (
    <main class="session done" id="main">
      {p && <div class="who"><Flag part={p} size={84} /><span>{p.name}</span></div>}
      <h1>{rough ? 'You’re more stirred up than before' : 'Saved'}</h1>
      {rough ? <Fragment><p class="lead">It happens. Don’t start another practice now. Settle first, and tell someone if it lasts.</p><div class="stack"><button class="btn" onClick={openGround}>Settle your body</button><button class="btn quiet" onClick={() => openHelp()}>Find someone to talk to</button></div></Fragment>
        : moved != null && <p class="lead">{moved >= 1 ? 'There’s more room than when you started.' : moved <= -1 ? 'It came closer. That can mean it had something to say.' : 'The distance stayed about the same. You still listened, and that counts with a protector.'}</p>}
      <dl>{sm.lines.map(([k, v]) => <Fragment><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
      <div class="stack">
        {pid === 'speak' && navigator.clipboard && <button class="btn quiet" onClick={() => navigator.clipboard.writeText(d.composed || '').then(() => setC(true), () => {})}>{copied ? 'Copied' : 'Copy the words'}</button>}
        {!rough && pid === 'notice' && d.space != null && d.space < 4 && <button class="btn quiet" onClick={() => start('unblend', { partId: d.partId })}>Ask it for some room</button>}
        <button class={rough ? 'btn quiet' : 'btn'} onClick={() => exit(true)}>Finish</button>
      </div>
    </main>
  );
}
