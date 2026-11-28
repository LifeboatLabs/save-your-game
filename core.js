/*
 * Save Your Game: the data and the logic, with no browser APIs, so the unit tests can load it in Node.
 * Every date and every way to reach a company comes from that company's own pages (see `source`).
 * When you change anything here, update CHECKED and the "checked on" dates in index.html and README.md.
 */
(function (root) {
  'use strict';
  var core = {};

  core.VERSION = '2';
  core.CHECKED = '2026-11-26';

  // How to ask each company for your data. `regions` limits a route to where the player lives.
  core.COMPANIES = {
    '2k': {
      name: '2K',
      routes: [
        { kind: 'form', label: '2K’s data request form', url: 'https://2kgam.es/datarequests',
          tip: 'Choose “Information/Access” as the request type, use the email address on your 2K account, and paste your letter into the details box.' },
        { kind: 'email', label: '2K Support', email: 'support@2k.com',
          tip: 'Send it from the email address on your 2K account.' }
      ],
      sources: [
        { label: 'Take-Two: Submit a data request', url: 'https://www.take2games.com/data-request' },
        { label: 'NBA 2K: Data requests', url: 'https://support.nba2k.com/hc/en-us/articles/51303975358739-NBA-2K-Data-Requests' }
      ]
    },
    amazon: {
      name: 'Amazon Games',
      routes: [
        { kind: 'form', label: 'Amazon Games’ own data tool', url: 'https://www.amazongames.com/en-gb/support/new-world/articles/amazon-games-and-my-data',
          tip: 'Follow Amazon’s steps: Security & Privacy, then Request My Data, then Request All Your Data.' },
        { kind: 'email', label: 'Amazon Games privacy team', email: 'games-privacy@amazon.com',
          tip: 'Email your letter too, so your request covers everything, including your characters, in a format you can reuse.' }
      ],
      sources: [
        { label: 'New World: Amazon Games and my data', url: 'https://www.amazongames.com/en-gb/support/new-world/articles/amazon-games-and-my-data' },
        { label: 'Amazon Games Privacy Notice', url: 'https://digprjsurvey.amazon.com/csad/help/node/Ta1eQvQPF8Doic2mDw' }
      ]
    },
    bandainamco: {
      name: 'Bandai Namco',
      routes: [
        { kind: 'email', label: 'Bandai Namco’s data protection officer (Europe)', email: 'dpo@bandainamcoent.eu', regions: ['uk', 'eu'],
          tip: 'Bandai Namco Europe asks for proof of who you are, so they may reply asking you to confirm your account.' },
        { kind: 'email', label: 'Bandai Namco’s privacy team (Americas)', email: 'privacy@bandainamcoent.com', regions: ['ca', 'other'],
          tip: 'Send it from the email address on your game account.' }
      ],
      sources: [
        { label: 'Bandai Namco Europe privacy policy', url: 'https://en.bandainamcoent.eu/privacy-policy' },
        { label: 'Bandai Namco America privacy policy', url: 'https://www.bandainamcoent.com/legal/privacy' }
      ]
    }
  };

  // Games whose online service is ending. `last` is the last day online; `approx` means the exact day isn't set yet.
  // `ends`: 'game' when nothing works afterwards, 'online' when offline modes carry on.
  core.GAMES = [
    { id: 'nba-2k25', name: 'NBA 2K25', company: '2k', last: '2026-12-31', ends: 'online',
      lost: 'MyCAREER, MyTEAM and every other online mode.',
      kept: 'Play Now, MyNBA, MyLEAGUE, MyGM, 2KU and MyWNBA keep working offline.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } },
    { id: 'myteam-mobile-2k25', name: 'MyTEAM Mobile 2K25', company: '2k', last: '2026-12-31', ends: 'game',
      lost: 'The whole game. It has no offline modes.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } },
    { id: 'new-world', name: 'New World: Aeternum', company: 'amazon', last: '2027-01-31', ends: 'game',
      lost: 'The whole game, on every platform.',
      note: 'Amazon says luck tokens won’t be refunded.',
      source: { label: 'New World: The future of New World', url: 'https://newworld.com/en-us/news/articles/the-future-of-new-world-aeternum-what-to-expect' } },
    { id: 'pga-tour-2k23', name: 'PGA TOUR 2K23', company: '2k', last: '2027-03-12', ends: 'online',
      lost: 'Online play and online features.',
      kept: 'Local Match and Training Center keep working offline.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } },
    { id: 'wwe-2k25', name: 'WWE 2K25', company: '2k', last: '2027-03-31', ends: 'online',
      lost: 'Online play on Steam, PlayStation and Xbox. On Nintendo Switch 2 it lasts until 31 March 2028.',
      kept: 'Play Now, Showcase, MyRISE, MyGM and Universe keep working offline.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } },
    { id: 'synduality', name: 'SYNDUALITY Echo of Ada', company: 'bandainamco', last: '2027-05-31', approx: 'after May 2027', ends: 'online',
      lost: 'The online game. Bandai Namco will announce the exact date around March 2027.',
      kept: 'An offline version is coming, and Bandai Namco says it uses the same save data.',
      note: 'SYN COINS go off sale on 18 December 2026, and unused coins won’t be refunded.',
      source: { label: 'Bandai Namco: End of online services', url: 'https://www.bandainamcoent.com/news/synduality-echo-of-ada-end-of-online-services-and-offline-version-confirmed' } },
    { id: 'lego-2k-drive', name: 'LEGO 2K Drive', company: '2k', last: '2027-05-31', ends: 'online',
      lost: 'Online play and online features.',
      kept: 'Story mode and local split-screen keep working offline.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } },
    { id: 'topspin-2k25', name: 'TopSpin 2K25', company: '2k', last: '2027-12-31', ends: 'online',
      lost: 'Online play and online features.',
      kept: 'TopSpin Academy and Exhibition keep working offline.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } },
    { id: 'nba-2k26', name: 'NBA 2K26', company: '2k', last: '2027-12-31', ends: 'online',
      lost: 'MyCAREER, MyTEAM and every other online mode.',
      kept: 'Play Now, MyNBA, MyLEAGUE, MyGM, 2KU and MyWNBA keep working offline.',
      source: { label: '2K: Online services status', url: 'https://support.2k.com/hc/articles/33058906107667' } }
  ];

  core.REGIONS = ['uk', 'eu', 'ca', 'other'];

  // Where to complain if a company doesn't answer, and how long it has.
  core.LAW = {
    uk: { deadline: 'one month', complain: { label: 'the Information Commissioner’s Office (ICO)', url: 'https://ico.org.uk/make-a-complaint/data-protection-complaints/' } },
    eu: { deadline: 'one month', complain: { label: 'your country’s data protection authority', url: 'https://www.edpb.europa.eu/about-edpb/about-edpb/members_en' } },
    ca: { deadline: '45 calendar days', complain: { label: 'the California Privacy Protection Agency', url: 'https://cppa.ca.gov/' } },
    other: { deadline: '', complain: null }
  };

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function parseDay(iso) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!p) return null;
    return { y: +p[1], m: +p[2], d: +p[3] };
  }

  // "31 December 2026"
  core.formatDate = function (iso) {
    var p = parseDay(iso);
    return p ? p.d + ' ' + MONTHS[p.m - 1] + ' ' + p.y : '';
  };

  core.todayIso = function (now) {
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  };

  // Whole days from `now` (local date) to the ISO day. Negative once the day has passed.
  core.daysUntil = function (now, iso) {
    var p = parseDay(iso);
    if (!p) return null;
    var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((Date.UTC(p.y, p.m - 1, p.d) - today) / 86400000);
  };

  core.findGame = function (id) {
    for (var i = 0; i < core.GAMES.length; i++) if (core.GAMES[i].id === id) return core.GAMES[i];
    return null;
  };

  // Games still online (soonest first) and games already offline (most recent first).
  core.sortGames = function (now) {
    var soon = [], gone = [];
    core.GAMES.forEach(function (g, i) {
      var days = core.daysUntil(now, g.last);
      (days >= 0 ? soon : gone).push({ game: g, days: days, order: i });
    });
    // Same day: keep the order of core.GAMES, which lists the bigger game first.
    soon.sort(function (a, b) { return a.days - b.days || a.order - b.order; });
    gone.sort(function (a, b) { return b.days - a.days; });
    return { soon: soon, gone: gone };
  };

  // "35 days", "1 day", "today"
  core.daysText = function (days) {
    if (days === 0) return 'Last day today';
    return days + (days === 1 ? ' day' : ' days');
  };

  // How full the "time left" bar is: one segment per 18 days, out of 20 (a year), at least 1 while still online.
  core.barSegments = function (days) {
    if (days < 0) return 0;
    return Math.max(1, Math.min(20, Math.ceil(days / 18.25)));
  };

  core.barLevel = function (days) {
    if (days <= 31) return 'low';
    if (days <= 92) return 'mid';
    return 'high';
  };

  core.routesFor = function (companyId, region) {
    var c = core.COMPANIES[companyId];
    if (!c) return [];
    return c.routes.filter(function (r) { return !r.regions || r.regions.indexOf(region) !== -1; });
  };

  function clean(s, max) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }

  // Build the request letter. Everything the person types stays in their browser.
  core.makeLetter = function (input, now) {
    var region = core.REGIONS.indexOf(input.region) !== -1 ? input.region : 'uk';
    var game = input.game && input.game !== 'other' ? core.findGame(input.game) : null;
    var gameName = game ? game.name : (clean(input.otherGame, 80) || '[the game]');
    var name = clean(input.name, 80);
    var email = clean(input.email, 120);
    var ids = clean(input.ids, 160);
    var chars = clean(input.characters, 200);
    var platform = clean(input.platform, 80);
    var signOff = name || ids || '[your name or username]';

    var subject, opening, formatAsk, deadline, greeting;
    if (region === 'ca') {
      greeting = 'Dear Privacy Team,';
      subject = 'Request to know: my ' + gameName + ' data (CCPA)';
      opening = 'I am a California resident. Under the California Consumer Privacy Act (CCPA), I am asking you to tell me what personal information you have collected about me, and to give me a copy of the specific pieces of personal information you hold about me in connection with ' + gameName + '.';
      formatAsk = 'Please provide it in a portable and, as far as technically feasible, readily usable format, such as JSON or CSV.';
      deadline = 'Please respond within 45 calendar days, as the CCPA requires.';
    } else if (region === 'other') {
      greeting = 'Dear Privacy Team,';
      subject = 'Personal data request: my ' + gameName + ' data';
      opening = 'I am asking for a copy of all the personal data you hold about me in connection with ' + gameName + ', under any data protection law that applies to me and under your own privacy policy.';
      formatAsk = 'Please send it in a structured, machine-readable format, such as JSON or CSV.';
      deadline = 'Please reply as soon as you can.';
    } else {
      var law = region === 'uk' ? 'the UK GDPR' : 'the General Data Protection Regulation (GDPR)';
      greeting = 'Dear Data Protection Officer,';
      subject = 'Subject access request: my ' + gameName + ' data';
      opening = 'This is a subject access request under Article 15 of ' + law + '. I am also asking for my data under my right to data portability (Article 20).\n\nPlease send me a copy of all the personal data you hold about me in connection with ' + gameName + '.';
      formatAsk = 'Please give me the data that I provided, including the data created by my playing the game, in a structured, commonly used and machine-readable format, such as JSON or CSV.';
      deadline = 'Please reply within one month, as the law requires. If you need anything else to confirm who I am, please tell me straight away.';
    }

    var shutdown = '';
    if (game) {
      var when = game.approx ? game.approx : 'on ' + core.formatDate(game.last);
      var days = core.daysUntil(now, game.last);
      var what = game.ends === 'game' ? gameName + ' is' : 'The online service for ' + gameName + ' is';
      shutdown = days < 0 && !game.approx
        ? (game.ends === 'game' ? gameName + ' went' : 'The online service for ' + gameName + ' went') + ' offline on ' + core.formatDate(game.last) + '. If you still hold my data, please send me a copy.'
        : what + ' due to go offline ' + when + '.';
    }

    var lines = [];
    lines.push(greeting, '');
    lines.push(opening, '');
    lines.push('This includes:');
    lines.push('- my account details and account history');
    lines.push('- my character(s), including level, stats, skills, inventory, items, in-game currency and progress');
    lines.push('- my achievements, match history and purchase history');
    lines.push('- any other data linked to my account', '');
    lines.push(formatAsk + ' If any of it uses codes or IDs, for example for items, please explain what they mean.', '');
    lines.push('To help you find my data:');
    lines.push('- Email address on my account: ' + (email || '[your account email]'));
    lines.push('- Username or player ID: ' + (ids || '[your username or player ID]'));
    if (chars) lines.push('- Character name(s): ' + chars);
    if (platform) lines.push('- Platform: ' + platform);
    lines.push('');
    if (shutdown) lines.push(shutdown + ' Please make sure my data is kept until you have dealt with this request.', '');
    else lines.push('Please make sure my data is kept until you have dealt with this request.', '');
    lines.push(deadline, '');
    lines.push('Thank you,', signOff, core.formatDate(core.todayIso(now)));

    var routes = game ? core.routesFor(game.company, region) : [];
    var emailRoute = null;
    routes.forEach(function (r) { if (!emailRoute && r.kind === 'email') emailRoute = r; });

    return {
      subject: subject,
      body: lines.join('\n'),
      region: region,
      game: game,
      gameName: gameName,
      company: game ? core.COMPANIES[game.company] : null,
      routes: routes,
      to: emailRoute ? emailRoute.email : '',
      complete: !!(email && (ids || name) && (game || clean(input.otherGame, 80)))
    };
  };

  core.mailto = function (to, subject, body) {
    return 'mailto:' + (to || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  else root.SYG = core;
})(this);
