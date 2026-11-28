"""
Browser tests for Save Your Game, in real Chrome.

Run from the repository:  python3 tests/e2e.py
Needs Python Playwright (pip install playwright). Uses Chrome at /usr/bin/google-chrome, or set CHROME.
Screenshots go to tests/shots/ (ignored by git). The page's clock is fixed at 26 November 2026, 9pm.
"""
import os, subprocess, sys, time
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright

SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
os.makedirs(SHOTS, exist_ok=True)
PORT = 8767
BASE = f'http://localhost:{PORT}/'

FIXED_CLOCK = """
(() => {
  const fixed = new Date(2026, 10, 26, 21, 0).getTime();
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(fixed); else super(...a); }
    static now() { return fixed; }
  }
  window.Date = FakeDate;
})();
"""

server = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', SITE],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)

results = []
def check(name, cond, extra=''):
    results.append((name, bool(cond), extra))
    print(('  ok   ' if cond else '  FAIL ') + name + (('  -- ' + str(extra)) if (extra and not cond) else ''))

def watch(page, bag):
    page.on('console', lambda m: bag.append(('console.' + m.type, m.text)) if m.type in ('error', 'warning') else None)
    page.on('pageerror', lambda e: bag.append(('pageerror', str(e))))

def no_outside_requests(ctx, bag):
    """The page must never talk to anyone. Anything that isn't this local server is recorded and blocked."""
    def handle(route, request):
        if request.url.startswith(BASE):
            route.continue_()
        else:
            bag.append(request.url)
            route.abort()
    ctx.route('**/*', handle)

def new_context(browser, **kw):
    ctx = browser.new_context(**kw)
    ctx.add_init_script(FIXED_CLOCK)
    return ctx

# ------------------------------------------------ A. static checks on the HTML
class Collect(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids = set(); self.hrefs = []; self.meta = {}
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a: self.ids.add(a['id'])
        if tag == 'a' and 'href' in a: self.hrefs.append(a['href'])
        if tag == 'meta' and (a.get('property') or a.get('name')): self.meta[a.get('property') or a.get('name')] = a.get('content', '')

html = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
c = Collect(); c.feed(html)
missing = [h for h in c.hrefs if h.startswith('#') and h[1:] not in c.ids]
check('A every link to a part of the page has somewhere to go', not missing, missing)
outside = [h for h in c.hrefs if not h.startswith('#') and h not in ('./',)]
check('A every outside link is https', all(h.startswith('https://') for h in outside), [h for h in outside if not h.startswith('https://')])
check('A the page allows no connections at all', "connect-src 'none'" in html and "default-src 'none'" in html)
check('A no inline scripts or styles (the CSP would block them)', '<script>' not in html and ' style="' not in html)
og = c.meta.get('og:image', '')
png = os.path.join(SITE, 'og-image.png')
check('A the share picture is on the site and is 1200 by 630',
      og == 'https://lifeboatlabs.github.io/save-your-game/og-image.png' and os.path.exists(png)
      and open(png, 'rb').read()[16:24] == (1200).to_bytes(4, 'big') + (630).to_bytes(4, 'big'), og)

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox'])

        # ------------------------------------------------ B. desktop: list, writer, letter
        ctx = new_context(browser, viewport={'width': 1280, 'height': 900})
        outside_bag = []; no_outside_requests(ctx, outside_bag)
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=BASE.rstrip('/'))
        page = ctx.new_page(); bag = []; watch(page, bag)
        page.goto(BASE)
        page.wait_for_selector('#game-list li')
        cards = page.eval_on_selector_all('#game-list li', 'els => els.map(e => e.dataset.game)')
        check('B the list shows every game, soonest first', cards[:3] == ['nba-2k25', 'myteam-mobile-2k25', 'new-world'] and len(cards) == 9, cards)
        check('B the first card counts 35 days', '35 days left' in page.inner_text('#game-list li:first-child'))
        check('B the hero shows the next game to go', page.inner_text('#next-name') == 'NBA 2K25 (online play)' and page.inner_text('#next-days') == '35 days left')
        check('B every card links to its official source', page.eval_on_selector_all('#game-list li .source a', 'els => els.every(a => a.href.startsWith("https://"))'))
        page.screenshot(path=os.path.join(SHOTS, 'desktop-top.png'))

        page.click('#game-list li[data-game="new-world"] a.btn')
        check('B "Write my request" picks the game', page.input_value('#f-game') == 'new-world')
        check('B the link remembers the game', '?game=new-world' in page.url, page.url)
        check('B focus moves to the email box', page.evaluate('document.activeElement.id') == 'f-email')
        page.fill('#f-email', 'thane@example.com')
        page.fill('#f-ids', 'ThaneOfCawdor')
        letter = page.inner_text('#letter')
        check('B the letter fills in as you type', 'thane@example.com' in letter and 'ThaneOfCawdor' in letter)
        check('B the UK letter is a subject access request', 'Article 15 of the UK GDPR' in letter and page.inner_text('#letter-subject') == 'Subject access request: my New World: Aeternum data')
        check('B the letter asks them to explain their codes', 'please explain what they mean' in letter)
        check('B the questions say why your character counts as personal data, with sources',
              page.locator('summary', has_text='Is my character really personal data?').count() == 1
              and page.locator('#questions a[href*="curia.europa.eu"]').count() == 1)
        faq = page.text_content('#questions') or ''
        check('B the questions are honest that the character data might not come',
              'not for certain' in faq and 'isn\u2019t certain' in faq and 'It\u2019s still worth asking' in faq)
        after = page.inner_text('#after')
        form = page.get_attribute('#after a[href*="data-format.yml"]', 'href') or ''
        check('B "When your data arrives" says how to help restoration without sharing anything personal',
              'Help bring games back' in after and 'with every value taken out' in after and form.startswith('https://github.com/LifeboatLabs/save-your-game/issues/new'), form)
        mail = page.get_attribute('#mail-letter', 'href') or ''
        check('B the email button is addressed to Amazon Games', mail.startswith('mailto:games-privacy@amazon.com?subject=Subject%20access%20request') and page.is_visible('#mail-letter'), mail[:80])
        routes = page.inner_text('#routes')
        check('B both of Amazon\'s routes are shown', 'Amazon Games’ own data tool' in routes and 'games-privacy@amazon.com' in routes, routes)
        check('B it says how long they have and where to complain', 'one month' in page.inner_text('#send-after') and 'Information Commissioner' in page.inner_text('#send-after'))

        page.check('input[name="region"][value="eu"]')
        check('B choosing the EU switches the law', 'General Data Protection Regulation (GDPR)' in page.inner_text('#letter'))
        page.check('input[name="region"][value="ca"]')
        check('B choosing California uses the CCPA and 45 days', 'CCPA' in page.inner_text('#letter') and '45 calendar days' in page.inner_text('#send-after') and 'California Privacy Protection Agency' in page.inner_text('#send-after'))
        page.check('input[name="region"][value="uk"]')

        page.click('#copy-letter')
        page.wait_for_selector('#copy-status:not(:empty)')
        clip = page.evaluate('navigator.clipboard.readText()')
        check('B copying copies the letter', clip == page.inner_text('#letter').strip() or clip.strip() == page.inner_text('#letter').strip(), clip[:60])
        page.screenshot(path=os.path.join(SHOTS, 'desktop-letter.png'), full_page=False)

        page.select_option('#f-game', 'other')
        check('B "Another game" asks for its name', page.is_visible('#f-other') and page.is_visible('#other-game .hint'))
        check('B with no company, there\'s no email button', not page.is_visible('#mail-letter'))
        page.fill('#f-other', 'City of Heroes')
        check('B the other game\'s name goes in the letter', 'in connection with City of Heroes.' in page.inner_text('#letter'))
        check('B and it explains where to send it', 'privacy policy' in page.inner_text('#routes'))
        check('B no errors on the page', not bag, bag)
        check('B nothing was sent anywhere', not outside_bag, outside_bag)
        ctx.close()

        # ------------------------------------------------ C. a link for one game
        ctx = new_context(browser, viewport={'width': 1280, 'height': 900})
        outside_bag = []; no_outside_requests(ctx, outside_bag)
        page = ctx.new_page(); bag = []; watch(page, bag)
        page.goto(BASE + '?game=synduality#write')
        page.wait_for_selector('#game-list li')
        check('C ?game= picks the game', page.input_value('#f-game') == 'synduality')
        check('C an approximate date reads naturally', 'is due to go offline after May 2027.' in page.inner_text('#letter'))
        check('C Bandai Namco Europe gets UK requests', 'dpo@bandainamcoent.eu' in page.inner_text('#routes'))
        page.goto(BASE + '?game=not-a-game')
        page.wait_for_selector('#game-list li')
        check('C an unknown game is ignored', page.input_value('#f-game') == '')
        check('C no errors, nothing sent', not bag and not outside_bag, (bag, outside_bag))
        ctx.close()

        # ------------------------------------------------ D. phone
        ctx = new_context(browser, viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        outside_bag = []; no_outside_requests(ctx, outside_bag)
        page = ctx.new_page(); bag = []; watch(page, bag)
        page.goto(BASE)
        page.wait_for_selector('#game-list li')
        check('D nothing sticks out sideways on a phone', page.evaluate('document.documentElement.scrollWidth') <= 390)
        check('D the next game shows on a phone', page.is_visible('#next-slot'))
        page.screenshot(path=os.path.join(SHOTS, 'phone.png'), full_page=True)
        check('D no errors, nothing sent', not bag and not outside_bag, (bag, outside_bag))
        ctx.close()

        # ------------------------------------------------ E. after the shutdowns: games move to "Already offline"
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
        ctx.add_init_script(FIXED_CLOCK.replace('new Date(2026, 10, 26, 21, 0)', 'new Date(2027, 1, 10, 12, 0)'))
        page = ctx.new_page(); bag = []; watch(page, bag)
        page.goto(BASE)
        page.wait_for_selector('#game-list li')
        gone = page.eval_on_selector_all('#gone-list li', 'els => els.map(e => e.dataset.game)')
        check('E games that have gone move to "Already offline"', page.is_visible('#gone') and gone == ['new-world', 'nba-2k25', 'myteam-mobile-2k25'], gone)
        check('E the hero moves on to the next game', page.inner_text('#next-name').startswith('PGA TOUR 2K23'))
        check('E no errors', not bag, bag)
        ctx.close()

        browser.close()
finally:
    server.terminate()

failed = [r for r in results if not r[1]]
print(f'\n{len(results) - len(failed)} passed, {len(failed)} failed')
sys.exit(1 if failed else 0)
