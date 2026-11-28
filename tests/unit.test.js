// Unit tests for core.js. Run: node tests/unit.test.js (no dependencies).
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const core = require('../core.js');

const ROOT = path.join(__dirname, '..');
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const NOW = new Date(2026, 10, 26, 21, 0); // 26 November 2026, evening, local time

test('dates format the long way round', () => {
  assert.strictEqual(core.formatDate('2026-12-31'), '31 December 2026');
  assert.strictEqual(core.formatDate('2027-01-01'), '1 January 2027');
  assert.strictEqual(core.formatDate('nonsense'), '');
});

test('days left count whole local days', () => {
  assert.strictEqual(core.daysUntil(NOW, '2026-12-31'), 35);
  assert.strictEqual(core.daysUntil(NOW, '2027-01-31'), 66);
  assert.strictEqual(core.daysUntil(NOW, '2026-11-26'), 0);
  assert.strictEqual(core.daysUntil(NOW, '2026-11-25'), -1);
  assert.strictEqual(core.daysText(0), 'Last day today');
  assert.strictEqual(core.daysText(1), '1 day');
  assert.strictEqual(core.daysText(35), '35 days');
});

test('every game is complete and points at a real company', () => {
  const ids = new Set();
  core.GAMES.forEach((g) => {
    assert.ok(g.id && !ids.has(g.id), 'unique id ' + g.id); ids.add(g.id);
    assert.ok(core.COMPANIES[g.company], g.id + ' company');
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(g.last) && core.formatDate(g.last), g.id + ' date');
    assert.ok(g.ends === 'game' || g.ends === 'online', g.id + ' ends');
    assert.ok(g.lost, g.id + ' says what goes');
    assert.ok(g.source && /^https:\/\//.test(g.source.url), g.id + ' has an https source');
  });
});

test('every company has a way in and an official source', () => {
  Object.keys(core.COMPANIES).forEach((id) => {
    const c = core.COMPANIES[id];
    assert.ok(c.routes.length, id);
    c.routes.forEach((r) => {
      assert.ok(r.kind === 'email' ? /^[^@\s]+@[^@\s]+\.[a-z]+$/.test(r.email) : /^https:\/\//.test(r.url), id + ' route');
      assert.ok(r.tip, id + ' route tip');
    });
    c.sources.forEach((s) => assert.ok(/^https:\/\//.test(s.url), id + ' source'));
    core.REGIONS.forEach((region) => assert.ok(core.routesFor(id, region).length, id + ' has a route for ' + region));
  });
});

test('games sort soonest first, same-day games keep their listed order', () => {
  const s = core.sortGames(NOW);
  assert.strictEqual(s.soon[0].game.id, 'nba-2k25');
  assert.strictEqual(s.soon[1].game.id, 'myteam-mobile-2k25');
  assert.strictEqual(s.soon[2].game.id, 'new-world');
  for (let i = 1; i < s.soon.length; i++) assert.ok(s.soon[i].days >= s.soon[i - 1].days);
  assert.strictEqual(s.gone.length, 0);
  const later = core.sortGames(new Date(2027, 1, 10));
  assert.deepStrictEqual(later.gone.map((x) => x.game.id), ['new-world', 'nba-2k25', 'myteam-mobile-2k25']);
});

test('the health bar fills with the time left', () => {
  assert.strictEqual(core.barSegments(-1), 0);
  assert.strictEqual(core.barSegments(0), 1);
  assert.strictEqual(core.barSegments(35), 2);
  assert.strictEqual(core.barSegments(365), 20);
  assert.strictEqual(core.barSegments(900), 20);
  assert.strictEqual(core.barLevel(10), 'low');
  assert.strictEqual(core.barLevel(66), 'mid');
  assert.strictEqual(core.barLevel(200), 'high');
});

test('Bandai Namco: Europe goes to its DPO, everyone else to the Americas team', () => {
  assert.deepStrictEqual(core.routesFor('bandainamco', 'uk').map((r) => r.email), ['dpo@bandainamcoent.eu']);
  assert.deepStrictEqual(core.routesFor('bandainamco', 'eu').map((r) => r.email), ['dpo@bandainamcoent.eu']);
  assert.deepStrictEqual(core.routesFor('bandainamco', 'ca').map((r) => r.email), ['privacy@bandainamcoent.com']);
  assert.strictEqual(core.routesFor('nobody', 'uk').length, 0);
});

const ME = { game: 'new-world', email: 'thane@example.com', ids: 'ThaneOfCawdor', characters: 'Thane, Brisk', platform: 'Steam', name: 'Sam' };

test('UK letter: Articles 15 and 20 of the UK GDPR, one month, the shutdown date', () => {
  const l = core.makeLetter(Object.assign({ region: 'uk' }, ME), NOW);
  assert.strictEqual(l.subject, 'Subject access request: my New World: Aeternum data');
  assert.ok(l.body.includes('Article 15 of the UK GDPR'));
  assert.ok(l.body.includes('data portability (Article 20)'));
  assert.ok(l.body.includes('machine-readable format'));
  assert.ok(l.body.includes('please explain what they mean'));
  assert.ok(l.body.includes('New World: Aeternum is due to go offline on 31 January 2027.'));
  assert.ok(l.body.includes('kept until you have dealt with this request'));
  assert.ok(l.body.includes('within one month'));
  ['thane@example.com', 'ThaneOfCawdor', 'Thane, Brisk', 'Steam', '\nSam\n26 November 2026'].forEach((t) => assert.ok(l.body.includes(t), t));
  assert.strictEqual(l.to, 'games-privacy@amazon.com');
  assert.strictEqual(l.complete, true);
});

test('EU letter names the GDPR; California uses the CCPA and 45 days; elsewhere asks politely', () => {
  const eu = core.makeLetter(Object.assign({ region: 'eu' }, ME), NOW);
  assert.ok(eu.body.includes('General Data Protection Regulation (GDPR)'));
  const ca = core.makeLetter(Object.assign({ region: 'ca' }, ME), NOW);
  assert.ok(ca.body.includes('California Consumer Privacy Act (CCPA)'));
  assert.ok(ca.body.includes('45 calendar days'));
  assert.ok(ca.body.includes('portable'));
  assert.ok(!ca.body.includes('Article 15'));
  const other = core.makeLetter(Object.assign({ region: 'other' }, ME), NOW);
  assert.ok(other.body.includes('any data protection law that applies to me'));
  assert.ok(!other.body.includes('GDPR') && !other.body.includes('CCPA'));
});

test('online-only shutdowns and approximate dates read correctly', () => {
  const nba = core.makeLetter({ game: 'nba-2k25', region: 'uk', email: 'a@b.co', ids: 'x' }, NOW);
  assert.ok(nba.body.includes('The online service for NBA 2K25 is due to go offline on 31 December 2026.'));
  assert.strictEqual(nba.to, 'support@2k.com');
  const syn = core.makeLetter({ game: 'synduality', region: 'uk', email: 'a@b.co', ids: 'x' }, NOW);
  assert.ok(syn.body.includes('is due to go offline after May 2027.'));
  assert.strictEqual(syn.to, 'dpo@bandainamcoent.eu');
});

test('a game that has gone still gets a letter', () => {
  const l = core.makeLetter({ game: 'new-world', region: 'uk', email: 'a@b.co', ids: 'x' }, new Date(2027, 2, 1));
  assert.ok(l.body.includes('New World: Aeternum went offline on 31 January 2027. If you still hold my data, please send me a copy.'));
});

test('another game: no address, placeholders until filled, odd input cleaned', () => {
  const blank = core.makeLetter({ game: 'other', region: 'uk' }, NOW);
  assert.ok(blank.body.includes('[the game]'));
  assert.ok(blank.body.includes('[your account email]'));
  assert.ok(blank.body.includes('[your name or username]'));
  assert.strictEqual(blank.to, '');
  assert.strictEqual(blank.routes.length, 0);
  assert.strictEqual(blank.complete, false);
  const odd = core.makeLetter({ game: 'other', otherGame: 'City\n\tof   Heroes', region: 'nowhere', email: ' me@x.org ', ids: 'Hero' }, NOW);
  assert.strictEqual(odd.region, 'uk');
  assert.ok(odd.body.includes('in connection with City of Heroes.'));
  assert.ok(odd.body.includes('Email address on my account: me@x.org'));
  assert.ok(!/Character name/.test(odd.body), 'optional lines left out');
  assert.strictEqual(odd.complete, true);
});

test('mailto links encode the subject and body', () => {
  const m = core.mailto('a@b.co', 'Hi & bye', 'Line 1\nLine 2');
  assert.strictEqual(m, 'mailto:a@b.co?subject=Hi%20%26%20bye&body=Line%201%0ALine%202');
});

test('asset versions match core.VERSION', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const versions = [...html.matchAll(/\.(?:js|css|svg)\?v=(\d+)/g)].map((m) => m[1]);
  assert.ok(versions.length >= 4);
  versions.forEach((v) => assert.strictEqual(v, core.VERSION));
});

test('the "checked on" date in the page matches core.CHECKED', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('Checked on ' + core.formatDate(core.CHECKED).replace(/ /g, '&nbsp;')));
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('  ok   ' + name); }
  catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + (e && e.message)); }
}
console.log('\n' + (tests.length - failed) + ' passed' + (failed ? ', ' + failed + ' failed' : ''));
process.exit(failed ? 1 : 0);
