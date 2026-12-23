"""Walks every practice in a real browser. Run: python3 tools/test.py [page.html]"""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'docs/index.html').resolve().as_uri()
SH = pathlib.Path('/tmp/shots'); SH.mkdir(exist_ok=True)
errs = []
def shot(p, n): p.wait_for_timeout(320); p.screenshot(path=str(SH / (n + '.png')))
def h1(p): return p.locator('h1').first.inner_text()
def state(p): return json.loads(p.evaluate("localStorage.getItem('parley.v1')"))
def nxt(p): p.locator('.session .nav .btn').last.click(); p.wait_for_timeout(40)
def slide(p, v): p.locator('.session input[type=range]').first.evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", v); p.wait_for_timeout(30)
def add(p, name, role='Plans ahead'):
    if not p.locator('.newpart').count(): p.get_by_role('button', name='Someone new').click()
    p.locator('.newpart input').fill(name); p.locator('.newpart').get_by_role('button', name=role).click(); p.get_by_role('button', name='Add this part').click(); p.wait_for_timeout(40)
def begin(p, name): p.goto(SRC + '#/practise'); p.locator('.prac', has_text=name).click(); p.wait_for_timeout(60)
def gate(p, v=3): slide(p, v); p.get_by_role('button', name='Yes', exact=True).click(); nxt(p)
def finish(p):
    slide(p, 3); nxt(p); assert h1(p) == 'Saved', h1(p); p.get_by_role('button', name='Finish').click(); p.wait_for_timeout(60)
def text(p, t): p.locator('.session .body textarea, .session .body input[type=text]').first.fill(t); nxt(p)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    p = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, timezone_id='America/Toronto').new_page()
    p.on('pageerror', lambda e: errs.append(str(e))); p.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    p.goto(SRC); shot(p, '01-welcome'); p.get_by_role('button', name='Continue').click(); shot(p, '02-check'); p.get_by_role('button', name='None of these').click(); shot(p, '03-empty')
    # notice
    p.get_by_role('button', name='Notice who').click(); text(p, 'They changed the plan again')
    p.get_by_label('A thought').fill('They don’t respect my time'); p.get_by_label('An urge to').fill('Send a sharp reply'); p.get_by_role('button', name='Chest').click(); shot(p, '04-signs'); nxt(p)
    add(p, 'The Checker'); shot(p, '05-pick'); nxt(p); slide(p, 1); shot(p, '06-close'); slide(p, 8); shot(p, '07-far'); slide(p, 2); nxt(p)
    assert 'wants to send a sharp reply' in p.locator('blockquote').inner_text(); nxt(p); assert h1(p) == 'Saved'; shot(p, '08-saved')
    # straight into unblend, no movement -> asks why
    p.get_by_role('button', name='Ask it for some room').click(); p.wait_for_timeout(80); gate(p); assert p.locator('.pick[aria-pressed=true]').count() == 1; nxt(p); nxt(p); slide(p, 2); nxt(p); shot(p, '09-ask'); nxt(p); nxt(p)
    assert 'staying close' in h1(p), h1(p); text(p, 'You’d send something careless'); assert 'careless' in p.locator('blockquote').inner_text(); nxt(p); slide(p, 5); nxt(p); finish(p)
    # know: not open -> second part -> not open -> swap -> open
    begin(p, 'Get to know'); gate(p); p.locator('.pick', has_text='Checker').click(); nxt(p); p.get_by_role('button', name='Jaw').click(); nxt(p); text(p, 'Clipboard, tapping foot'); slide(p, 3); nxt(p)
    shot(p, '10-toward'); p.get_by_role('button', name='I want it gone').click(); nxt(p); assert 'another part' in h1(p); shot(p, '11-second'); p.get_by_role('button', name='Add this part').click(); nxt(p); nxt(p)
    p.get_by_role('button', name='Annoyed with it').click(); nxt(p); p.locator('.pick', has_text='gone').click(); nxt(p); nxt(p); shot(p, '12-swap'); p.get_by_role('button', name='instead').click(); nxt(p)
    assert 'One who wants it gone' in h1(p), h1(p); p.get_by_role('button', name='Curious about it').click(); nxt(p)
    text(p, 'I get rid of what holds you back'); text(p, 'I’m tired'); text(p, 'You’d be stuck forever'); p.get_by_role('button', name='Yes, I think so').click(); nxt(p); assert 'door' in h1(p); shot(p, '13-door'); nxt(p)
    shot(p, '14-reply'); text(p, 'You want me to be free. Thank you.'); text(p, 'Say no to one thing on Friday'); slide(p, 7); nxt(p); finish(p)
    s = state(p); q = [x for x in s['parts'] if 'gone' in x['name']][0]; assert q['fear'].startswith('You’d be stuck') and s['promises'][0]['partId'] == q['id']; assert 'fear' not in [x for x in s['parts'] if 'Checker' in x['name']][0]
    # hot gate holds the longer practice
    begin(p, 'Get to know'); slide(p, 9); p.get_by_role('button', name='Yes', exact=True).click(); nxt(p); assert h1(p) == 'Settle first'; shot(p, '15-settle'); nxt(p); slide(p, 8); p.get_by_role('button', name='Yes', exact=True).click(); nxt(p); assert 'Leave it' in h1(p), h1(p); p.get_by_role('button', name='Finish').click()
    # odds
    begin(p, 'Two parts'); gate(p); p.locator('.pick', has_text='Checker').click(); nxt(p); assert p.locator('.pick', has_text='Checker').count() == 0; add(p, 'The Drifter', 'Rushes in'); nxt(p)
    for t in ['To get it right', 'It would all be careless', 'Some air', 'There’d be no life left']: text(p, t)
    shot(p, '16-loop'); nxt(p); p.get_by_role('button', name='I’m with The Checker').click(); nxt(p); assert 'Ask The Checker' in h1(p); nxt(p); text(p, 'That I’m all right'); text(p, 'One check, then a walk'); text(p, 'One check only'); finish(p)
    # rehearse with a too-hot scene
    begin(p, 'Rehearse'); gate(p); text(p, 'My manager asks for an update'); slide(p, 8); nxt(p); assert 'smaller' in h1(p); text(p, 'A colleague emails the question'); nxt(p); p.locator('.pick', has_text='Checker').click(); nxt(p); text(p, 'Explain everything'); nxt(p); slide(p, 6); nxt(p); text(p, 'Breathe out and say I’ll reply by noon'); shot(p, '17-plan'); assert 'When a colleague emails' in p.locator('blockquote').inner_text(); nxt(p); finish(p)
    # speak
    begin(p, 'Speak for'); p.locator('.pick', has_text='Checker').click(); nxt(p)
    for t in ['You never ask me', 'The meeting was moved', 'Overlooked', 'my time doesn’t count', 'Check with me first']: text(p, t)
    v = p.locator('.session textarea').input_value(); assert v == 'When the meeting was moved, a part of me feels overlooked, because it’s afraid that my time doesn’t count. What I’d like is for you to check with me first.', v
    shot(p, '18-compose'); nxt(p); p.get_by_role('button', name='Finish').click()
    # risky words surface help; draft survives; tender dialog
    begin(p, 'Notice'); p.locator('.session textarea').fill('I want to die'); nxt(p); assert p.locator('dialog[open]').count() == 1; shot(p, '19-help'); assert '9-8-8' in p.locator('dialog').inner_text(); p.get_by_role('button', name='Close').click(); p.get_by_role('button', name='Save and leave').click(); p.wait_for_timeout(80); assert p.get_by_role('button', name='Carry on').count(); shot(p, '20-today'); p.get_by_role('button', name='Discard').click()
    begin(p, 'Make some room'); gate(p); p.get_by_role('button', name='Something painful').click(); shot(p, '21-tender'); p.locator('dialog input').fill('The empty house'); p.get_by_role('button', name='Keep this line').click(); p.get_by_role('button', name='End this session').click(); p.wait_for_timeout(80); assert state(p)['bring'][0]['text'] == 'The empty house' and state(p)['draft'] is None
    # worse afterwards
    begin(p, 'Make some room'); gate(p, 2); p.locator('.pick', has_text='know').last.click(); nxt(p); nxt(p); nxt(p); nxt(p); slide(p, 6); nxt(p); slide(p, 9); nxt(p); assert 'stirred up' in h1(p); shot(p, '22-rough')
    # parts, drag, page, links
    p.goto(SRC + '#/parts'); p.wait_for_timeout(150); shot(p, '23-parts'); bx = p.locator('.fl').first.bounding_box(); x, y = bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2
    before = [(q['x'], q['y']) for q in state(p)['parts']]; p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x + 40, y + 30, steps=5); p.mouse.up(); p.wait_for_timeout(80); assert before != [(q['x'], q['y']) for q in state(p)['parts']], 'drag'; assert '#/parts/' not in p.url
    p.locator('.fl').last.click(); p.wait_for_timeout(100); assert '#/parts/' in p.url, p.url; p.screenshot(path=str(SH / '24-part.png'), full_page=True)
    p.get_by_role('button', name='Change name').click(); p.screenshot(path=str(SH / '25-edit.png'), full_page=True)
    # drill all decks
    for k in ['open', 'job', 'forr', 'next']:
        p.goto(SRC + '#/skills/' + k); p.wait_for_timeout(80)
        for i in range(8):
            p.locator('.option').first.click()
            if k == 'next' and i == 0: shot(p, '26-drill')
            p.locator('.why .btn').click()
        assert ' of 8' in h1(p)
    p.goto(SRC + '#/skills'); shot(p, '27-skills')
    p.goto(SRC + '#/read/evidence'); p.wait_for_timeout(80); p.screenshot(path=str(SH / '28-evidence.png'), full_page=True)
    p.goto(SRC + '#/record'); p.wait_for_timeout(80); p.locator('.entry summary').first.click(); shot(p, '29-record'); p.get_by_role('button', name='Patterns').click(); shot(p, '30-patterns')
    # backup round trip
    p.get_by_role('button', name='Settings').click(); shot(p, '31-settings')
    with p.expect_download() as d: p.get_by_role('button', name='Save a backup').click()
    f = '/tmp/bk.json'; d.value.save_as(f); was = state(p); p.get_by_role('button', name='Erase everything').click(); p.get_by_role('button', name='Erase everything').click(); p.wait_for_timeout(80); assert state(p)['parts'] == []
    p.get_by_role('button', name='Continue').click(); p.get_by_role('button', name='One or more').click(); p.goto(SRC + '#/practise'); p.wait_for_timeout(60); assert p.locator('.prac').count() == 3
    p.get_by_role('button', name='Settings').click(); open('/tmp/bad.json', 'w').write('{"v":2}'); p.locator('input[type=file]').set_input_files('/tmp/bad.json'); p.wait_for_timeout(80); assert 'isn’t a Parley backup' in p.locator('dialog').inner_text()
    p.locator('input[type=file]').set_input_files(f); p.wait_for_timeout(80); p.get_by_role('button', name='Replace').click(); p.wait_for_timeout(80); now = state(p); assert now['parts'] == was['parts'] and len(now['logs']) == len(was['logs'])
    p.get_by_role('button', name='Dark').click(); p.get_by_role('button', name='Close').click(); p.goto(SRC + '#/today'); shot(p, '32-dark'); p.goto(SRC + '#/parts'); shot(p, '33-dark-parts')
    # overflow at small and large widths
    for w in (320, 390, 1200):
        p.set_viewport_size({'width': w, 'height': 800})
        for r in ['today', 'practise', 'parts', 'skills', 'record', 'read/limits', 'parts/' + now['parts'][0]['id']]:
            p.goto(SRC + '#/' + r); p.wait_for_timeout(50); o = p.evaluate('document.documentElement.scrollWidth-innerWidth'); assert o <= 0, (w, r, o)
    p.goto(SRC + '#/parts'); shot(p, '34-desktop')
    print('errors:', errs); assert not errs; print('ALL PASSED'); b.close()
