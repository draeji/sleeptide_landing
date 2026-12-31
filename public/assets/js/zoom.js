// Click a screenshot to float it to the middle of the screen over a dark
// overlay; click anywhere (or press Escape) to float it back. First-party,
// no data collected, no network requests.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MS = reduce ? 0 : 380;
  var open = null;

  function target(img) {
    var r = img.naturalWidth / img.naturalHeight;
    var maxW = window.innerWidth * 0.92, maxH = window.innerHeight * 0.92;
    var w = Math.min(maxW, maxH * r), h = w / r;
    return { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h };
  }

  // The box the picture actually fills inside its element (object-fit: contain).
  function shown(img) {
    var b = img.getBoundingClientRect();
    if (getComputedStyle(img).objectFit !== 'contain') return b;
    var r = img.naturalWidth / img.naturalHeight;
    var w = Math.min(b.width, b.height * r), h = w / r;
    return { left: b.left + (b.width - w) / 2, top: b.top + (b.height - h) / 2, width: w, height: h };
  }

  function fromTo(clone, from, to) {
    var sx = from.width / to.width, sy = from.height / to.height;
    return 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + sx + ',' + sy + ')';
  }

  function corners(img, from, to) {
    var own = getComputedStyle(img).borderRadius;
    if (own.indexOf('%') > 0) return own; // scales with the picture
    return parseFloat(own) * to.width / from.width + 'px';
  }

  function show(img) {
    var to = target(img), from = shown(img);
    var overlay = document.createElement('div');
    overlay.className = 'zoom-overlay';
    var clone = document.createElement('img');
    clone.src = img.currentSrc || img.src;
    clone.alt = img.alt;
    clone.className = 'zoom-img';
    clone.style.left = to.left + 'px';
    clone.style.top = to.top + 'px';
    clone.style.width = to.width + 'px';
    clone.style.height = to.height + 'px';
    clone.style.transform = fromTo(clone, from, to);
    clone.style.borderRadius = corners(img, from, to);
    document.body.appendChild(overlay);
    document.body.appendChild(clone);
    img.style.visibility = 'hidden';
    open = { img: img, clone: clone, overlay: overlay, to: to };
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        overlay.classList.add('on');
        clone.style.transform = 'none';
        if (clone.style.borderRadius.indexOf('%') < 0) clone.style.borderRadius = '';
        else clone.style.border = '0';
      });
    });
  }

  function hide() {
    if (!open) return;
    var o = open;
    open = null;
    var back = shown(o.img);
    o.clone.style.transform = fromTo(o.clone, back, o.to);
    o.clone.style.borderRadius = corners(o.img, back, o.to);
    o.overlay.classList.remove('on');
    setTimeout(function () {
      o.img.style.visibility = '';
      o.clone.remove();
      o.overlay.remove();
    }, MS);
  }

  // Each picture is a link to its file, so it still opens without this script.
  document.querySelectorAll('a.zoom').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      var img = a.querySelector('img');
      if (open) hide(); else if (img.naturalWidth) show(img);
    });
  });
  document.addEventListener('click', function () { if (open) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
