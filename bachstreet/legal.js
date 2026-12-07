// Shared behaviour for terms.html and privacy.html:
// keeps the TOC open on desktop, highlights the section in view, and shows a back-to-top button.
(function () {
  var toc = document.querySelector('.toc');
  var desktop = window.matchMedia('(min-width: 1024px)');

  // Always open on desktop (sidebar); collapsed by default on mobile/tablet
  function syncToc() {
    if (!toc) return;
    if (desktop.matches) toc.setAttribute('open', '');
    else toc.removeAttribute('open');
  }
  syncToc();
  desktop.addEventListener('change', syncToc);

  // Collapse the mobile/tablet TOC after picking a section
  if (toc) {
    toc.addEventListener('click', function (e) {
      if (e.target.closest('a') && !desktop.matches) toc.removeAttribute('open');
    });
  }

  // Scrollspy
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var sections = links
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);

  // Active section = the last one whose heading has scrolled past the top third of the screen
  var activeId = null;
  function updateActive() {
    if (!sections.length) return;
    var line = window.innerHeight * 0.3;
    var current = sections[0];
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) current = s; });
    // At the very bottom, highlight the last section even if it is short
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    }
    if (current.id === activeId) return;
    activeId = current.id;
    links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    byId[current.id].classList.add('active');
    byId[current.id].setAttribute('aria-current', 'true');
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; updateActive(); });
  }, { passive: true });
  window.addEventListener('resize', updateActive);
  updateActive();

  // Back to top (mobile/tablet)
  var topBtn = document.querySelector('.to-top');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      topBtn.classList.toggle('show', window.scrollY > 600);
    }, { passive: true });
    topBtn.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  }
})();
