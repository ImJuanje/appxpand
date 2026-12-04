// ACCESO COMERCIALES · cambia SOLO esta línea por la URL de tu dashboard
const DASHBOARD_URL = 'https://appxpanddash.netlify.app';
document.querySelectorAll('[data-dashboard]').forEach(a => { a.href = DASHBOARD_URL; a.rel = 'noopener'; });

// Mobile menu toggle
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

navToggle.addEventListener('click', () => {
  mobileMenu.classList.toggle('active');
  navToggle.setAttribute('aria-expanded', mobileMenu.classList.contains('active'));
  const icon = navToggle.querySelector('svg');
  if (mobileMenu.classList.contains('active')) {
    icon.innerHTML = '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';
  } else {
    icon.innerHTML = '<line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>';
  }
});

// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('active');
    const icon = navToggle.querySelector('svg');
    icon.innerHTML = '<line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>';
  });
});

// Scroll animations
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

// Form submission (Netlify Forms)
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  const original = btn.innerHTML;
  btn.innerHTML = 'Enviando...';
  btn.disabled = true;
  status.textContent = '';
  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    });
    if (!res.ok) throw new Error(res.status);
    status.textContent = 'Mensaje enviado. Te respondo en menos de 24 horas.';
    form.reset();
  } catch (err) {
    status.textContent = 'No se ha podido enviar. Escríbeme a appxpandcontact@gmail.com y lo vemos.';
  }
  btn.innerHTML = original;
  btn.disabled = false;
});

// Fondo animado del banner
AXBackground(document.getElementById('heroCanvas'), { colors: ['#4a8eff', '#8b5cf6'] });


/* Demos: escala de la vista previa y filtros */
(function () {
  const screens = document.querySelectorAll('.demo-screen');
  function fit() { screens.forEach(s => s.style.setProperty('--s', s.clientWidth / 1280)); }
  fit(); window.addEventListener('resize', fit);

  const cards = document.querySelectorAll('.demo-card');
  const btns = document.querySelectorAll('.demo-filter');
  function filter(f) {
    btns.forEach(b => b.classList.toggle('active', b.dataset.filter === f));
    cards.forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.pack !== f));
    setTimeout(fit, 0);
    document.dispatchEvent(new Event('demos:changed'));
  }
  btns.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
  document.querySelectorAll('.plan-demo-link').forEach(a => a.addEventListener('click', () => filter(a.dataset.filter)));
})();

// Desplegable "Ejemplos" del header
(() => {
  const dd = document.querySelector('.nav-dd');
  if (!dd) return;
  const btn = dd.querySelector('.nav-dd-btn');
  const set = o => { dd.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(!dd.classList.contains('open')); });
  document.addEventListener('click', () => set(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  dd.querySelectorAll('.nav-dd-menu a').forEach(a => a.addEventListener('click', () => set(false)));
})();

/* Demos: carrusel horizontal (flechas, arrastre, barra de progreso) */
(function () {
  const ARW = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m%s"/></svg>';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const carousels = [];

  document.querySelectorAll('.demo-grid').forEach(grid => {
    const wrap = document.createElement('div');
    wrap.className = 'demo-carousel';
    grid.parentNode.insertBefore(wrap, grid);
    wrap.appendChild(grid);
    grid.setAttribute('role', 'region');
    grid.setAttribute('aria-label', 'Demos, desliza para ver más');

    const mk = (cls, label, path) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'demo-nav ' + cls; b.setAttribute('aria-label', label);
      b.innerHTML = ARW.replace('%s', path);
      return b;
    };
    const prev = mk('prev', 'Anterior', '15 18-6-6 6-6');
    const next = mk('next', 'Siguiente', '9 18 6-6-6-6');
    const prog = document.createElement('div');
    prog.className = 'demo-progress'; prog.setAttribute('aria-hidden', 'true');
    const thumb = document.createElement('span'); prog.appendChild(thumb);
    wrap.append(prev, next, prog);

    const step = () => {
      const c = [...grid.querySelectorAll('.demo-card:not(.hide)')][0];
      return c ? c.getBoundingClientRect().width + 24 : grid.clientWidth * 0.8;
    };
    const update = () => {
      const max = grid.scrollWidth - grid.clientWidth;
      const can = max > 4;
      prev.classList.toggle('is-hidden', !can || grid.scrollLeft <= 4);
      next.classList.toggle('is-hidden', !can || grid.scrollLeft >= max - 4);
      prog.classList.toggle('is-hidden', !can);
      if (can) {
        const w = grid.clientWidth / grid.scrollWidth;
        thumb.style.width = (w * 100) + '%';
        thumb.style.transform = 'translateX(' + ((grid.scrollLeft / max) * (1 / w - 1) * 100) + '%)';
      }
    };
    prev.addEventListener('click', () => grid.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => grid.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    grid.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });

    // arrastrar con el ratón
    let down = false, moved = false, startX = 0, startL = 0;
    grid.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startL = grid.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; grid.classList.add('dragging'); }
      if (moved) grid.scrollLeft = startL - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        grid.classList.remove('dragging');
        const w = step(), i = Math.round(grid.scrollLeft / w);
        grid.scrollTo({ left: i * w, behavior: reduce ? 'auto' : 'smooth' });
      }
    });
    grid.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    grid.addEventListener('dragstart', e => e.preventDefault());

    carousels.push({ grid, update });
  });

  const refresh = () => carousels.forEach(c => c.update());
  document.addEventListener('demos:changed', () => {
    carousels.forEach(c => {
      const g = c.grid;
      g.classList.add('resetting');          // sin anclaje mientras se recoloca
      g.scrollLeft = 0;
      setTimeout(() => { g.scrollLeft = 0; g.classList.remove('resetting'); c.update(); }, 80);
      setTimeout(() => { c.update(); }, 200);
    });
  });
  window.addEventListener('resize', refresh);
  window.addEventListener('load', refresh);
  refresh();
  window.dispatchEvent(new Event('resize')); // reajusta la escala de las vistas previas
})();
