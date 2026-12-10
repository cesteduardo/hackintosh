(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Ano no rodapé
  const y = $('#y'); if (y) y.textContent = new Date().getFullYear();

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

  // ---------- Topo: colado na borda, se solta em pílula ao rolar ----------
  const doc = document.documentElement;
  const marcar = () => doc.classList.toggle('solto', scrollY > 24);
  marcar();
  addEventListener('scroll', marcar, { passive: true });

  // ---------- Vidro líquido: a gota corre com mola e estica conforme a velocidade ----------
  const barras = [];
  // enquanto a página rola até a aba tocada, a gota não segue as seções do caminho
  let travado = false, soltar = 0;
  const travar = () => {
    travado = true; clearTimeout(soltar);
    soltar = setTimeout(() => { travado = false; }, 900);
  };
  addEventListener('scroll', () => { if (travado) { clearTimeout(soltar); soltar = setTimeout(() => { travado = false; }, 160); } }, { passive: true });
  const liquido = (barra) => {
    const gota = $('.liquido__gota', barra);
    const itens = $$(':scope > a, :scope > .nav__grupo > a', barra);
    if (!gota || !itens.length) return;
    const ehAbas = barra.classList.contains('abas');
    let atual = itens.find(a => a.hasAttribute('aria-current')) || null;
    const est = { x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0, to: 0, quadro: 0, ultimo: 0 };
    const medir = a => {
      const r = a.getBoundingClientRect(), b = barra.getBoundingClientRect();
      return { x: r.left - b.left - barra.clientLeft, w: r.width, y: r.top - b.top - barra.clientTop, h: r.height };
    };
    const pintar = () => {
      const v = Math.min(Math.abs(est.vx) / 2600, 0.22);
      barra.style.setProperty('--gota-x', est.x.toFixed(2) + 'px');
      barra.style.setProperty('--gota-w', Math.max(0, est.w).toFixed(2) + 'px');
      barra.style.setProperty('--gota-sx', (1 + v).toFixed(4));
      barra.style.setProperty('--gota-sy', (1 - v * 0.55).toFixed(4));
      barra.style.setProperty('--gota-o', String(est.to));
    };
    const passo = agora => {
      const dt = Math.min((agora - (est.ultimo || agora)) / 1000, 1 / 30);
      est.ultimo = agora;
      // mola subamortecida: chega, passa um tico e assenta, como água
      const k = 260, c = 24;
      est.vx += (k * (est.tx - est.x) - c * est.vx) * dt;
      est.vw += (k * (est.tw - est.w) - c * est.vw) * dt;
      est.x += est.vx * dt;
      est.w += est.vw * dt;
      pintar();
      const parado = Math.abs(est.tx - est.x) < 0.3 && Math.abs(est.vx) < 4 && Math.abs(est.tw - est.w) < 0.3;
      if (parado) { est.x = est.tx; est.w = est.tw; est.vx = est.vw = 0; pintar(); est.quadro = 0; est.ultimo = 0; return; }
      est.quadro = requestAnimationFrame(passo);
    };
    const ir = (a, salto) => {
      if (!a || !a.offsetWidth) { est.to = 0; pintar(); return; }
      const m = medir(a);
      barra.style.setProperty('--gota-y', m.y + 'px');
      barra.style.setProperty('--gota-h', m.h + 'px');
      est.tx = m.x; est.tw = m.w;
      if (salto || reduce || !est.to) {
        est.x = m.x; est.w = m.w; est.vx = est.vw = 0; est.to = 1; pintar(); return;
      }
      est.to = 1;
      if (!est.quadro) est.quadro = requestAnimationFrame(passo);
    };
    const definir = id => {
      const novo = itens.find(a => a.dataset.secao === id) || null;
      if (ehAbas && !novo) return; // seção sem aba: a gota fica onde está
      if (novo === atual) return;
      itens.forEach(a => a.toggleAttribute('aria-current', a === novo));
      atual = novo;
      if (ehAbas || !barra.matches(':hover')) ir(atual);
    };
    barra.classList.add('liquido--vivo');
    ir(atual, true);
    // a medida muda quando o topo se solta ou a tela gira
    new ResizeObserver(() => ir(atual, true)).observe(barra);

    if (!ehAbas) {
      // computador: a gota segue o mouse e volta para a seção atual
      itens.forEach(a => {
        a.addEventListener('pointerenter', () => ir(a));
        a.addEventListener('focus', () => ir(a));
      });
      const voltar = () => ir(atual);
      barra.addEventListener('pointerleave', voltar);
      barra.addEventListener('focusout', ev => { if (!barra.contains(ev.relatedTarget)) voltar(); });
    } else {
      // celular: a gota escorre até a aba e o ícone faz o seu gesto
      itens.forEach(a => a.addEventListener('click', ev => {
        const fx = a.dataset.fx;
        if (fx && !reduce) {
          a.classList.remove('fx-' + fx); void a.offsetWidth; a.classList.add('fx-' + fx);
          a.addEventListener('animationend', () => a.classList.remove('fx-' + fx), { once: true });
        }
        if (a.dataset.secao === 'topo') { ev.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
        definir(a.dataset.secao);
        travar();
      }));
    }
    barras.push(definir);
  };
  $$('.liquido').forEach(liquido);

  // A gota acompanha a seção que está na tela
  const secoes = $$('#topo, #plataformas, #versoes, #porque, #faq, #blog');
  const spy = new IntersectionObserver(entries => {
    if (travado) return;
    entries.forEach(e => { if (e.isIntersecting) barras.forEach(def => def(e.target.id)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach(s => spy.observe(s));

  // Iframe do portal: se o site bloquear incorporação, o link de fallback já está visível.
})();

/* ---------- Luz dos botões: segue o cursor ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let ultimo = null, quadro = 0;
  addEventListener('pointermove', (ev) => {
    ultimo = ev;
    if (quadro) return;
    quadro = requestAnimationFrame(() => {
      quadro = 0;
      const el = ultimo.target instanceof Element && ultimo.target.closest('.btn');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (ultimo.clientX - r.left).toFixed(1) + 'px');
      el.style.setProperty('--my', (ultimo.clientY - r.top).toFixed(1) + 'px');
    });
  }, { passive: true });
}

/* ---------- Menus suspensos do topo: Guias e Serviços ---------- */
const fecharMenu = (g) => { g.classList.remove('aberto'); g.querySelector('.nav__gatilho').setAttribute('aria-expanded', 'false'); };
document.querySelectorAll('.nav__grupo').forEach((g) => {
  const gat = g.querySelector('.nav__gatilho');
  const menu = g.querySelector('.nav__menu');
  let timer = 0;
  const abrir = () => {
    clearTimeout(timer);
    document.querySelectorAll('.nav__grupo.aberto').forEach(o => { if (o !== g) fecharMenu(o); });
    g.classList.add('aberto'); gat.setAttribute('aria-expanded', 'true');
  };
  g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abrir(); });
  g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') timer = setTimeout(() => fecharMenu(g), 160); });
  // toque ou teclado: o primeiro toque abre, o segundo segue o link
  gat.addEventListener('click', (e) => { if (!g.classList.contains('aberto')) { e.preventDefault(); abrir(); } });
  gat.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); abrir(); menu.querySelector('a').focus(); }
  });
  g.addEventListener('keydown', (e) => { if (e.key === 'Escape') { fecharMenu(g); gat.focus(); } });
  g.addEventListener('focusout', (e) => { if (!g.contains(e.relatedTarget)) fecharMenu(g); });
  menu.addEventListener('click', () => fecharMenu(g));
});
document.addEventListener('pointerdown', (e) => {
  document.querySelectorAll('.nav__grupo.aberto').forEach(g => { if (!g.contains(e.target)) fecharMenu(g); });
});
