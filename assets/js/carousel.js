(() => {
  'use strict';

  function initCarousel(carousel) {
    if (carousel.dataset.initialized) return;
    carousel.dataset.initialized = 'true';
    const track = carousel.querySelector('.hc-track-container');
    const previous = carousel.querySelector('.hc-prev');
    const next = carousel.querySelector('.hc-next');

    function updateButtons() {
      previous.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    }

    function step(direction) {
      const gap = parseFloat(getComputedStyle(track).columnGap);
      const width = track.firstElementChild.getBoundingClientRect().width;
      track.scrollBy({ left: direction * (width + gap) });
    }

    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    track.addEventListener('scroll', updateButtons, { passive: true });
    carousel.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    });
    new ResizeObserver(updateButtons).observe(track);
    updateButtons();
  }

  window.initCarousels = () => document.querySelectorAll('.hc-carousel').forEach(initCarousel);
})();
