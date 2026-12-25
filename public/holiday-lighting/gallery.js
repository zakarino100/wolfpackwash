// Standalone progressive enhancement. No customer data or network writes.
for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const slides = [...carousel.querySelectorAll('[data-slide]')];
  const count = carousel.querySelector('[data-count]');
  const pause = carousel.querySelector('[data-pause]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, paused = motion.matches, focused = false, hovered = false, visible = false;
  let timer, requestVersion = 0, requestedIndex = 0;
  const show = async (next, manual = false) => {
    const version = ++requestVersion;
    requestedIndex = (next + slides.length) % slides.length;
    const target = requestedIndex;
    const image = slides[target].querySelector('img');
    if (image) {
      image.loading = 'eager';
      try { await image.decode(); } catch { /* Keep accessible alt text if an asset fails. */ }
    }
    if (version !== requestVersion) return;
    index = target;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    count.setAttribute('aria-live', manual ? 'polite' : 'off');
    count.textContent = `${index + 1} / ${slides.length}`;
    if (visible) preloadNext();
  };
  const preloadNext = () => { const img = slides[(index + 1) % slides.length].querySelector('img'); if (img) img.loading = 'eager'; };
  const schedule = () => {
    clearTimeout(timer);
    pause.textContent = paused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${carousel.getAttribute('aria-label')}`);
    if (!paused && !focused && !hovered && visible && !document.hidden) timer = setTimeout(async () => { await show(index + 1); schedule(); }, Number(carousel.dataset.delay) || 7000);
  };
  const navigate = (offset) => { paused = true; show(requestedIndex + offset, true); schedule(); };
  carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => navigate(-1));
  carousel.querySelector('[data-carousel-next]').addEventListener('click', () => navigate(1));
  pause.addEventListener('click', () => { paused = !paused; schedule(); });
  carousel.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', () => { focused = true; schedule(); });
  carousel.addEventListener('focusout', () => { focused = carousel.contains(document.activeElement); setTimeout(() => { focused = carousel.contains(document.activeElement); schedule(); }, 0); });
  carousel.addEventListener('keydown', (event) => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); navigate(event.key === 'ArrowLeft' ? -1 : 1); } });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { if (motion.matches) paused = true; schedule(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) preloadNext(); schedule(); }, {threshold:0.2}).observe(carousel);
  else { visible = true; }
  show(0); schedule();
}
