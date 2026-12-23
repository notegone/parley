// All words the app teaches with. Kept apart from the code so they are easy to review and edit.

export const ROLES = {
  proactive: { label: 'Plans ahead', ifs: 'manager', blurb: 'Works before anything goes wrong: controls, prepares, pleases, criticises, avoids.' },
  reactive: { label: 'Rushes in', ifs: 'firefighter', blurb: 'Acts once a feeling has broken through: distracts, numbs, lashes out, escapes.' },
  tender: { label: 'Carries hurt', ifs: 'exile', blurb: 'Holds the pain the others guard. In this app you note it and leave it be.' },
  unsure: { label: 'Not sure yet', ifs: '', blurb: 'You can decide later. The job matters more than the label.' },
};

export const BODY = ['Head', 'Jaw', 'Throat', 'Shoulders', 'Chest', 'Stomach', 'Hands', 'Legs', 'All over', 'Not in the body'];

// How you feel toward a part. open = enough room to go on; otherwise another part is answering.
export const TOWARD = [
  { id: 'curious', label: 'Curious about it', open: true },
  { id: 'warm', label: 'Warm or caring', open: true },
  { id: 'thankful', label: 'Thankful to it', open: true },
  { id: 'calm', label: 'Calm, I can just look at it', open: true },
  { id: 'annoyed', label: 'Annoyed with it', suggest: 'Annoyed one' },
  { id: 'gone', label: 'I want it gone', suggest: 'One who wants it gone' },
  { id: 'afraid', label: 'Afraid of it', suggest: 'Wary one' },
  { id: 'ashamed', label: 'Ashamed of it', suggest: 'Embarrassed one' },
  { id: 'fix', label: 'I need to fix it', suggest: 'Fixer' },
  { id: 'true', label: 'It’s simply right', suggest: null },
  { id: 'nothing', label: 'Nothing, or numb', suggest: 'Numb one' },
];

export const PRACTICES = [
  { id: 'notice', name: 'Notice who’s here', mins: 2, tier: 1, line: 'Catch one part in the act and write down how it showed up.' },
  { id: 'unblend', name: 'Make some room', mins: 5, tier: 1, line: 'When a part has taken over, ask it for a little space.' },
  { id: 'speak', name: 'Speak for a part', mins: 5, tier: 1, line: 'Turn what a part wants to blurt out into something you can say.' },
  { id: 'know', name: 'Get to know a protector', mins: 15, tier: 2, line: 'Six steps, from finding a part to hearing what it fears.' },
  { id: 'odds', name: 'Two parts at odds', mins: 15, tier: 2, line: 'Hear both sides of an inner standoff and offer a truce.' },
  { id: 'rehearse', name: 'Rehearse a hard moment', mins: 10, tier: 2, line: 'Practise staying in the lead before the real thing.' },
];

export const DECKS = {
  open: { name: 'Enough room, or another part?', ask: 'Someone is asked how they feel toward a part. They say:', a: ['Enough room to go on', 'Another part is answering'] },
  job: { name: 'What kind of job is it doing?', ask: 'Which job does this look like?', a: ['Plans ahead', 'Rushes in', 'Carries hurt'] },
  forr: { name: 'From it, or for it?', ask: 'Is this speaking from a part, or for it?', a: ['From the part', 'For the part'] },
  next: { name: 'What next?', ask: 'What’s the best next move?', a: null },
};

export const CARDS = [
  ['open', '“I’m curious why it works so hard.”', 0, 'Curiosity with no agenda is the most common sign that you, not another part, are listening.'],
  ['open', '“It’s pathetic. I want it to stop.”', 1, 'Contempt belongs to a second part, often one that finds the first embarrassing. Ask that one for room first.'],
  ['open', '“I appreciate it, and if I’m nice it might finally leave.”', 1, 'Kindness with a hidden goal. A part that wants the other gone is borrowing a friendly voice, and protectors notice.'],
  ['open', '“I can see it over there. It looks tired.”', 0, 'There’s distance, and an observation without a demand. You can go on.'],
  ['open', '“I feel so sorry for it I can’t stop crying.”', 1, 'This is feeling as the part, not being with it. Compassion has some steadiness. Ask for a little more room.'],
  ['open', '“What do you mean, a part? It’s just true that I’m behind.”', 1, 'When a part feels like plain fact, it’s fully in your seat. Try the words “a part of me believes I’m behind”.'],
  ['open', '“A bit wary, but I’d like to hear it out.”', 0, 'You don’t need perfect calm. Willingness and some interest are enough to go on slowly.'],
  ['open', '“I should be more compassionate toward it.”', 1, '“Should” usually marks a part that wants to do this exercise properly. Thank it, and ask it to relax.'],
  ['open', '“Nothing. I’m blank.”', 1, 'Blankness is often a part doing its job by going quiet. It can be the one you listen to today.'],
  ['open', '“I get why it does that, even though it costs me.”', 0, 'Seeing the reason and the cost together is a sign of room.'],
  ['open', '“I need to work out exactly where it came from.”', 1, 'An analysing part has stepped in. Understanding can come later, from the part itself, without a hunt.'],

  ['job', 'Rereads an email nine times before sending it.', 0, 'It works in advance so that criticism never arrives.'],
  ['job', 'Three hours of scrolling, straight after a call that stung.', 1, 'It came after the sting, to put the feeling out fast.'],
  ['job', 'A sudden heavy sense of being unwanted when a friend cancels.', 2, 'This is the hurt itself, not a strategy for avoiding it. Note it, and don’t dig.'],
  ['job', 'Says yes before you’ve checked your calendar.', 0, 'Pleasing people ahead of time keeps rejection away.'],
  ['job', 'Snaps at your partner the second you feel blamed.', 1, 'Anger that arrives in an instant covers something softer.'],
  ['job', 'Tells you you’re lazy each morning before you start work.', 0, 'Inner critics usually plan ahead: if it’s hard on you first, nobody else gets the chance.'],
  ['job', 'Books a flight at 2 a.m. after a row.', 1, 'Escape, triggered by distress and careless of the cost, is typical of a part that rushes in.'],
  ['job', 'Turns every feeling into a spreadsheet.', 0, 'Analysis can be a very respectable way of keeping feelings at arm’s length.'],
  ['job', 'A small, frightened feeling that you’ve done something terribly wrong.', 2, 'Fear and shame held on their own, with no plan attached, are what the others protect.'],
  ['job', 'Plans every hour of the holiday so nothing can go wrong.', 0, 'Same behaviour as good organisation. What makes it a protector is what it fears if it stops.'],
  ['job', 'Shopping: sometimes a weekly plan, sometimes a spree after bad news. The spree is…', 1, 'The same activity can belong to either job. Timing tells you: before the feeling, or after it.'],

  ['forr', '“You never listen to me!”', 0, 'The part has the microphone.'],
  ['forr', '“Part of me gets loud when I think I’m not being heard.”', 1, 'You’re reporting on it while staying in your seat.'],
  ['forr', '“A part of me thinks you’re a terrible person.”', 0, 'The right words, used as a wrapper for an attack. Speaking for a part describes your side.'],
  ['forr', '“I notice I’m bracing. Something in me expects bad news.”', 1, 'No magic phrase needed. Noticing and naming is enough.'],
  ['forr', '“Fine. Do whatever you want.”', 0, 'A withdrawing part is speaking. For it: “part of me wants to give up on this conversation.”'],
  ['forr', '“I’d like to help, and part of me is already exhausted. Can I answer tomorrow?”', 1, 'It names both sides and makes a clear request.'],
  ['forr', '“That was my angry part, so it isn’t my fault.”', 0, 'Parts explain what you do. They don’t excuse it. You still own the repair.'],
  ['forr', '“Part of me is scared this will end like last time. I’m still in.”', 1, 'The fear gets a voice, and you keep the decision.'],

  ['next', 'You ask a part for room. It doesn’t budge.', 0, 'Refusal is information. A protector gives room when its worry is heard, not when it’s pushed.', ['Ask what worries it about giving you room', 'Ask again, more firmly', 'Picture it in a box']],
  ['next', 'Halfway through, you feel far away and the room seems unreal.', 1, 'That’s a sign to stop the inward work. Come back to your senses. If it happens often, raise it with a professional.', ['Go deeper to find out why', 'Stop, open your eyes, ground yourself', 'Finish the exercise quickly']],
  ['next', 'A protector says it’s guarding “something small and sad”.', 2, 'Going past a protector to the hurt it guards is the step most likely to flood you. Alone, you stop at the door.', ['Ask to meet it now', 'Tell it there’s nothing to be sad about', 'Say you hear that, and don’t go further alone']],
  ['next', 'You feel irritated with the anxious part you’re trying to hear.', 0, 'Irritation is a second part. Until it has some room, the anxious one won’t trust you.', ['Ask the irritated part for room', 'Push through and be kind anyway', 'Give up for today']],
  ['next', 'One part wants to quit your job. Another is terrified of quitting.', 1, 'Backing one side makes the other push harder. Hearing both is what loosens the lock.', ['Pick the wiser one', 'Hear what each is afraid of', 'Outvote the scared one']],
  ['next', 'A vague image comes up and you wonder if it’s a forgotten memory.', 2, 'Images in this kind of work aren’t evidence. They can be true, partly true or invented, and searching makes invention more likely.', ['Search for more detail', 'Ask your family whether it happened', 'Treat it as an image, and don’t search']],
  ['next', 'A part agrees to try something new if you rest on Sunday.', 0, 'Trust is built the ordinary way, by doing what you said.', ['Write the promise down and keep it', 'Say thanks and move on', 'Ask for a better deal']],
  ['next', 'You’re furious right now and open this app.', 1, 'High arousal is a bad moment for deep listening. Settle first; the part will still be there.', ['Start a 15-minute session', 'Settle your body, then make some room', 'Practise a few cards']],
  ['next', 'Your critic says it wants you to be safe from failure.', 0, 'You can honour the aim without agreeing with the method.', ['Thank it for the aim', 'Prove that its method fails', 'Tell it to retire']],
].map(([deck, q, a, why, opts], i) => ({ id: 'c' + i, deck, q, a, why, opts: opts || DECKS[deck].a }));

export const SOURCES = [
  { k: 'buys', t: 'Buys 2025, scoping review of 27 IFS studies', u: 'https://doi.org/10.1080/13284207.2025.2533127', d: 'abstract' },
  { k: 'joss', t: 'Joss et al. 2026a, randomised trial of an IFS group programme for PTSD', u: 'https://doi.org/10.1037/tra0002089', d: 'abstract' },
  { k: 'iso', t: 'Joss et al. 2026b, follow-up analysis on isolation', u: 'https://doi.org/10.1038/s41598-026-62570-8', d: 'abstract' },
  { k: 'shadick', t: 'Shadick et al. 2013, randomised trial in rheumatoid arthritis', u: 'https://doi.org/10.3899/jrheum.121465', d: 'abstract' },
  { k: 'haddock', t: 'Haddock et al. 2016, pilot trial in depression', u: 'https://doi.org/10.1111/jmft.12184', d: 'abstract' },
  { k: 'ally', t: 'Ally et al. 2026, what changes during an IFS programme', u: 'https://doi.org/10.3389/fpsyg.2026.1892071', d: 'full text' },
  { k: 'patihis', t: 'Patihis 2026, UK survey on recovered memories in therapy', u: 'https://doi.org/10.1080/09658211.2026.2714175', d: 'abstract' },
  { k: 'francis', t: 'Francis et al. 2026, review of treatments for borderline personality disorder', u: 'https://doi.org/10.1016/j.jpsychires.2026.01.002', d: 'abstract' },
  { k: 'brown', t: 'Brownstone et al. 2024, critique of the spread of IFS', u: 'https://societyforpsychotherapy.org/internal-family-systems-exploring-its-problematic-popularity/', d: 'summary' },
  { k: 'guo', t: 'Meta-analysis of 48 self-distancing studies', u: 'https://philpapers.org/rec/GUOROE', d: 'abstract' },
  { k: 'wakelin', t: 'Wakelin et al. 2021, self-compassion and self-criticism, meta-analysis', u: 'https://doi.org/10.1002/cpp.2586', d: 'abstract' },
  { k: 'fs', t: 'Worksheet on the six steps, after Anderson, Sweezy and Schwartz 2017', u: 'https://positivepsychology.com/wp-content/uploads/2021/12/6Fs-Internal-Family-System.pdf', d: 'excerpt' },
];

// Body strings may hold [k] markers that link to SOURCES.
export const ARTICLES = [
  { id: 'model', title: 'The idea in one page', body: [
    'Internal Family Systems (IFS) was developed by Richard Schwartz, a family therapist who noticed that clients described inner “parts” that behaved like members of a family. The model treats that as normal, not as a disorder.',
    '# Three kinds of job',
    'Some protectors plan ahead to stop pain happening (IFS calls them managers). Others rush in once pain has broken through (firefighters). Both guard parts that carry hurt (exiles).',
    '# The one who listens',
    'IFS uses “Self” for the calm, curious, caring stance that’s there when parts give you room. It isn’t another part, and you don’t have to manufacture it. This app often just says “you”.',
    '# What practice is',
    'Mostly one move, repeated: notice that a part has your seat, ask it for a little room, and listen to it from there. The six steps for a protector are find, focus, flesh out, feel toward, befriend and fears. [fs]',
    'Whether parts are real things or a useful way of speaking is open. The practice doesn’t need you to settle it.',
  ]},
  { id: 'system', title: 'Parts as a control system', body: [
    'IFS borrowed its logic from family systems therapy, so it reads well as feedback loops. This page is our translation, not a research finding.',
    '# A protector is a balancing loop',
    'It has a sensor (a cue that looks like old danger), a set point (never feel that again) and an actuator (criticise, please, numb). It works in the short run, which is why it persists.',
    '# Suppression adds gain',
    'Fight a protector and its alarm reads the fight as more danger, so it pushes harder. That’s why “just stop it” tends to fail.',
    '# Two parts at odds is escalation',
    'Each side treats the other’s move as the threat and answers it. An inner taskmaster and an inner procrastinator are a common pair. More effort on either side feeds the loop.',
    '# Where the leverage is',
    'Not in the actuator. Making room adds delay between cue and action. Hearing the fear updates the set point. Keeping small promises updates the model the part has of you.',
  ]},
  { id: 'evidence', title: 'What the research shows', body: [
    '# Promising, and thin',
    'A 2025 review found 27 studies: 17 were case studies and only two were randomised trials. [buys]',
    'In a 2026 trial with 60 adults with PTSD, an IFS group improved, and so did a comparison group built around nature videos. The two didn’t differ significantly. [joss] A later analysis suggests that feeling less alone did part of the work in both. [iso]',
    'In 79 people with rheumatoid arthritis, nine months of IFS was followed by less pain and, a year later, fewer depressive symptoms than an education group. Disease activity and anxiety showed no lasting change. [shadick]',
    'In 37 college women with depression, IFS and standard therapy (CBT or interpersonal) both helped, with no significant difference. [haddock]',
    '# What may be doing the work',
    'In 30 people in an IFS programme, self-compassion and the ability to step back from thoughts rose while PTSD symptoms fell. There was no comparison group, so cause isn’t shown. [ally]',
    'Outside IFS, seeing an experience from a distance slightly reduces emotional reactions, and doing it with both images and words works better than images alone. [guo] That’s why this app pairs flags with writing. Self-compassion exercises reduce self-criticism by a medium amount. [wakelin]',
    '# What nobody has shown',
    'We found no trial of IFS practised alone with an app, and this app hasn’t been tested. Treat it as practice and reflection, not treatment.',
  ]},
  { id: 'limits', title: 'Limits, and when to have company', body: [
    '# Why it stops at the door',
    'In full IFS therapy, a trained therapist helps the client meet the hurt parts and let go of what they carry. This app leaves that step out on purpose. It’s where people are most likely to be flooded, and no app can notice that for you.',
    '# Images aren’t evidence',
    'In a UK survey, recovered memories of abuse in therapy were most associated with three approaches, IFS among them. [patihis] Memory can be shaped by searching. So you won’t be asked how old a part is or when it began, and anything that arises here should be held as an image, not a fact.',
    '# When to have a professional alongside',
    'Critics warn that dividing experience into parts may be disorganising for people who struggle to tell what’s real, and that complex trauma and dissociation call for careful, phased treatment. [brown] For borderline personality disorder with depression or anxiety, other therapies have trials and IFS had none in a 2026 review. [francis]',
    'Eating disorders, addiction, and thoughts of suicide also need real people. Use the help button at the top of any screen.',
    '# If practice makes things worse',
    'Stop. Feeling stirred up for an hour can happen. Feeling worse for days, losing time or feeling unreal means it’s time to talk to someone.',
    '# Who made this',
    'Parley is an independent project. It isn’t affiliated with or endorsed by the IFS Institute, and it’s no substitute for a trained therapist. The thresholds that send you to grounding are our cautious judgement, not published cut-offs.',
  ]},
];

export const REGIONS = {
  ca: { name: 'Canada', lines: [['Suicide crisis helpline', '9-8-8', 'Call or text, any hour', 'tel:988'], ['Emergency', '9-1-1', 'If someone’s safety is at risk', 'tel:911']] },
  us: { name: 'United States', lines: [['Suicide and crisis lifeline', '988', 'Call or text, any hour', 'tel:988'], ['Emergency', '911', 'If someone’s safety is at risk', 'tel:911']] },
  uk: { name: 'UK and Ireland', lines: [['Samaritans', '116 123', 'Free, any hour', 'tel:116123'], ['Emergency', '999 or 112', 'If someone’s safety is at risk', 'tel:112']] },
  xx: { name: 'Somewhere else', lines: [['Find a helpline', 'findahelpline.com', 'Lists by country', 'https://findahelpline.com'], ['Emergency', '112 or your local number', 'If someone’s safety is at risk', 'tel:112']] },
};
