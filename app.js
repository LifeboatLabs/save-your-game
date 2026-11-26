/* Save Your Game: the page. Everything happens here in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  var core = window.SYG;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'className') node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function bar(days) {
    var lit = core.barSegments(days);
    var b = el('div', { className: 'bar ' + core.barLevel(days), 'aria-hidden': 'true' });
    for (var i = 0; i < 20; i++) b.appendChild(el('span', { className: i < lit ? 'on' : '' }));
    return b;
  }

  function whenText(game, days) {
    var what = game.ends === 'game' ? 'Goes offline' : 'Online play ends';
    if (days < 0) return (game.ends === 'game' ? 'Went offline on ' : 'Online play ended on ') + core.formatDate(game.last);
    if (game.approx) return what + ' ' + game.approx;
    return (game.ends === 'game' ? 'Online until ' : 'Online play until ') + core.formatDate(game.last);
  }

  function gameCard(item) {
    var g = item.game, days = item.days, gone = days < 0;
    var facts = el('dl', { className: 'game-facts' }, [
      el('dt', { text: 'Company' }), el('dd', { text: core.COMPANIES[g.company].name }),
      el('dt', { text: 'What goes' }), el('dd', { text: g.lost }),
      g.kept ? el('dt', { text: 'What stays' }) : null, g.kept ? el('dd', { text: g.kept }) : null
    ]);
    var write = el('a', { className: 'btn btn-small', href: '?game=' + g.id + '#write', 'data-game': g.id, text: 'Write my request' });
    write.addEventListener('click', function (e) { e.preventDefault(); chooseGame(g.id, true); });
    var card = el('li', { className: 'game slot' + (gone ? ' is-gone' : ''), 'data-game': g.id }, [
      el('h3', { text: g.name }),
      el('p', { className: 'game-when', text: whenText(g, days) + '.' }),
      gone ? null : el('p', { className: 'game-days', text: g.approx ? 'Date to be confirmed' : core.daysText(days) + ' left' }),
      gone ? null : bar(days),
      facts,
      g.note ? el('p', { className: 'game-note', text: g.note }) : null,
      el('div', { className: 'game-foot' }, [
        write,
        el('p', { className: 'source' }, [document.createTextNode('Source: '), el('a', { href: g.source.url, text: g.source.label })])
      ])
    ]);
    return card;
  }

  function renderGames(now) {
    var sorted = core.sortGames(now);
    var list = $('game-list');
    list.textContent = '';
    sorted.soon.forEach(function (item) { list.appendChild(gameCard(item)); });
    var goneList = $('gone-list');
    goneList.textContent = '';
    sorted.gone.forEach(function (item) { goneList.appendChild(gameCard(item)); });
    $('gone').hidden = sorted.gone.length === 0;

    // The next game with an exact date goes in the hero.
    var next = null;
    sorted.soon.forEach(function (item) { if (!next && !item.game.approx) next = item; });
    if (next) {
      $('next-name').textContent = next.game.name + (next.game.ends === 'online' ? ' (online play)' : '');
      $('next-days').textContent = core.daysText(next.days) + (next.days === 0 ? '' : ' left');
      var b = $('next-bar');
      b.className = 'bar ' + core.barLevel(next.days);
      b.textContent = '';
      var lit = core.barSegments(next.days);
      for (var i = 0; i < 20; i++) b.appendChild(el('span', { className: i < lit ? 'on' : '' }));
      $('next-date').textContent = whenText(next.game, next.days) + '.';
      $('next-slot').hidden = false;
    }

    // The game picker in the writer.
    var select = $('f-game');
    var current = select.value;
    select.textContent = '';
    select.appendChild(el('option', { value: '', text: 'Choose a game' }));
    sorted.soon.concat(sorted.gone).forEach(function (item) {
      select.appendChild(el('option', { value: item.game.id, text: item.game.name }));
    });
    select.appendChild(el('option', { value: 'other', text: 'Another game' }));
    if (current) select.value = current;
  }

  function readForm() {
    var form = $('writer-form');
    var region = form.querySelector('input[name="region"]:checked');
    return {
      game: $('f-game').value,
      otherGame: $('f-other').value,
      region: region ? region.value : 'uk',
      email: $('f-email').value,
      ids: $('f-ids').value,
      characters: $('f-chars').value,
      platform: $('f-platform').value,
      name: $('f-name').value
    };
  }

  var lastLetter = null;

  function update() {
    var input = readForm();
    $('other-game').hidden = input.game !== 'other';
    var letter = core.makeLetter(input, new Date());
    lastLetter = letter;
    $('letter-subject').textContent = letter.subject;
    $('letter').textContent = letter.body;
    $('copy-status').textContent = '';
    $('copy-fallback').hidden = true;

    var mail = $('mail-letter');
    if (letter.to) {
      mail.href = core.mailto(letter.to, letter.subject, letter.body);
      mail.hidden = false;
    } else {
      mail.hidden = true;
    }

    var routes = $('routes');
    routes.textContent = '';
    if (letter.routes.length) {
      letter.routes.forEach(function (r) {
        var link = r.kind === 'email'
          ? el('a', { href: core.mailto(r.email, letter.subject, letter.body), text: r.label + ': ' + r.email })
          : el('a', { href: r.url, text: r.label });
        routes.appendChild(el('li', {}, [link, el('span', { className: 'route-how', text: r.tip })]));
      });
    } else if (input.game === 'other') {
      routes.appendChild(el('li', { text: 'Send it to the privacy contact in the game’s privacy policy. Use their data request form if they have one, and paste the letter into it.' }));
    } else {
      routes.appendChild(el('li', { text: 'Choose your game first, and we’ll show you where to send it.' }));
    }

    var law = core.LAW[letter.region];
    var after = 'Keep a copy of what you send and the date you sent it.';
    if (law.deadline) after += ' The company has ' + law.deadline + ' to reply.';
    $('send-after').textContent = after;
    if (law.complain) {
      $('send-after').appendChild(document.createTextNode(' If it doesn’t, you can complain to '));
      $('send-after').appendChild(el('a', { href: law.complain.url, text: law.complain.label }));
      $('send-after').appendChild(document.createTextNode('.'));
    }

    var sources = $('company-sources');
    sources.textContent = '';
    if (letter.company) {
      sources.appendChild(document.createTextNode('Where this comes from: '));
      letter.company.sources.forEach(function (s, i) {
        if (i) sources.appendChild(document.createTextNode(', '));
        sources.appendChild(el('a', { href: s.url, text: s.label }));
      });
    }
  }

  function chooseGame(id, jump) {
    $('f-game').value = id;
    update();
    try { history.replaceState(null, '', '?game=' + encodeURIComponent(id) + '#write'); } catch (e) { /* file:// */ }
    if (jump) {
      $('write').scrollIntoView();
      $('f-email').focus({ preventScroll: true });
    }
  }

  function copyLetter() {
    if (!lastLetter) return;
    var text = lastLetter.body;
    var status = $('copy-status');
    function fallback() {
      var box = $('copy-fallback');
      box.value = text;
      box.hidden = false;
      box.focus();
      box.select();
      status.textContent = 'Press Ctrl+C (or Cmd+C on a Mac) to copy it.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = 'Copied. Now paste it where it needs to go.';
      }, fallback);
    } else {
      fallback();
    }
  }

  function init() {
    document.documentElement.classList.add('js');
    renderGames(new Date());
    var params = new URLSearchParams(location.search);
    var wanted = params.get('game');
    if (wanted && (wanted === 'other' || core.findGame(wanted))) $('f-game').value = wanted;
    $('writer-form').addEventListener('input', update);
    $('writer-form').addEventListener('change', update);
    $('writer-form').addEventListener('submit', function (e) { e.preventDefault(); });
    $('copy-letter').addEventListener('click', copyLetter);
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
