// A tap on a screenshot shows it large; without this script the link opens the picture.
(function () {
  var view = document.createElement('dialog');
  if (!view.showModal) return;
  view.className = 'view';
  view.setAttribute('aria-label', 'Screenshot, large');
  var img = document.createElement('img');
  var close = document.createElement('button');
  close.className = 'sr';
  close.textContent = 'Close';
  view.append(img, close);
  document.body.append(view);
  view.addEventListener('click', function () { view.close(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.zoom');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var small = a.querySelector('img');
    img.src = a.href;
    img.alt = small.alt;
    img.width = small.getAttribute('width');
    img.height = small.getAttribute('height');
    view.showModal();
  });
})();
