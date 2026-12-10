(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Ano no rodapé
  const y = $('#y'); if (y) y.textContent = new Date().getFullYear();

  // Menu mobile
  const gnav = $('.gnav'), toggle = $('.gnav__toggle');
  toggle?.addEventListener('click', () => {
    const open = gnav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $$('.gnav__list a').forEach(a => a.addEventListener('click', () => {
    gnav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', false);
  }));

  // Abas "No seu PC" / "Virtualizado e Cloud"
  const tabs = $$('.lineup__tab');
  const showTab = id => {
    tabs.forEach(t => {
      const on = t.dataset.tab === id;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
    });
    $$('[data-panel]').forEach(p => (p.hidden = p.dataset.panel !== id));
  };
  tabs.forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
  $$('[data-goto]').forEach(a => a.addEventListener('click', () => showTab(a.dataset.goto)));

  // Galeria horizontal
  $$('[data-rail]').forEach(rail => {
    const track = $('.rail__track', rail);
    const [prev, next] = $$('.rail__btn', rail);
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 400) + 20;
    const update = () => {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    $$('.rail__btn', rail).forEach(b =>
      b.addEventListener('click', () => track.scrollBy({ left: step() * +b.dataset.dir })));
    track.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  });

  // Revelação ao rolar
  const io = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => (io ? io.observe(el) : el.classList.add('is-in')));

  // Contadores
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const countIO = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, end = parseFloat(el.dataset.count), dec = String(end).includes('.') ? 1 : 0;
      if (reduce) return;
      const t0 = performance.now(), dur = 1400;
      const tick = t => {
        const p = Math.min((t - t0) / dur, 1), v = end * (1 - Math.pow(1 - p, 3));
        el.textContent = `+${v.toFixed(dec)}${el.dataset.suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO && countIO.observe(el));

  // Iframe do portal: se o site bloquear incorporação, o link de fallback já está visível.
})();
