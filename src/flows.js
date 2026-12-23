// Each practice is a function from the answers so far (d) to the list of steps.
// Because the list is recomputed on every answer, branching and "Back" come for free.
import { TOWARD, ROLES } from './content.js';
import { isOpen } from './store.js';

const T = (id, title, body, o = {}) => ({ id, kind: 'text', title, body, key: id, ...o });
const need = (k) => (d) => !!(d[k] && String(d[k]).trim());

export const HOT = 7, FLOOD = 9; // cautious thresholds of our own, on 0-10

function gate(d, tier) {
  const out = [{ id: 'gate', kind: 'gate', title: 'How are you right now?', body: 'Zero is calm. Ten is the most stirred up you get.', ok: (x) => x.present != null }];
  const limit = tier === 2 ? HOT : FLOOD;
  const hot = d.before >= limit, away = d.present === 'no';
  if (!hot && !away) return [out, true];
  out.push({ id: 'settle', kind: 'breath', title: 'Settle first', body: away ? 'Inward work isn’t a good idea while you feel far away. Look around, name a few things you can see, and breathe out slowly.' : 'That’s a lot to be carrying. Breathe out for longer than you breathe in, for a minute or two.' });
  out.push({ id: 'gate2', kind: 'gate', two: true, title: 'And now?', body: 'Same scale. There’s no right answer.', ok: (x) => x.present2 != null });
  if (d.present2 == null) return [out, true];
  if (d.before2 >= limit || d.present2 === 'no') { out.push({ id: 'hold', kind: 'hold', title: 'Leave it here for now' }); return [out, false]; }
  return [out, true];
}

const after = { id: 'after', kind: 'scale', key: 'after', title: 'How are you now?', body: 'Same scale as at the start.' };
const done = { id: 'done', kind: 'done' };

export function steps(pid, d, ctx) {
  const { name, part } = ctx; // name(id) gives a display name
  const N = name(d.partId);
  const tier = ['know', 'odds', 'rehearse'].includes(pid) ? 2 : 1;
  let [s, go] = pid === 'notice' || pid === 'speak' ? [[], true] : gate(d, tier);
  if (!go) return s;

  if (pid === 'notice') return [
    T('cue', 'What’s going on?', 'One line is plenty. What just happened, or what are you noticing?', { ph: 'They changed the plan again', ok: need('cue') }),
    { id: 'signs', kind: 'signs', title: 'How is it showing up?', body: 'Fill in whichever ones are there.' },
    { id: 'partId', kind: 'pick', title: 'Who is this?', body: 'Has this part turned up before?', ok: need('partId') },
    { id: 'space', kind: 'space', title: `How close is ${N}?`, body: 'Drag until the picture matches. Close means it’s all you can see.' },
    { id: 'say', kind: 'read', title: 'Say it once, slowly', body: 'These words put a little distance between you and the feeling.', quote: `A part of me ${d.urge ? 'wants to ' + low(d.urge) : 'is here'}. I notice it, and I’m here too.` },
    done,
  ];

  if (pid === 'unblend') {
    s.push(
      { id: 'partId', kind: 'pick', title: 'Who has taken over?', body: 'Pick the loudest one. You can choose “I don’t know”.', ok: need('partId') },
      { id: 'body', kind: 'body', title: `Where do you feel ${N}?`, body: 'Give it your attention for a few breaths. You’re only finding it.' },
      { id: 'space', kind: 'space', title: `How close is ${N}?`, body: 'Drag until the picture matches how it feels.' },
      { id: 'ask', kind: 'wait', title: 'Ask for a little room', body: 'Say this inwardly, then wait and see what happens.', quote: 'I’m not trying to get rid of you. Would you give me a bit of room, so I can listen to you?' },
      { id: 'space2', kind: 'space', title: 'And now?', body: 'Move it only if something moved.' },
    );
    if (d.space2 != null && d.space2 - (d.space ?? 3) < 1) s.push(
      T('worry', 'It’s staying close. Ask why', `“What are you worried would happen if you gave me room?” Write the first answer that comes.`, { ph: 'You’d forget how serious this is' }),
      { id: 'thank', kind: 'wait', title: 'Let it know you heard', body: 'You don’t have to agree with it.', quote: d.worry ? `You’re worried that ${low(d.worry)}. Thank you for telling me. I won’t forget.` : 'Thank you for looking out for me. I’ll stay with you.' },
      { id: 'space3', kind: 'space', title: 'One last look', body: 'A part that stays close has a reason. Hearing the reason is the practice.' },
    );
    s.push(after, done);
    return s;
  }

  if (pid === 'speak') return [
    { id: 'partId', kind: 'pick', title: 'Who wants to speak?', body: 'The part with something to say to someone.', ok: need('partId') },
    T('raw', 'What does it want to blurt out?', 'Uncensored. Nobody else sees this.', { ph: 'You never think about anyone but yourself', ok: need('raw') }),
    T('when', 'What happened, as a camera would see it?', 'Leave out what it means. Finish the sentence “When…”', { ph: 'the meeting was moved without asking me', ok: need('when') }),
    T('feels', 'What does this part feel?', '“A part of me feels…” One or two words.', { ph: 'overlooked', short: true, ok: need('feels') }),
    T('fear', 'What is it afraid of?', '“…because it’s afraid that…” You can skip this.', { ph: 'my time doesn’t count' }),
    T('request', 'What would you like?', 'You, not the part. Something the other person could actually do.', { ph: 'check with me before moving things', ok: need('request') }),
    { id: 'compose', kind: 'compose', title: 'Speaking for it', body: 'Edit until it sounds like you. Try it out loud.' },
    done,
  ];

  if (pid === 'know') {
    let P = N, target = d.partId, open = false;
    s.push(
      { id: 'partId', kind: 'pick', noTender: true, title: 'Find', body: 'Choose a protector: a part that does something. Start with one that’s mildly annoying, not the hardest.', ok: need('partId') },
      { id: 'body', kind: 'body', title: 'Focus', body: `Turn toward ${N}. Where is it, in or around your body?` },
      T('looks', 'Flesh it out', 'However it comes: a picture, a voice, a posture, a mood. If nothing comes, write that.', { ph: 'Arms crossed, tapping its foot' }),
      { id: 'space', kind: 'space', title: `How close is ${N}?`, body: 'Drag until the picture matches.' },
    );
    for (let i = 0; i < 3; i++) {
      s.push({ id: 't' + i, kind: 'toward', key: 't' + i, title: i ? `How do you feel toward ${P} now?` : `How do you feel toward ${P}?`, body: i ? 'Check again.' : 'This is the hinge of the practice. Answer truthfully, not kindly.', ok: need('t' + i) });
      const t = d['t' + i];
      if (!t) return s;
      if (isOpen(t)) { open = true; break; }
      if (i === 2) break;
      const tw = TOWARD.find((x) => x.id === t);
      let who = null;
      if (tw.suggest) {
        s.push({ id: 'w' + i, kind: 'second', key: 'w' + i, not: target, suggest: tw.suggest, title: 'That’s another part answering', body: `Someone in you has a view about ${P}. That’s normal, and it has its reasons. Who is it?`, ok: need('w' + i) });
        if (!d['w' + i]) return s;
        who = name(d['w' + i]);
      }
      s.push({ id: 'r' + i, kind: 'wait', title: who ? `Ask ${who} for room` : `${cap(P)} is in your seat`, body: who ? 'Tell it you see why it feels that way. Then ask.' : 'When a part feels like plain fact, it hasn’t stepped back yet. Ask it directly.', quote: who ? `I hear you. Would you relax for a few minutes, so I can listen to ${P}? You can come back any time.` : 'I want to hear you, and I can’t while you’re speaking as me. Would you sit across from me instead?' });
      if (i === 1) {
        s.push({ id: 'swap', kind: 'choice', key: 'swap', title: who ? `${cap(who)} may need to go first` : 'It isn’t ready, and that’s fine', body: who ? 'Two tries is plenty. The part in the way is often the right one to listen to today.' : 'Two tries is plenty. Pushing would teach it that you don’t listen.', opts: [...(who ? [['swap', `Listen to ${who} instead`]] : []), ['stay', `Check once more with ${P}`], ['stop', 'Finish here for today']], ok: need('swap') });
        if (!d.swap) return s;
        if (d.swap === 'stop') { s.push(after, done); return s; }
        if (d.swap === 'swap' && who) { target = d['w' + i]; P = who; }
      }
    }
    if (!open) { s.push({ id: 'enough', kind: 'read', title: 'That’s enough for today', body: 'You found out who’s standing in front. That’s real progress, and next time you can start with them.' }, after, done); return s; }
    s.push(
      T('does', 'Befriend: what’s its job?', `Ask ${P} how it tries to help you. Write what comes, in its words.`, { ph: 'I keep you from looking foolish', ok: need('does'), target }),
      T('msg', 'What does it want you to know?', 'Perhaps how hard it works, or how tired it is. Let it be brief.', { ph: 'I never get a day off', target }),
      T('fear', 'Fears', `“What are you afraid would happen if you stopped?” This is the question that explains the rest.`, { ph: 'Everyone would see that you don’t know what you’re doing', ok: need('fear'), target }),
      { id: 'tender', kind: 'choice', key: 'tender', title: 'Is it guarding something that hurts?', body: 'Only say what you already sense. There’s no need to look.', opts: [['yes', 'Yes, I think so'], ['no', 'No, or I can’t tell']], ok: need('tender') },
    );
    if (d.tender === 'yes') s.push({ id: 'door', kind: 'read', title: 'Then stop at the door', body: `You don’t need to see what’s behind ${P}. Meeting it is work to do with a therapist. For now, let it know you’ve noticed.`, quote: 'I know someone’s there. I’m not coming in today. I won’t pretend you don’t exist.' });
    s.push(
      T('reply', `Write back to ${P}`, 'Speak to it as “you”. Thank it for the aim, even if you’d like a different method.', { ph: 'You’ve been trying to keep me safe from…', big: true, ok: need('reply'), target }),
      { id: 'promise', kind: 'promise', title: 'One small promise', body: `What could you do this week that ${P} would notice? Make it small enough to keep. You can skip this.` },
      { id: 'space2', kind: 'space', target, title: `Where is ${P} now?`, body: 'It doesn’t have to have moved.' },
      after, done,
    );
    return s;
  }

  if (pid === 'odds') {
    const A = name(d.partId), B = name(d.partB);
    s.push(
      { id: 'partId', kind: 'pick', noTender: true, title: 'Who’s on one side?', body: 'Think of a decision or habit where you’re stuck. Pick one voice.', ok: need('partId') },
      { id: 'partB', kind: 'pick', noTender: true, not: d.partId, title: 'And on the other?', body: `Who pushes back when ${A} gets its way?`, ok: need('partB') },
      T('aWant', `${cap(A)}: what does it want?`, 'Its best case, in its own words.', { ph: 'To finally get this finished', ok: need('aWant'), target: d.partId }),
      T('aFear', `What does it fear if ${B} wins?`, '', { ph: 'Nothing would ever get done', ok: need('aFear'), target: d.partId }),
      T('bWant', `${cap(B)}: what does it want?`, 'Give it the same time and the same respect.', { ph: 'To stop being pushed', ok: need('bWant'), target: d.partB }),
      T('bFear', `What does it fear if ${A} wins?`, '', { ph: 'There’d be no life left', ok: need('bFear'), target: d.partB }),
      { id: 'loop', kind: 'loop', title: 'Why it stays stuck', body: 'Each side treats the other as the danger, so each push gets a push back. Backing one side feeds the loop.' },
      { id: 't0', kind: 'choice', key: 't0', title: 'Are you taking sides?', body: 'Look at both flags. Notice whether you’re leaning.', opts: [['even', 'I can see both'], ['a', `I’m with ${A}`], ['b', `I’m with ${B}`]], ok: need('t0') },
    );
    if (d.t0 === 'a' || d.t0 === 'b') { const w = d.t0 === 'a' ? A : B; s.push({ id: 'r0', kind: 'wait', title: `Ask ${w} for room`, body: 'It has probably moved into your seat.', quote: 'I’ve heard you, and I’ll keep hearing you. I need to sit in the middle for a minute.' }); }
    s.push(
      T('shared', 'What are they both protecting?', 'Opponents inside one person nearly always want something in common.', { ph: 'That I’m all right in the end' }),
      T('truce', 'Offer a truce', 'A small trial, for a few days, that takes both fears seriously. You decide, after hearing them.', { ph: 'Work until six, then the evening is really off', big: true, ok: need('truce') }),
      { id: 'promise', kind: 'promise', from: 'truce', title: 'Will you keep it?', body: 'Write the piece you’ll actually do. Both sides will be watching.' },
      after, done,
    );
    return s;
  }

  if (pid === 'rehearse') {
    s.push(
      T('scene', 'Pick a moment', 'Something coming up, or something that keeps happening. Not the worst one.', { ph: 'My manager asks for an update in front of everyone', ok: need('scene') }),
      { id: 'heat', kind: 'scale', key: 'heat', title: 'How hard would it be?', body: 'For practice, a three or four is ideal.' },
    );
    if (d.heat >= 6) s.push({ id: 'smaller', kind: 'text', key: 'scene2', title: 'Try a smaller one', body: 'You learn this at low heat first. What’s an easier version of the same thing?', ph: 'A colleague asks me the same question by email', ok: need('scene2') });
    s.push(
      { id: 'window', kind: 'wait', title: 'Watch through a window', body: 'Picture it happening to you, out there, on the other side of glass. You’re in here. Keep your eyes open if you like.', quote: d.scene2 || d.scene || '' },
      { id: 'partId', kind: 'pick', title: 'Who jumped up?', body: 'The first part that wanted to do something.', ok: need('partId') },
      T('urge', `What does ${N} want to do?`, '', { ph: 'Explain everything at once', ok: need('urge'), target: d.partId }),
      { id: 'lead', kind: 'wait', title: 'Offer to go in first', body: 'Then wait for an answer.', quote: 'I can see what you want to do. Would you let me handle this one, with you right behind me?' },
      { id: 'space', kind: 'space', title: `How close is ${N}?`, body: 'Go on when you have at least a little room. If you don’t, that’s useful to know too.' },
      T('act', 'Run it again, with you in front', 'What do you do or say in the first ten seconds?', { ph: 'Breathe out, say “Let me check and get back to you by noon”', big: true, ok: need('act') }),
      { id: 'plan', kind: 'read', title: 'Your plan', body: 'Read it twice. It’s saved in your record.', quote: `When ${low(d.scene2 || d.scene || '…')}, and ${N} wants to ${low(d.urge || '…')}, I’ll ${low(d.act || '…')}.` },
      after, done,
    );
    return s;
  }
  return s;
}

export const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
// Lower the first letter for use inside a sentence, but leave "I", "I'm" and acronyms alone.
export function low(t) {
  t = (t || '').trim().replace(/[.!]+$/, '');
  if (!t || /^I\b/.test(t) || /^[A-Z]{2}/.test(t)) return t;
  return t[0].toLowerCase() + t.slice(1);
}

// What a finished session writes down.
export function summary(pid, d, name) {
  const L = [];
  const add = (k, v) => v && String(v).trim() && L.push([k, String(v).trim()]);
  const sw = d.swap === 'swap' && d.w1;
  const t = sw ? d.w1 : d.partId;
  if (pid === 'notice') { add('What happened', d.cue); add('Thought', d.thought); add('Feeling', d.feeling); add('Body', d.body); add('Urge', d.urge); }
  if (pid === 'unblend') { add('Where', d.body); add('What worried it', d.worry); }
  if (pid === 'speak') { add('From it', d.raw); add('For it', d.composed); }
  if (pid === 'know') {
    if (sw) add('Started with', name(d.partId));
    add('How it came', d.looks); add('Its job', d.does); add('It wants me to know', d.msg); add('It fears', d.fear); add('I wrote back', d.reply);
  }
  if (pid === 'odds') { add(name(d.partId) + ' wants', d.aWant); add('and fears', d.aFear); add(name(d.partB) + ' wants', d.bWant); add('and fears', d.bFear); add('Both protect', d.shared); add('Truce', d.truce); }
  if (pid === 'rehearse') { add('The moment', d.scene2 || d.scene); add('It wanted to', d.urge); add('I’ll', d.act); }
  return { target: t, lines: L };
}
export const roleLabel = (r) => ROLES[r].label + (ROLES[r].ifs ? ` (${ROLES[r].ifs})` : '');
