(() => {
  'use strict';

  const root = document.documentElement;
  const main = document.querySelector('main');
  const menu = document.querySelector('.menu-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const links = document.querySelector('.menu-links');
  const slider = links.querySelector('.nav-slider');
  const header = document.querySelector('.site-header');
  const brand = document.querySelector('.brand');
  const profile = document.querySelector('.profile');
  const backTop = document.querySelector('.back-top');
  const viewer = document.querySelector('.figure-viewer');
  const play = document.querySelector('.game-launch');
  const reward = 'meow-mail:scarf';
  const catModule = new URL('../game/home-cat.js', document.currentScript.src);
  let scarf, visitor;
  try { scarf = localStorage.getItem(reward); } catch {}

  function delivered(gold) {
    scarf = gold || scarf === 'gold' ? 'gold' : 'teal';
    try { localStorage.setItem(reward, scarf); } catch {}
    return showCat();
  }

  async function showCat() {
    if (!scarf) return;
    try {
      const { visit } = await import(catModule);
      visitor ||= visit(header.querySelector('.masthead'), reducedMotion);
      visitor.update(scarf === 'gold', !!main.querySelector('.canyon[open]'));
      return visitor;
    } catch (error) {
      console.warn('Could not display the mail cat.', error);
    }
  }
  // The navigation and its cat stay mounted across page changes.
  showCat();
  window.addEventListener('storage', event => {
    if (event.key === reward && event.newValue) {
      scarf = event.newValue;
      showCat();
    }
  });

  play.addEventListener('click', async () => {
    const game = main.querySelector('.canyon');
    if (!game || play.hasAttribute('aria-busy')) return;
    play.setAttribute('aria-busy', 'true');
    play.title = play.getAttribute('aria-label');
    try {
      const { openGame } = await import(game.dataset.module);
      if (game.isConnected) {
        await openGame(game, delivered);
        visitor?.update(scarf === 'gold', game.open);
      }
    } catch (error) {
      console.error(error);
      play.title = 'Unable to load Meow Mail. Please reload and try again.';
      window.alert(play.title);
    } finally {
      play.removeAttribute('aria-busy');
    }
  });

  const expanded = button => button.getAttribute('aria-expanded') === 'true';
  const currentLink = () => links.querySelector('[aria-current]');

  function slideTo(link) {
    if (!slider.offsetParent) {
      slider.removeAttribute('style');
      return;
    }
    if (!link || !link.offsetWidth) {
      slider.style.opacity = 0;
      return;
    }
    slider.style.transform = `translateX(${link.offsetLeft}px)`;
    slider.style.width = `${link.offsetWidth}px`;
    slider.style.opacity = 1;
  }

  // Re-measure after fonts load and on layout changes, without sliding on resize.
  function alignSlider() {
    slider.classList.remove('ready');
    slideTo(currentLink());
    slider.getBoundingClientRect();
    slider.classList.add('ready');
  }
  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('mouseenter', () => slideTo(link));
    link.addEventListener('focus', () => slideTo(link));
  });
  links.addEventListener('mouseleave', () => slideTo(currentLink()));
  links.addEventListener('focusout', () => slideTo(currentLink()));
  alignSlider();
  document.fonts.ready.then(alignSlider);
  window.addEventListener('resize', () => {
    // Returning from the desktop layout should not reopen the mobile menu.
    if (expanded(menu) && !menu.offsetWidth) menu.setAttribute('aria-expanded', 'false');
    alignSlider();
  });

  function updateScrollControls() {
    header.classList.toggle('scrolled', window.scrollY > 4);
    brand.classList.toggle('visible', profile.getBoundingClientRect().bottom < 50);
    backTop.classList.toggle('visible', window.scrollY > 360 &&
      window.scrollY + window.innerHeight < root.scrollHeight - 70);
  }
  window.addEventListener('scroll', updateScrollControls, { passive: true });
  window.addEventListener('resize', updateScrollControls);
  window.addEventListener('load', updateScrollControls);

  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', !expanded(menu)));
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) menu.setAttribute('aria-expanded', false);
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !event.target.closest('.mail-lane')) menu.setAttribute('aria-expanded', false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded(menu)) {
      menu.setAttribute('aria-expanded', false);
      menu.focus();
    }
  });

  async function copyCitation(button) {
    const pre = button.closest('.citation').querySelector('pre');
    const label = button.querySelector('span');
    try {
      await navigator.clipboard.writeText(pre.textContent);
      label.textContent = 'Copied!';
    } catch {
      // Leave the text selected for manual copying when clipboard access is blocked.
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = document.execCommand('copy') ? 'Copied!' : 'Text selected';
    }
    setTimeout(() => { label.textContent = 'Copy'; }, 1800);
  }

  // Keep the original image URL available for new tabs and non-JS browsers.
  if (viewer.showModal) {
    const frame = viewer.querySelector('.figure-frame');
    const zoom = viewer.querySelector('.figure-zoom');
    main.addEventListener('click', event => {
      const link = event.target.closest('.figure-link');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = link.querySelector('img').cloneNode();
      image.loading = 'eager';
      const title = link.closest('.paper')?.querySelector('h3');
      viewer.querySelector('h2').textContent = title ? title.textContent.trim() : image.alt;
      viewer.querySelector('a').href = link.href;
      zoom.setAttribute('aria-pressed', 'false');
      zoom.replaceChildren(image);
      viewer.showModal();
    });
    zoom.addEventListener('click', event => {
      const magnify = zoom.getAttribute('aria-pressed') !== 'true';
      const bounds = zoom.getBoundingClientRect();
      // Center the tapped detail, or the middle of the image for keyboard users.
      const x = event.detail ? (event.clientX - bounds.left) / bounds.width : .5;
      const y = event.detail ? (event.clientY - bounds.top) / bounds.height : .5;
      zoom.setAttribute('aria-pressed', magnify);
      if (magnify) {
        frame.scrollLeft = x * zoom.offsetWidth - frame.clientWidth / 2;
        frame.scrollTop = y * zoom.offsetHeight - frame.clientHeight / 2;
      }
    });
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => { if (!viewer.open) zoom.replaceChildren(); });
    window.addEventListener('popstate', () => viewer.close());
  }

  function filterPapers(topic, animate = false) {
    main.querySelectorAll('.papers[aria-labelledby]').forEach(list => {
      let matches = 0;
      list.querySelectorAll('.publication').forEach(paper => {
        paper.hidden = !!topic && !paper.dataset.topics.split(',').includes(topic);
        if (!paper.hidden) matches++;
      });
      list.hidden = !matches;
      const heading = document.getElementById(list.getAttribute('aria-labelledby'));
      if (heading) heading.hidden = !matches;
      if (matches && animate && !reducedMotion.matches) {
        list.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      }
    });
    updateScrollControls();
  }

  function restoreTopic() {
    const select = main.querySelector('.topic-filter select');
    if (!select) return;
    const topic = new URLSearchParams(location.search).get('topic') || '';
    select.value = topic === 'reinforcement-learning' ? 'rl-vla' : topic === 'llms' ? 'llms-agents' : topic;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
    filterPapers(select.value);
  }

  main.addEventListener('change', event => {
    if (!event.target.matches('.topic-filter select')) return;
    const topic = event.target.value;
    filterPapers(topic, true);
    const url = new URL(location.href);
    if (topic) url.searchParams.set('topic', topic);
    else url.searchParams.delete('topic');
    history.replaceState(history.state, '', url);
  });

  main.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('.copy-btn')) return copyCitation(button);
    if (!button.matches('.news-toggle, .citation-toggle')) return;
    button.setAttribute('aria-expanded', !expanded(button));
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.classList.toggle('open', expanded(button));
    panel.inert = !expanded(button);
  });

  function initBeyondResearch() {
    const beyond = main.querySelector('.beyond');
    const spot = beyond?.querySelector('.mario-spot');
    if (!spot) return;

    function jump() {
      if (reducedMotion.matches) return;
      // Restart both animations together if the panel is toggled mid-jump.
      if (spot.classList.contains('jumping')) {
        spot.classList.remove('jumping');
        spot.getBoundingClientRect();
      }
      spot.classList.add('jumping');
    }

    beyond.addEventListener('toggle', jump);
    spot.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') jump();
    });
    spot.addEventListener('animationend', event => {
      if (event.animationName === 'hop') spot.classList.remove('jumping');
    });
  }

  function prepareContent() {
    const game = main.querySelector('.canyon');
    play.hidden = !game || !viewer.showModal;
    game?.addEventListener('close', () => visitor?.update(scarf === 'gold', false));
    main.querySelectorAll('.reveal').forEach(panel => { panel.inert = true; });
    initBeyondResearch();
    restoreTopic();
    window.initCarousels?.();
    updateScrollControls();
    main.querySelectorAll('table').forEach(table => {
      const container = document.createElement('div');
      container.className = 'table-wrapper';
      table.before(container);
      container.append(table);
    });

    if (!main.querySelector('article')) return;
    if (!window.MathJax) {
      window.MathJax = {
        tex: {
          inlineMath: [['$', '$'], ['\\(', '\\)']],
          displayMath: [['$$', '$$'], ['\\[', '\\]']]
        }
      };
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
      document.head.append(script);
    } else if (window.MathJax.typesetPromise) {
      MathJax.typesetPromise([main]);
    }
  }
  prepareContent();

  // Keep the header mounted across internal page changes. Normal links remain
  // available for downloads, fragments, new tabs and browsers without fetch.
  if (!window.fetch || !window.AbortController) return;
  let pending;
  let currentPath = location.pathname;

  async function navigate(url, push) {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    main.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(response.status);
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (controller.signal.aborted) return;
      const next = doc.querySelector('main');
      if (!next) throw new Error('Missing page content');

      // Keep the old page readable while fetching. Only fade the content column
      // once the new document is ready, and discard superseded requests.
      main.classList.add('changing');
      await Promise.allSettled(main.getAnimations().map(animation => animation.finished));
      if (controller.signal.aborted) return;

      window.MathJax?.typesetClear?.([main]);
      if (push) history.pushState(null, '', response.url);
      currentPath = location.pathname;
      document.title = doc.title;
      document.querySelector('link[rel="canonical"]').href = doc.querySelector('link[rel="canonical"]').href;
      document.querySelector('meta[name="description"]').content = doc.querySelector('meta[name="description"]').content;

      const active = doc.querySelector('#menu [aria-current]')?.getAttribute('href');
      links.querySelectorAll('a').forEach(link => {
        if (link.getAttribute('href') === active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      slideTo(currentLink());
      if (viewer.open) viewer.close();
      main.querySelector('.canyon[open]')?.close();
      // Media can enter an error state in DOMParser's inactive document during
      // the fade. Import fresh nodes so loading starts in the live document.
      const content = document.importNode(next, true);
      main.replaceChildren(...content.childNodes);
      prepareContent();
      main.focus({ preventScroll: true });
      if (push) window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    } catch (error) {
      if (!controller.signal.aborted) location.assign(url);
    } finally {
      if (pending === controller) {
        main.classList.remove('changing');
        main.removeAttribute('aria-busy');
        pending = null;
      }
    }
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.hash || /\.[^/]+$/.test(url.pathname)) return;
    event.preventDefault();
    if (url.href === location.href) {
      pending?.abort();
      window.scrollTo({ top: 0 });
    } else {
      navigate(url, true);
    }
  });

  window.addEventListener('popstate', () => {
    pending?.abort();
    if (location.pathname !== currentPath) navigate(location.href, false);
    else restoreTopic();
  });
})();
