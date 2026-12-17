(() => {
  const root = document.documentElement;
  const body = document.body;
  const themeButtons = document.querySelectorAll('.theme-toggle');
  const motionButton = document.querySelector('.motion-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const year = document.querySelector('#current-year');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const en = (root.lang || '').toLowerCase().startsWith('en');
  const t = en
    ? { light: 'Switch to light mode', dark: 'Switch to dark mode', motionOn: 'Turn animations on', motionOff: 'Reduce motion', open: 'Open menu', close: 'Close menu' }
    : { light: 'Ativar modo claro', dark: 'Ativar modo escuro', motionOn: 'Ativar animações', motionOff: 'Reduzir movimento', open: 'Abrir menu', close: 'Fechar menu' };


  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch { /* storage may be unavailable */ }
    }
  };

  const preferredTheme = storage.get('portfolio-theme')
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  root.dataset.theme = preferredTheme;
  updateThemeLabels();
  updateThemeColor();

  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      storage.set('portfolio-theme', root.dataset.theme);
      updateThemeLabels();
      updateThemeColor();
    });
  });

  function updateThemeLabels() {
    themeButtons.forEach((button) => {
      button.setAttribute('aria-label', root.dataset.theme === 'dark' ? t.light : t.dark);
      button.setAttribute('title', root.dataset.theme === 'dark' ? t.light : t.dark);
    });
  }

  function updateThemeColor() {
    if (!themeColor) return;
    themeColor.setAttribute('content', root.dataset.theme === 'dark' ? '#1c1f1d' : '#eceee6');
  }

  const storedMotion = storage.get('portfolio-motion');
  if (storedMotion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    body.classList.add('reduce-motion');
  }

  if (motionButton) {
    updateMotionLabel();
    motionButton.addEventListener('click', () => {
      body.classList.toggle('reduce-motion');
      storage.set('portfolio-motion', body.classList.contains('reduce-motion') ? 'off' : 'on');
      updateMotionLabel();
      revealAllIfMotionIsReduced();
    });
  }

  function updateMotionLabel() {
    if (!motionButton) return;
    const motionIsOff = body.classList.contains('reduce-motion');
    const label = motionIsOff ? t.motionOn : t.motionOff;
    motionButton.setAttribute('aria-label', label);
    motionButton.setAttribute('title', label);
    motionButton.classList.toggle('is-off', motionIsOff);
  }

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const expanded = menuButton.getAttribute('aria-expanded') === 'true';
      setMenuState(!expanded);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setMenuState(false);
    });
  }

  function setMenuState(open) {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? t.close : t.open);
    nav.classList.toggle('open', open);
    body.classList.toggle('menu-open', open);
  }

  const header = document.querySelector('.site-header');
  if (header) {
    const setHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
    setHeader();
    window.addEventListener('scroll', setHeader, { passive: true });
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !body.classList.contains('reduce-motion')) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px' });

    reveals.forEach((item) => observer.observe(item));
  } else {
    reveals.forEach((item) => item.classList.add('visible'));
  }

  // Failsafe: content never remains invisible due to a script or observer issue.
  window.setTimeout(() => reveals.forEach((item) => item.classList.add('visible')), 1600);

  function revealAllIfMotionIsReduced() {
    if (body.classList.contains('reduce-motion')) {
      reveals.forEach((item) => item.classList.add('visible'));
    }
  }

  if (year) year.textContent = new Date().getFullYear();

})();
