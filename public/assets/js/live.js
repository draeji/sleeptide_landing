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

  // The app's own icons (Lucide, ISC licence).
  var icons = {
    'Woke': ['M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0', 'M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
    'Back asleep': ['M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401'],
    'Fed': ['M8 2h8', 'M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2', 'M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0'],
    'check': ['M20 6 9 17l-5-5'],
    'Start nap now': ['M13 16a3 3 0 0 1 0 6H7a5 5 0 1 1 4.9-6z', 'M18.376 14.512a6 6 0 0 0 3.461-4.127c.148-.625-.659-.97-1.248-.714a4 4 0 0 1-5.259-5.26c.255-.589-.09-1.395-.716-1.248a6 6 0 0 0-4.594 5.36'],
    'Nap ended': ['M12 3v6', 'M16 17a4 4 0 0 0-8 0', 'M19.07 9.93l-1.41 1.41', 'M2 17h2', 'M20 17h2', 'M22 21H2', 'M4.93 9.93l1.41 1.41', 'M9 6l3-3 3 3']
  };
  function icon(name) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    var set = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (var k in set) svg.setAttribute(k, set[k]);
    p.setAttribute('d', icons[name].join(''));
    svg.appendChild(p);
    return svg;
  }

  cards.forEach(function (el) {
    var state = make(el.dataset.live), clk = clock(el.dataset.live), q = function (s) { return el.querySelector(s); };
    var woke = null, fed = false, wakings = 0, feeds = 0;
    function count(n) { return n + (n === 1 ? ' feed' : ' feeds'); }
    function draw() {
      q('.lc-art').src = '/assets/img/' + (state.title === 'Awake for' ? 'sun_moon' : 'moon_cloud') + '.png';
      q('.lc-title').textContent = woke ? 'Awake for' : state.title;
      q('.lc-sub').textContent = state.sub;
      if (woke || wakings) {
        var line = document.createElement('div');
        line.textContent = (woke ? 'Woke at ' + hm(woke) : wakings + (wakings === 1 ? ' waking' : ' wakings') + ' so far') + (feeds ? ', ' + count(feeds) : '');
        q('.lc-sub').appendChild(line);
      }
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
        b.appendChild(icon(n === 'Fed' && fed ? 'check' : n));
        b.appendChild(document.createTextNode(n));
        if (n === 'Fed') b.setAttribute('aria-pressed', String(fed));
        b.addEventListener('click', function () { tap(n); });
        row.appendChild(b);
      });
      tick();
    }
    function tap(n) {
      var now = clk();
      if (n === 'Woke') {
        if (!wakings) state.cols[1] = ['First wake', hm(now), 'Expected 00:47'];
        woke = now; fed = false; wakings++;
      }
      else if (n === 'Back asleep') woke = null;
      else if (n === 'Fed') { fed = !fed; feeds += fed ? 1 : -1; }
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
