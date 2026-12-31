// The Features index: the chapter on screen turns gold, and a gold mark
// glides from one to the next. First-party, no data, no network requests.
(function () {
  var side = document.querySelector('.side');
  if (!side) return;
  var links = [].slice.call(side.querySelectorAll('a'));
  var chapters = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var mark = document.createElement('span');
  mark.className = 'side-mark';
  mark.setAttribute('aria-hidden', 'true');
  side.appendChild(mark);
  var now = -1, waiting = false;
  function update() {
    waiting = false;
    var line = window.innerHeight * 0.35, at = 0;
    chapters.forEach(function (c, i) { if (c.getBoundingClientRect().top <= line) at = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) at = links.length - 1;
    if (at !== now) {
      links.forEach(function (a, i) {
        if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      now = at;
    }
    mark.style.transform = 'translateY(' + links[at].offsetTop + 'px)';
    mark.style.height = links[at].offsetHeight + 'px';
  }
  function ask() { if (!waiting) { waiting = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  update();
})();
