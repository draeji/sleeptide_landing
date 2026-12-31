// The Features index: the chapter on screen turns gold, and a gold mark
// glides from one to the next. On a phone the index is a bar that rolls to
// keep that chapter in the middle; it can be scrolled by hand, and a tap
// jumps. First-party, no data, no network requests.
(function () {
  var side = document.querySelector('.side');
  if (!side) return;
  var links = [].slice.call(side.querySelectorAll('a'));
  var chapters = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var phone = window.matchMedia('(max-width: 860px)');
  var mark = document.createElement('span');
  mark.className = 'side-mark';
  mark.setAttribute('aria-hidden', 'true');
  side.appendChild(mark);
  var now = -1, waiting = false, roll = 0, held = false, goal = -1, settle = 0;

  function middle(at, jump) {
    cancelAnimationFrame(roll);
    if (!phone.matches || held) return;
    var a = links[at], from = side.scrollLeft;
    var to = a.offsetLeft + a.offsetWidth / 2 - side.clientWidth / 2;
    if (jump || reduce.matches) { side.scrollLeft = to; return; }
    var start = performance.now();
    (function step(t) {
      var p = Math.min(1, Math.max(0, (t - start) / 450));
      side.scrollLeft = from + (to - from) * (1 - Math.pow(1 - p, 3));
      if (p < 1) roll = requestAnimationFrame(step);
    })(start);
  }

  function place(at) {
    mark.style.setProperty('--y', links[at].offsetTop + 'px');
    mark.style.setProperty('--h', links[at].offsetHeight + 'px');
    mark.style.setProperty('--x', links[at].offsetLeft + 'px');
    mark.style.setProperty('--w', links[at].offsetWidth + 'px');
  }

  function onScreen() {
    var line = Math.max(150, window.innerHeight * 0.35), at = 0;
    chapters.forEach(function (c, i) { if (c.getBoundingClientRect().top <= line) at = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) at = links.length - 1;
    return at;
  }

  function update() {
    waiting = false;
    var at = goal < 0 ? onScreen() : goal;
    if (at === now) return;
    links.forEach(function (a, i) {
      if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    place(at);
    middle(at, now < 0);
    now = at;
  }
  function ask() { if (!waiting) { waiting = true; requestAnimationFrame(update); } }

  // After a tap the bar goes straight to that chapter and waits there while
  // the page travels, instead of rolling through everything in between.
  function arrive() {
    clearTimeout(settle);
    settle = setTimeout(function () { goal = -1; ask(); }, 160);
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (!phone.matches || e.metaKey || e.ctrlKey || e.shiftKey) return;
      held = false;
      goal = i;
      clearTimeout(settle);
      settle = setTimeout(function () { goal = -1; ask(); }, 600);
      if (i === now) middle(i); else ask();
    });
  });

  // A finger on the bar has the say; the next chapter brings it back.
  side.addEventListener('touchstart', function () { held = true; cancelAnimationFrame(roll); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) {
    side.addEventListener(n, function () { held = false; }, { passive: true });
  });
  side.addEventListener('wheel', function () { cancelAnimationFrame(roll); }, { passive: true });

  window.addEventListener('scroll', function () { if (goal >= 0) arrive(); ask(); }, { passive: true });
  function again() { if (now >= 0) { place(now); middle(now, true); } ask(); }
  window.addEventListener('resize', again);
  if (document.fonts) document.fonts.ready.then(again);
  update();
})();
