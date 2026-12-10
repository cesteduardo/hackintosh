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

  // ---------- Dynamic Island ----------
  const island = $('[data-island]');
  if (island) {
    const pill = $('.island__pill', island);
    const panel = $('.island__panel', island);
    const label = $('[data-island-label]', island);
    const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let open = false, current = '';

    const size = () => {
      if (open) {
        island.style.setProperty('--iw', Math.min(560, innerWidth - 24) + 'px');
        island.style.setProperty('--ih', 44 + panel.scrollHeight + 'px');
      } else {
        island.style.removeProperty('--iw');
        island.style.removeProperty('--ih');
      }
    };
    const setOpen = v => {
      if (v === open) return;
      open = v;
      island.classList.toggle('is-open', v);
      pill.setAttribute('aria-expanded', v);
      pill.setAttribute('aria-label', v ? 'Fechar navegação' : 'Abrir navegação');
      size();
    };

    pill.addEventListener('click', () => setOpen(!open));
    if (canHover) {
      let t;
      island.addEventListener('mouseenter', () => { clearTimeout(t); setOpen(true); });
      island.addEventListener('mouseleave', () => { t = setTimeout(() => setOpen(false), 220); });
    }
    $$('a', panel).forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { setOpen(false); pill.focus(); } });
    document.addEventListener('click', e => { if (open && !island.contains(e.target)) setOpen(false); });
    addEventListener('resize', size);

    // Aparece depois que o cabeçalho sai da tela
    const header = $('.gnav');
    const showIO = new IntersectionObserver(([e]) => {
      island.classList.toggle('is-visible', !e.isIntersecting);
      if (e.isIntersecting) setOpen(false);
    });
    header && showIO.observe(header);

    // Atualiza o rótulo conforme a seção visível, com um leve "pulo"
    const setLabel = text => {
      if (text === current) return;
      current = text;
      label.classList.add('is-swap');
      setTimeout(() => {
        label.textContent = text;
        label.classList.remove('is-swap');
        if (!reduce) {
          island.classList.remove('is-bump'); void island.offsetWidth; island.classList.add('is-bump');
        }
      }, 180);
    };
    const secIO = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting && setLabel(e.target.dataset.islandTitle));
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-island-title]').forEach(s => secIO.observe(s));
  }

  // ---------- Liquid Glass: brilho que segue o ponteiro ----------
  const glass = $$('.gnav, .pcard, .why__item:not(.why__item--dark), .faq__item, .post, .chapters__list a, .browser, .hero__media, .footer');
  glass.forEach(el => el.classList.add('lg'));
  if (matchMedia('(hover: hover)').matches && !reduce) {
    let raf = 0, last;
    document.addEventListener('pointermove', e => {
      last = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = last.target.closest && last.target.closest('.lg');
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${last.clientX - r.left}px`);
        el.style.setProperty('--my', `${last.clientY - r.top}px`);
      });
    }, { passive: true });
  }

  // Iframe do portal: se o site bloquear incorporação, o link de fallback já está visível.
})();
