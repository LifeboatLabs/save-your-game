# Save Your Game

**Your online game is shutting down. Save your character first.**

When an online game's servers go, your characters, items and progress usually go with them. Privacy law in the UK, the EU and California lets you ask the company for a copy of everything it holds about you. Save Your Game writes that request for you, tells you where to send it, and counts down the games that are going offline. Not every company will include your characters and items, but it's worth asking.

**Use it here: https://lifeboatlabs.github.io/save-your-game/**

![The page in action: the countdown of games going offline, then a request letter for New World filling in as you type](.github/demo.gif)

## What it does

- **A countdown of games going offline**, soonest first, each with what you lose, what keeps working, and a link to the company's own announcement.
- **A request writer.** Pick your game, say where you live, and add your account details. You get a ready-to-send letter:
  - **UK:** a subject access request under Article 15 of the UK GDPR, plus the right to data portability (Article 20).
  - **EU, Iceland, Liechtenstein and Norway:** the same under the GDPR.
  - **California:** a request to know under the California Consumer Privacy Act (CCPA).
  - **Anywhere else:** a polite request under whatever law applies and the company's own privacy policy.

  The letter asks for your account, characters, items, currency, progress, achievements and purchases, in a machine-readable format such as JSON or CSV, with any codes explained. It also asks the company to keep your data until it has answered.
- **Where to send it**, for each listed game: the company's own data request form or privacy email, with a one-click email button.
- **A "before the servers go" checklist**, and answers to the obvious questions (is this allowed, how long do they have, what if they don't reply).
- **What to do when your data arrives:** check it, keep it safe, and help people restoring games by [telling us what it looked like](https://github.com/LifeboatLabs/save-your-game/issues/new?template=data-format.yml): the kinds of files and the names of the fields, never the data itself.
- **A link for each game**, such as `?game=new-world`, to share in that game's community.

## Games on the list

Every date comes from the company's own page, checked on 26 November 2026:

| Game | Online until | Source |
|---|---|---|
| NBA 2K25 (online modes) | 31 December 2026 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |
| MyTEAM Mobile 2K25 | 31 December 2026 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |
| New World: Aeternum | 31 January 2027 | [New World: The future of New World](https://newworld.com/en-us/news/articles/the-future-of-new-world-aeternum-what-to-expect) |
| PGA TOUR 2K23 (online) | 12 March 2027 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |
| WWE 2K25 (online, Steam/PlayStation/Xbox) | 31 March 2027 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |
| SYNDUALITY Echo of Ada (online) | after May 2027 | [Bandai Namco](https://www.bandainamcoent.com/news/synduality-echo-of-ada-end-of-online-services-and-offline-version-confirmed) |
| LEGO 2K Drive (online) | 31 May 2027 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |
| TopSpin 2K25 (online) | 31 December 2027 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |
| NBA 2K26 (online modes) | 31 December 2027 | [2K: Online services status](https://support.2k.com/hc/articles/33058906107667) |

Know a game that's closing? [Open an issue](https://github.com/LifeboatLabs/save-your-game/issues/new?title=Add%20a%20game%3A%20) with a link to the official announcement and to the company's privacy or data request page.

## The law, in short

- **UK and EU:** the company must reply within one month, and can take up to two more months for a complex request if it tells you why within the first month. It's usually free. The right to data portability can cover data gathered from your use of a service, not just what you typed in. Sources: [ICO: Your data protection rights](https://ico.org.uk/for-organisations/advice-for-small-organisations/getting-started-with-gdpr/your-data-protection-rights/), [ICO: Your right to data portability](https://ico.org.uk/for-the-public/your-right-to-data-portability/), [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj).
- **California:** 45 calendar days, which can be extended by another 45 if the company tells you, and free of charge. Source: [California Attorney General: CCPA](https://oag.ca.gov/privacy/ccpa).

This is a tool that writes a standard request. It isn't legal advice.

## Privacy

There's no server, no sign-in, no cookies and no analytics. The page's Content Security Policy sets `connect-src 'none'`, so it can't send anything anywhere, and a browser test checks that it never tries. The letter is built in your browser; your details only leave when you send the letter yourself.

## Running the tests

- `node tests/unit.test.js`: the dates, the countdown, the routes and every version of the letter. No dependencies.
- `python3 tests/e2e.py`: the whole page in real Chrome with [Playwright](https://playwright.dev/python/) and a fixed clock, on desktop and phone sizes, including a check that the page never contacts anything outside itself.

## Who made this

[Lifeboat Labs](https://lifeboatlabs.github.io/) makes free, open-source tools for when something you rely on shuts down: [Done With To Do](https://github.com/LifeboatLabs/done-with-todo), [Done With Windows 10](https://github.com/LifeboatLabs/done-with-windows-10) and now this. Follow us on [X](https://x.com/Lifeboat_labs) or [Reddit](https://www.reddit.com/user/Natural_Ad5072/).

This project was built with help from Claude, an AI made by Anthropic. Every date and contact was checked against the company's own pages, linked above.

If it helped you, you can [leave a tip](https://lifeboatlabs.github.io/tip/). It's never required. To push for laws that keep bought games playable, see [Stop Killing Games](https://www.stopkillinggames.com/).

Not affiliated with any game company. Game names are trademarks of their owners. MIT licensed. Fonts: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans) by Stefie Justprince and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next) by the Braille Institute, both under the SIL Open Font License (see `PIXELIFY-LICENSE.txt` and `ATKINSON-LICENSE.txt`).
