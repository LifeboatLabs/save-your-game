# Save Your Game: notes for Claude

A free page for players of online games that are shutting down. It counts down the games going offline and
writes a data request (UK GDPR, EU GDPR, California CCPA, or a polite request elsewhere) that asks the company
for the player's account and character data before the servers go. Live at
https://lifeboatlabs.github.io/save-your-game/ (GitHub Pages, `main` branch). Part of Lifeboat Labs
(https://lifeboatlabs.github.io), same family as Done With To Do and Done With Windows 10.

## Files
- `index.html`: the page. Its CSP has `connect-src 'none'`: the page never talks to anything. Keep it that way (a browser test checks).
- `core.js`: the data (games, companies, routes, laws) and the letter. No browser APIs, so the unit tests load it in Node.
- `.github/ISSUE_TEMPLATE/data-format.yml`: people tell us what a company's data reply looked like (kinds of files and
  field names, never values or anything personal), for restoration projects. Collect them in a FORMATS.md as they come in.
- `app.js`: renders the list, the countdown and the writer. `styles.css`: a game save screen, deep indigo with
  pixel frames drawn with box-shadow (so focus rings aren't clipped) and a health bar for time left.
  Pixelify Sans is for headings and buttons only (its 5/S and B/G look alike, and its fi/fl ligatures are broken,
  so ligatures are off); names and numbers use Atkinson Hyperlegible Next.

## Rules
- No build step, no dependencies, plain browser JavaScript. No inline scripts or styles (the CSP blocks them).
- When JS or CSS changes, bump `?v=N` in `index.html` and `core.VERSION` together (a unit test checks).
- Every date and every contact must come from the company's own page, linked in `core.js` (`source`, `sources`).
  When facts are re-checked, update `core.CHECKED` and the "Checked on" date in `index.html` (a unit test checks they match) and the table in `README.md`.
- Only list games with an official shutdown announcement. Players bring nothing but their own account details;
  this project never shares game files, makes cheats or helps run unofficial servers.
- Write for non-technical people: plain words, say what to do next. It's not legal advice and must not read like it.
- Never send anything to a server of ours; there isn't one.

## Facts that will change (re-check these)
- 2K's online services status page (https://support.2k.com/hc/articles/33058906107667) moves dates and adds games.
- SYNDUALITY Echo of Ada: Bandai Namco will announce the exact end date around March 2027 (`approx` in `core.js`).
- New games closing: check each month (PureXbox and TrueAchievements post monthly lists; always link the official announcement).
- Games that have gone move to "Already offline" automatically; drop them from `core.GAMES` a few months later.

## Tests
`node tests/unit.test.js` (no dependencies) and `python3 tests/e2e.py` (Playwright, Chrome at `/usr/bin/google-chrome`
or the `CHROME` environment variable, fixed clock of 26 November 2026). Run both before pushing.

## Commits
Author commits as `LifeboatLabs <361480394+LifeboatLabs@users.noreply.github.com>`.
