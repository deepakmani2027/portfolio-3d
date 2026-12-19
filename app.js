/* Deepak Mani portfolio — UI behaviour: loader, nav, reveals, tilt, web shots */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* loader */
  const loader = document.getElementById('loader');
  const hideLoader = () => loader && loader.classList.add('done');
  const t0 = Date.now();
  const ready = () => setTimeout(hideLoader, Math.max(0, 700 - (Date.now() - t0)));
  document.addEventListener('scene:ready', ready, { once: true });
  setTimeout(ready, 2600);

  /* year */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* scroll scrim: the city recedes as the page scrolls */
  const scrim = document.getElementById('scrim');
  if (scrim) {
    const setScrim = () => {
      const p = Math.min(1, Math.max(0, (scrollY - innerHeight * 0.15) / (innerHeight * 0.75)));
      scrim.style.opacity = String(p);
    };
    addEventListener('scroll', setScrim, { passive: true });
    setScrim();
  }

  /* mobile nav */
  const nav = document.getElementById('nav');
  const menu = document.getElementById('menu');
  if (menu && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('locked', open);
    };
    menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  /* reveal on scroll */
  const revealTargets = [
    ...document.querySelectorAll('.section .panel, .stat-panel, .card, .gear-bars, .gear-tags, .contact-panel, .sec-head')
  ];
  revealTargets.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealTargets.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('in'));
  }

  /* card tilt (pointer devices only) */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* web-shot effect */
  const fx = document.getElementById('fx');
  const ctx = fx ? fx.getContext('2d') : null;
  let dpr = 1;
  const sizeFx = () => {
    if (!fx) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    fx.width = innerWidth * dpr;
    fx.height = innerHeight * dpr;
    fx.style.width = innerWidth + 'px';
    fx.style.height = innerHeight + 'px';
  };
  sizeFx();
  addEventListener('resize', sizeFx);

  const shots = [];
  function splat(x, y) {
    if (!ctx || reduce) return;
    shots.push({ x, y, t: 0, seed: Math.random() * 100 });
    if (shots.length > 6) shots.shift();
  }
  function drawSplat(s) {
    const p = Math.min(1, s.t / 380);
    const grow = 0.5 + p * 0.5;
    const alpha = p < 1 ? 1 : Math.max(0, 1 - (s.t - 380) / 620);
    if (alpha <= 0) return false;
    const R = 62 * grow;
    ctx.save();
    ctx.translate(s.x * dpr, s.y * dpr);
    ctx.scale(dpr, dpr);
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = '#f8fbff';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    const spokes = 11;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 + s.seed;
      const len = R * (0.82 + ((i * 37 + s.seed * 13) % 10) / 40);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    for (let r = R * 0.22; r < R; r += R * 0.22) {
      ctx.beginPath();
      for (let i = 0; i <= spokes; i++) {
        const a = (i / spokes) * Math.PI * 2 + s.seed;
        const rr = r * (0.94 + Math.sin(i * 2.1 + s.seed) * 0.06);
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  let rafId = null;
  function loopFx() {
    if (!ctx) return;
    ctx.clearRect(0, 0, fx.width, fx.height);
    let alive = false;
    const now = performance.now();
    for (const s of shots) {
      if (s.last === undefined) s.last = now;
      s.t += now - s.last;
      s.last = now;
      if (drawSplat(s)) alive = true;
    }
    if (!alive && shots.length) shots.length = 0;
    if (alive) rafId = requestAnimationFrame(loopFx);
    else rafId = null;
  }
  function fire(x, y) {
    splat(x, y);
    if (!rafId) rafId = requestAnimationFrame(loopFx);
  }

  addEventListener('pointerdown', e => {
    if (e.target.closest('a, button, input, textarea, .card')) return;
    fire(e.clientX, e.clientY);
  }, { passive: true });

  const thwip = document.getElementById('thwip');
  const thwip2 = document.getElementById('thwip2');
  const shoot = (e) => {
    e.preventDefault();
    const r = (e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 });
    const x = r.left + r.width / 2 + (Math.random() - 0.5) * 180;
    const y = r.top + (Math.random() - 0.5) * 120;
    fire(Math.max(40, Math.min(innerWidth - 40, x)), Math.max(60, y));
    for (let i = 1; i < 3; i++) setTimeout(() => fire(
      Math.random() * innerWidth,
      Math.random() * innerHeight * 0.8 + 40
    ), i * 110);
  };
  [thwip, thwip2].forEach(b => b && b.addEventListener('click', shoot));
})();
