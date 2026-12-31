// The live cards: copies of the app's own panels that count by themselves.
// First-party, no data collected, no network requests. Each has a
// made-up time of day.
(function () {
  var cards = document.querySelectorAll('[data-live]');
  if (!cards.length) return;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function plus(d, min) { return new Date(d.getTime() + min * 60000); }

  // Each card has a clock of its own, so the example night is always a night.
  // The seconds follow the real clock, so a reload does not start it over.
  var opened = Date.now(), into = opened % 3600000;
  var starts = { night: [22, 2], up: [13, 24], nap: [12, 26] };
  function clock(kind) {
    var d = new Date(2026, 11, 31, starts[kind][0], starts[kind][1]);
    return function () { return new Date(d.getTime() + into + Date.now() - opened); };
  }
  function day(h, m) { return new Date(2026, 11, 31, h, m); }

  function night() {
    return { title: 'Asleep for', since: day(19, 48), sub: 'In bed since 19:27 · fell asleep at 19:48',
      cols: [['Time to fall asleep', '21 min', 'Usually 16 min · +5 min tonight'],
        ['Exp. first wake', '00:47', 'Usually 00:05–01:48 (14 nights)']],
      actions: ['Woke'] };
  }
  function nap(s) {
    return { title: 'Napping for', since: s, sub: 'Fell asleep at ' + hm(s) + ', nap 1',
      cols: [['Usually wakes around', hm(plus(s, 95)), 'Usually ' + hm(plus(s, 82)) + '–' + hm(plus(s, 108)) + ' (14 days)'],
        ['Naps today', '–', 'No nap before this one']],
      actions: ['Nap ended'] };
  }
  function up(s) {
    return { title: 'Awake for', since: s, sub: 'Up since ' + hm(s) + ', after nap 1',
      cols: [['Next nap around', hm(plus(s, 215)), 'Usually ' + hm(plus(s, 200)) + '–' + hm(plus(s, 228)) + ' (14 days)'],
        ['Naps today', '1:12', '1 nap']],
      actions: ['Start nap now'] };
  }
  function make(kind) {
    return kind === 'nap' ? nap(day(12, 4)) : kind === 'up' ? up(day(12, 13)) : night();
  }

  cards.forEach(function (el) {
    var state = make(el.dataset.live), clk = clock(el.dataset.live), q = function (s) { return el.querySelector(s); };
    var woke = null, fed = false, ended = null;
    function draw() {
      q('.lc-art').src = '/assets/img/' + (state.title === 'Awake for' ? 'sun_moon' : 'moon_cloud') + '.png';
      q('.lc-title').textContent = woke ? 'Awake for' : state.title;
      q('.lc-sub').textContent = woke ? 'Woke at ' + hm(woke) + (fed ? ' · 1 feed' : '') : ended || state.sub;
      el.querySelectorAll('.lc-col').forEach(function (c, i) {
        c.children[0].textContent = state.cols[i][0];
        c.children[1].textContent = state.cols[i][1];
        c.children[2].textContent = state.cols[i][2];
      });
      var row = q('.lc-actions'), names = woke ? ['Back asleep', 'Fed'] : state.actions;
      row.textContent = '';
      names.forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = n === 'Fed' ? 'lc-btn lc-btn2' : 'lc-btn';
        b.textContent = n === 'Fed' && fed ? '✓ Fed' : n;
        if (n === 'Fed') b.setAttribute('aria-pressed', String(fed));
        b.addEventListener('click', function () { tap(n); });
        row.appendChild(b);
      });
      tick();
    }
    function tap(n) {
      var now = clk();
      if (n === 'Woke') { woke = now; fed = false; }
      else if (n === 'Back asleep') { ended = '1 waking so far' + (fed ? ' · 1 feed' : ''); woke = null; }
      else if (n === 'Fed') fed = !fed;
      else if (n === 'Nap ended') state = up(now);
      else if (n === 'Start nap now') { state = nap(now); state.sub = 'Fell asleep at ' + hm(now) + ', nap 2'; state.cols[1] = ['Naps today', '1:12', '1 nap before this one']; }
      draw();
      var first = q('.lc-actions button');
      if (n === 'Fed') first = q('.lc-btn2');
      if (first) first.focus({ preventScroll: true });
    }
    function tick() {
      var s = Math.max(0, Math.floor((clk() - (woke || state.since).getTime()) / 1000));
      q('.lc-count').textContent = Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    }
    draw();
    setInterval(tick, 1000);
  });
})();
