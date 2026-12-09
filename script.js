/* ==========================================================================
   CHICKEN LAND · script.js  (vanilla, sin librerías externas)
   - Cada módulo va en safe(): si uno falla, el resto sigue y el contenido
     queda visible (los estados ocultos solo existen bajo html.js).
   - Un solo bucle de scroll con requestAnimationFrame para todas las escenas.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Constantes de contacto (único lugar con el número) ---------- */
  const WA_NUMERO = '523337716121';     // botón flotante, formulario y todos los CTA
  const WA_NUMERO_2 = '523319995064';   // solo sección contacto
  const WA_BASE = 'Hola Chicken Land, quiero información de mi rosticería llave en mano.';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const safe = fn => { try { fn(); } catch (e) { console.warn('[chicken-land]', e); } };
  if (reduce) root.classList.add('nopin');

  /* ---------- Bus de scroll/resize: un único rAF ---------- */
  const frames = [];
  let tick = false;
  const request = () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => { tick = false; frames.forEach(f => safe(f)); });
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);

  const setVar = (el, k, v) => {
    const s = String(v);
    el._v = el._v || {};
    if (el._v[k] === s) return;
    el._v[k] = s;
    el.style.setProperty(k, s);
  };

  /* ====================== WhatsApp ====================== */
  const waUrl = (msg, num = WA_NUMERO) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  function initWA() {
    const ok = !!WA_NUMERO;
    $$('[data-wa]').forEach(a => {
      if (!ok) { a.hidden = true; return; }
      a.href = waUrl(a.dataset.wa || WA_BASE);
      a.target = '_blank'; a.rel = 'noopener';
    });
    $$('[data-wa2]').forEach(a => {
      if (!WA_NUMERO_2) { a.hidden = true; return; }
      a.href = waUrl(a.dataset.wa2 || WA_BASE, WA_NUMERO_2);
      a.target = '_blank'; a.rel = 'noopener';
    });
    const flot = $('#waflot'), send = $('#fsend');
    if (!ok) { if (flot) flot.hidden = true; if (send) send.hidden = true; return; }
    if (flot) {
      const burb = $('#waburb');
      frames.push(() => flot.classList.toggle('show', scrollY > innerHeight * 0.7));
      setTimeout(() => burb && burb.classList.add('on'), 6000);
      setTimeout(() => burb && burb.classList.remove('on'), 12000);
    }
    const form = $('#form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(form);
        const nombre = (f.get('nombre') || '').toString().trim();
        const err = $('#ferr');
        if (!nombre) { err.hidden = false; form.elements.nombre.focus(); return; }
        err.hidden = true;
        const ciudad = (f.get('ciudad') || '').toString().trim();
        const extra = (f.get('mensaje') || '').toString().trim();
        let msg = `Hola Chicken Land, soy ${nombre}` + (ciudad ? `, de ${ciudad}` : '') + '.';
        msg += ` Local: ${f.get('local')}. Me interesa el proyecto ${f.get('proyecto')}.`;
        if (extra) msg += ` ${extra.replace(/[.!?]+$/, '')}.`;
        msg += ' Quiero informes.';
        window.open(waUrl(msg), '_blank', 'noopener');
      });
    }
  }

  /* ====================== Revelado a prueba de fallos ====================== */
  function initReveal() {
    const els = $$('[data-reveal]');
    const show = el => el.classList.add('in');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach(el => io.observe(el));
    const sweep = () => {
      const h = innerHeight, w = innerWidth;
      els.forEach(el => {
        if (el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < h * 0.97 && r.bottom > 0 && r.left < w && r.right > 0) show(el);
      });
    };
    frames.push(sweep);
    setTimeout(sweep, 2000);
    setTimeout(sweep, 4500);
    addEventListener('load', () => setTimeout(sweep, 400));
  }

  /* ====================== Cargador ====================== */
  function startHero() { root.classList.add('hero-go'); }
  function initLoader() {
    const c = $('#cargador');
    if (!c) { startHero(); return; }
    const ring = $('.anillo-prog', c), num = $('.cnt', c);
    ring.style.animation = 'none';
    const L = 390; let done = false; const t0 = performance.now();
    const finish = () => {
      if (done) return; done = true;
      c.classList.add('abre'); startHero();
      setTimeout(() => c.remove(), 650);
    };
    const step = now => {
      const t = clamp((now - t0) / 1500, 0, 1);
      const e = 1 - Math.pow(1 - t, 3);
      ring.style.strokeDashoffset = String(L * (1 - e));
      num.textContent = Math.round(e * 100) + ' %';
      if (t < 1) requestAnimationFrame(step); else setTimeout(finish, 150);
    };
    requestAnimationFrame(step);
    setTimeout(finish, 2400);
  }

  /* ====================== H1 por caracteres ====================== */
  function splitH1() {
    const h1 = $('#h1'); if (!h1) return;
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    $$('[data-split]', h1).forEach(line => {
      const words = line.textContent.trim().split(/\s+/);
      line.textContent = '';
      line.setAttribute('aria-hidden', 'true');
      words.forEach((w, wi) => {
        const ws = document.createElement('span'); ws.className = 'w';
        [...w].forEach(chr => {
          const s = document.createElement('span'); s.className = 'ch'; s.textContent = chr;
          s.style.setProperty('--i', i++); ws.appendChild(s);
        });
        line.appendChild(ws);
        if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
      });
    });
  }

  /* ====================== Brasas (canvas) ====================== */
  function embers(cv, count, opt = {}) {
    if (!cv || reduce) return null;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, parts = [], vis = true, running = false, last = 0;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const reset = (p, init) => {
      p.x = Math.random() * W; p.y = init ? Math.random() * H : H + 10;
      p.vy = 0.35 + Math.random() * 1.1; p.ph = Math.random() * 6.28; p.sz = 1 + Math.random() * 2.5;
      p.life = init ? Math.random() : 1; p.dec = 0.0012 + Math.random() * 0.003; p.vx = 0; p.g = 0; p.temp = false;
      return p;
    };
    const frame = t => {
      if (!(vis && !document.hidden)) { running = false; return; }
      const dt = Math.min((t - last) / 16.7 || 1, 3); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= p.dec * dt;
        p.vy += p.g * dt;
        p.y -= p.vy * dt * 1.2;
        p.x += (Math.sin(p.ph + t / 700) * 0.35 + p.vx) * dt;
        if (p.life <= 0 || p.y < -10) {
          if (p.temp) { parts.splice(i, 1); continue; }
          reset(p, false); continue;
        }
        const a = Math.max(p.life, 0);
        const hue = 5 + a * 47;
        ctx.fillStyle = `hsla(${hue},100%,${50 + a * 10}%,${a * 0.9})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, 6.283); ctx.fill();
        ctx.fillStyle = `hsla(${hue},100%,55%,${a * 0.14})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * 3.4, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    };
    const start = () => { if (!running && vis && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
    size();
    const n = innerWidth < 700 ? Math.round(count * 0.5) : count;
    for (let i = 0; i < n; i++) parts.push(reset({}, true));
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) start(); }).observe(cv);
    document.addEventListener('visibilitychange', start);
    addEventListener('resize', () => { size(); });
    start();
    return {
      burst(k = 46) {
        for (let i = 0; i < k; i++) {
          const p = reset({}, false);
          p.x = W * (0.2 + Math.random() * 0.6); p.y = H * (0.25 + Math.random() * 0.25);
          const ang = Math.random() * 6.283, sp = 1 + Math.random() * 4;
          p.vx = Math.cos(ang) * sp * 0.5; p.vy = -Math.sin(ang) * sp; p.g = 0.04; p.dec = 0.01 + Math.random() * 0.01; p.sz = 1.5 + Math.random() * 2.5; p.temp = true;
          parts.push(p);
        }
        start();
      }
    };
  }

  /* ====================== Escenario del hero (tilt 3D) ====================== */
  function initHeroStage() {
    const hero = $('#inicio'), st = $('.escenario'), tilt = $('.tilt');
    if (!hero || !tilt || reduce) return;
    let rx = 0, ry = 0, tx = 0, ty = 0, vis = true, manual = 0, running = false;
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = st.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1);
      const ny = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1);
      ty = nx * 12; tx = -ny * 12; manual = performance.now();
    });
    const loop = t => {
      if (!vis || document.hidden) { running = false; return; }
      if (t - manual > 2500) { ty = Math.sin(t / 1800) * 8; tx = Math.cos(t / 2300) * 5; }
      rx += (tx - rx) * 0.08; ry += (ty - ry) * 0.08;
      tilt.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      requestAnimationFrame(loop);
    };
    const go = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) go(); }).observe(hero);
    document.addEventListener('visibilitychange', go);
    go();
  }

  /* ====================== Header, progreso, menú, nav activa ====================== */
  function initChrome() {
    const hdr = $('#hdr'), bar = $('.progreso i'), hero = $('#inicio');
    const stage = $('.escenario'), texto = $('.hero-texto');
    frames.push(() => {
      const y = scrollY;
      hdr.classList.toggle('solid', y > 40);
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
      if (hero && y < innerHeight * 1.3) {
        if (!reduce && stage) stage.style.transform = `translate3d(0,${(y * 0.18).toFixed(1)}px,0)`;
        const rb = hero.getBoundingClientRect().bottom;
        if (texto) texto.style.opacity = String(clamp(rb / (innerHeight * 0.55), 0, 1));
      }
    });

    const burger = $('#burger'), menu = $('#menu');
    const setMenu = open => {
      if (open) {
        const r = burger.getBoundingClientRect();
        menu.style.setProperty('--cx', (r.left + r.width / 2) + 'px');
        menu.style.setProperty('--cy', (r.top + r.height / 2) + 'px');
      }
      document.body.classList.toggle('menu-abierto', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', String(!open));
    };
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-abierto')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(min-width:1024px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

    const links = $$('.nav a');
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('act'));
        const l = map.get(e.target.id); if (l) l.classList.add('act');
      }
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  /* ====================== Botones magnéticos, tilt de tarjetas ====================== */
  function initPointerFX() {
    if (!finePointer || reduce) return;
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
        b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
    $$('.b-in, .proj-in').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ====================== Cintas y ticker (clonado + inercia) ====================== */
  function initMarquees() {
    const tracks = $$('[data-clon]');
    const build = () => {
      tracks.forEach(tr => {
        if (tr.classList.contains('clonado')) return;
        const orig = Array.from(tr.children);
        const gap = parseFloat(getComputedStyle(tr).columnGap) || 0;
        const setW = tr.scrollWidth + gap;
        if (!setW) return;
        const reps = Math.max(1, Math.ceil(innerWidth * 1.1 / setW));
        const frag = () => {
          const f = document.createDocumentFragment();
          for (let r = 0; r < reps; r++) orig.forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); if (c.tagName === 'IMG') c.alt = ''; f.appendChild(c); });
          return f;
        };
        orig.forEach(n => n.setAttribute('aria-hidden', 'true'));
        tr.style.paddingRight = gap + 'px';
        for (let r = 1; r < reps; r++) orig.forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); });
        tr.appendChild(frag());
        if (reps > 0) { /* segunda mitad idéntica a la primera */ }
        tr.classList.add('clonado');
      });
    };
    let built = false;
    const once = () => { if (built) return; built = true; build(); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(once); setTimeout(once, 1500); } else once();

    /* inercia: el ticker se acelera al hacer scroll */
    if (reduce) return;
    let lastY = scrollY, boost = 0, loop = false;
    const bandas = () => $$('.banda-track.clonado').flatMap(t => t.getAnimations ? t.getAnimations() : []);
    const run = () => {
      boost *= 0.94;
      const rate = 1 + boost;
      bandas().forEach(a => { a.playbackRate = rate; });
      if (boost > 0.02) requestAnimationFrame(run); else { loop = false; bandas().forEach(a => { a.playbackRate = 1; }); }
    };
    frames.push(() => {
      const d = Math.abs(scrollY - lastY); lastY = scrollY;
      if (d > 2) { boost = Math.min(2, boost + d / 60); if (!loop) { loop = true; requestAnimationFrame(run); } }
    });
  }

  /* ====================== Escenas fijadas (pin) ====================== */
  function initPins() {
    const pin = n => $(`.pin[data-pin="${n}"]`);
    const p3 = pin(3), p5 = pin(5), p7 = pin(7), p8 = pin(8);
    const prog = el => {
      const r = el.getBoundingClientRect(), d = r.height - innerHeight;
      if (d <= 8) return 1;
      return clamp(-r.top / d, 0, 1);
    };
    const track = $('#track5'), carril = track && track.parentElement, et = $('#et');
    const etapas = track ? $$('.etapa', track) : [];
    const st7 = $('#st7');
    const lis = $$('.lista8 li'), cards = $$('.cc');
    let idx8 = -1, idx5 = -1;

    frames.push(() => {
      /* S3 */
      if (p3) { const p = prog(p3); setVar(p3, '--e', smooth(clamp(p / 0.7, 0, 1)).toFixed(3)); setVar(p3, '--s', smooth(clamp((p - 0.7) / 0.3, 0, 1)).toFixed(3)); }

      /* S5 */
      if (p5 && track) {
        const pinned = !reduce && innerWidth >= 900 && p5.offsetHeight > innerHeight * 2;
        if (pinned) {
          const p = prog(p5), max = Math.max(0, track.scrollWidth - carril.clientWidth);
          track.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
          setVar(p5, '--p5', p.toFixed(3));
          const i = Math.min(4, Math.floor(p * 5));
          if (i !== idx5) {
            idx5 = i; if (et) et.textContent = String(i + 1).padStart(2, '0');
            etapas.forEach((e, k) => e.classList.toggle('act', k <= i));
          }
        } else {
          if (track.style.transform) track.style.transform = '';
          const tr = track.getBoundingClientRect();
          setVar(track, '--lp', clamp((innerHeight * 0.65 - tr.top) / tr.height, 0, 1).toFixed(3));
        }
      }

      /* S7 */
      if (p7 && st7) {
        const p = prog(p7);
        setVar(st7, '--k', smooth(clamp(p / 0.65, 0, 1)).toFixed(3));
        st7.classList.toggle('vis', p > 0.7);
      }

      /* S8 */
      if (p8 && !reduce && p8.offsetHeight > innerHeight * 2) {
        const i = Math.min(3, Math.floor(prog(p8) * 4));
        if (i !== idx8) {
          idx8 = i;
          lis.forEach((l, k) => l.classList.toggle('on', k === i));
          cards.forEach((c, k) => c.classList.toggle('on', k === i));
        }
      }
    });
  }

  /* ====================== S9 tarjetas apiladas ====================== */
  function initStack() {
    const cards = $$('.perfil'); if (!cards.length || reduce) return;
    frames.push(() => {
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        let pr = 0;
        if (next) {
          const stickyTop = 84 + (i + 1) * 18;
          const dist = next.getBoundingClientRect().top - stickyTop;
          pr = clamp(1 - dist / (innerHeight * 0.55), 0, 1);
        }
        setVar(c, '--sc', (1 - 0.06 * pr).toFixed(3));
        setVar(c, '--br', (1 - 0.3 * pr).toFixed(3));
      });
    });
  }

  /* ====================== S12 abanico + S11 parallax ====================== */
  function initParallax() {
    const ab = $('#abanico');
    const cols = $$('.col');
    const sec = $('#real');
    frames.push(() => {
      if (ab) {
        const top = ab.getBoundingClientRect().top;
        setVar(ab, '--f', smooth(clamp((innerHeight * 0.95 - top) / (innerHeight * 0.55), 0, 1)).toFixed(3));
      }
      if (sec && !reduce) {
        const r = sec.getBoundingClientRect();
        if (r.bottom > -200 && r.top < innerHeight + 200) {
          const t = clamp(((r.top + r.height / 2) - innerHeight / 2) / innerHeight, -1.2, 1.2);
          cols.forEach(c => {
            const sp = parseFloat(c.dataset.speed) * (innerWidth < 700 ? 0.5 : 1);
            c.style.transform = `translate3d(0,${(t * sp * 0.5).toFixed(1)}px,0)`;
          });
        }
      }
    });
  }

  /* ====================== S6 prisma 3D ====================== */
  function initPrisma() {
    const pr = $('#prisma'), esc = $('#escena6'); if (!pr || reduce) return;
    pr.classList.add('js-rot');
    const labels = [
      'BÁSICO · COLONIA POPULAR · OPCIÓN 1', 'BÁSICO · COLONIA POPULAR · OPCIÓN 2',
      'AVENIDA IMPORTANTE · OPCIÓN 1', 'AVENIDA IMPORTANTE · OPCIÓN 2',
      'PLAZA COMERCIAL · OPCIÓN 1', 'PLAZA COMERCIAL · OPCIÓN 2'];
    const sub = $('#s6sub'), chips = $$('.cs');
    let ry = 0, hover = false, drag = false, target = null, pauseUntil = 0, vis = true, running = false, last = 0, sx = 0, sry = 0, curIdx = -1, lastY = scrollY;
    const front = () => ((Math.round(-ry / 60) % 6) + 6) % 6;
    const ui = () => {
      const i = front();
      if (i === curIdx) return; curIdx = i;
      sub.textContent = labels[i];
      chips.forEach(c => c.classList.toggle('on', Number(c.dataset.g) === Math.floor(i / 2)));
    };
    const goTo = i => {
      const base = -i * 60, k = Math.round((ry - base) / 360);
      target = base + k * 360; pauseUntil = performance.now() + 5000;
    };
    const loop = t => {
      if (!vis || document.hidden) { running = false; return; }
      const dt = Math.min((t - last) / 1000 || 0.016, 0.05); last = t;
      if (!drag) {
        if (target !== null) {
          ry += (target - ry) * Math.min(1, dt * 6);
          if (Math.abs(target - ry) < 0.15) { ry = target; target = null; }
        } else if (!hover && t > pauseUntil) ry -= 9 * dt;
      }
      pr.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      ui();
      requestAnimationFrame(loop);
    };
    const go = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) go(); }).observe(esc);
    document.addEventListener('visibilitychange', go);
    frames.push(() => { const d = scrollY - lastY; lastY = scrollY; if (vis && !drag) ry -= d * 0.12; });
    esc.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    esc.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hover = false; });
    esc.addEventListener('pointerdown', e => { drag = true; sx = e.clientX; sry = ry; target = null; esc.classList.add('arr'); try { esc.setPointerCapture(e.pointerId); } catch (_) {} });
    esc.addEventListener('pointermove', e => { if (drag) ry = sry + (e.clientX - sx) * 0.4; });
    const end = () => { if (drag) { drag = false; esc.classList.remove('arr'); pauseUntil = performance.now() + 3000; } };
    esc.addEventListener('pointerup', end); esc.addEventListener('pointercancel', end);
    $('#prev').addEventListener('click', () => goTo(front() - 1));
    $('#next').addEventListener('click', () => goTo(front() + 1));
    chips.forEach(c => c.addEventListener('click', () => goTo(Number(c.dataset.g) * 2)));
    go();
  }

  /* ====================== Medidor de rentabilidad ====================== */
  function initGauge() {
    const m = $('#medidor'); if (!m) return;
    let done = false;
    const run = () => {
      if (done) return; done = true;
      m.classList.add('go');
      if (reduce) return;
      const c1 = $('#c1'), c2 = $('#c2'), t0 = performance.now();
      const step = now => {
        const t = clamp((now - t0) / 1800, 0, 1), e = 1 - Math.pow(1 - t, 3);
        c1.textContent = String(Math.round(6 * e)); c2.textContent = String(Math.round(8 * e));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    new IntersectionObserver(es => { if (es[0].isIntersecting) run(); }, { threshold: 0.4 }).observe(m);
    frames.push(() => { const r = m.getBoundingClientRect(); if (r.top < innerHeight * 0.7 && r.bottom > 0) run(); });
  }

  /* ====================== Videos (carga y pausa por visibilidad) ====================== */
  function initVideos() {
    const vids = $$('video[data-src]'); if (!vids.length) return;
    vids.forEach(v => v.addEventListener('loadeddata', () => v.parentElement.classList.add('listo')));
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= 0.4) {
        if (!v.getAttribute('src')) { v.src = v.dataset.src; }
        if (!reduce) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      } else if (!v.paused) v.pause();
    }), { threshold: [0, 0.4, 0.7] });
    vids.forEach(v => io.observe(v));
  }

  /* ====================== Lightbox ====================== */
  function initLightbox() {
    const dlg = $('#lightbox'), img = $('#lbimg'); if (!dlg || !dlg.showModal) return;
    $$('.foto-btn').forEach(b => b.addEventListener('click', () => {
      const src = b.dataset.full, im = $('img', b);
      img.src = src; img.alt = im ? im.alt : 'Foto ampliada';
      dlg.showModal();
    }));
    $('#lbx').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  /* ====================== Chispas del cierre ====================== */
  function initContactEmbers() {
    const cv = $('#chispas'); if (!cv) return;
    const em = embers(cv, 40);
    if (!em) return;
    const t = $('.gigante13');
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { em.burst(60); o.disconnect(); } }, { threshold: 0.5 }).observe(t);
  }

  /* ====================== Arranque ====================== */
  safe(initReveal);
  safe(initWA);
  safe(splitH1);
  safe(initLoader);
  safe(initChrome);
  safe(() => embers($('#brasas'), 70));
  safe(initHeroStage);
  safe(initPointerFX);
  safe(initMarquees);
  safe(initPins);
  safe(initStack);
  safe(initParallax);
  safe(initPrisma);
  safe(initGauge);
  safe(initVideos);
  safe(initLightbox);
  safe(initContactEmbers);
  request();
  window.__cl = 1;
})();
