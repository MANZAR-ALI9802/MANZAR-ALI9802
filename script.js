/* Interactive background for the portfolio site.
   Plain Canvas 2D, no libraries. Five modes with smooth cross-fades. */
(() => {
  'use strict';

  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const COL = { cy: '0,217,255', teal: '0,245,212', vi: '139,92,246' };
  const rgba = (c, a) => `rgba(${c},${a})`;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  let W = 0, H = 0, DPR = 1;
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  /* ---------- Mode 1: digital circuit network ---------- */
  const circuit = {
    name: 'Circuit', paths: [], pulses: [], cell: 70,
    init() {
      const c = this.cell;
      this.paths = []; this.pulses = [];
      const cols = Math.ceil(W / c) + 2, rows = Math.ceil(H / c) + 2;
      const n = Math.min(40, Math.round((W * H) / 38000));
      for (let i = 0; i < n; i++) {
        let gx = Math.floor(rand(0, cols)), gy = Math.floor(rand(0, rows));
        const pts = [[gx, gy]];
        let dir = Math.random() < 0.5 ? 0 : 1;
        const steps = Math.floor(rand(4, 9));
        for (let s = 0; s < steps; s++) {
          const len = Math.floor(rand(1, 4)) * (Math.random() < 0.5 ? -1 : 1);
          if (dir === 0) gx += len; else gy += len;
          pts.push([gx, gy]);
          dir = 1 - dir;
        }
        const p = { pts: pts.map(([x, y]) => [x * c, y * c]), segs: [], len: 0 };
        for (let k = 1; k < p.pts.length; k++) {
          const l = Math.abs(p.pts[k][0] - p.pts[k - 1][0]) + Math.abs(p.pts[k][1] - p.pts[k - 1][1]);
          p.segs.push(l); p.len += l;
        }
        this.paths.push(p);
        const np = 1 + Math.floor(Math.random() * 2);
        for (let q = 0; q < np; q++) {
          this.pulses.push({ p, d: rand(0, p.len), v: rand(50, 120), col: Math.random() < 0.7 ? COL.cy : COL.teal });
        }
      }
    },
    at(p, d) {
      let k = 0;
      while (k < p.segs.length && d > p.segs[k]) { d -= p.segs[k]; k++; }
      if (k >= p.segs.length || p.segs[k] === 0) return null;
      const [x1, y1] = p.pts[k], [x2, y2] = p.pts[k + 1], t = d / p.segs[k];
      return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    },
    draw(dt, t, a) {
      const ox = (mouse.x - 0.5) * -18, oy = (mouse.y - 0.5) * -18;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.lineWidth = 1;
      for (const p of this.paths) {
        ctx.globalAlpha = a;
        ctx.strokeStyle = rgba(COL.cy, 0.14);
        ctx.beginPath();
        p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        ctx.fillStyle = rgba(COL.cy, 0.3);
        for (const [x, y] of p.pts) {
          const near = clamp(1 - Math.hypot(x + ox - mouse.x * W, y + oy - mouse.y * H) / 180, 0, 1);
          ctx.globalAlpha = a * (0.35 + near * 0.65);
          ctx.beginPath(); ctx.arc(x, y, 2 + near * 2.5, 0, TAU); ctx.fill();
        }
      }
      ctx.globalAlpha = a;
      for (const u of this.pulses) {
        u.d += u.v * dt;
        if (u.d > u.p.len) u.d = 0;
        const pos = this.at(u.p, u.d);
        if (!pos) continue;
        ctx.fillStyle = rgba(u.col, 0.16); ctx.beginPath(); ctx.arc(pos[0], pos[1], 8, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba(u.col, 0.9); ctx.beginPath(); ctx.arc(pos[0], pos[1], 2.4, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  };

  /* ---------- Mode 2: cybersecurity particle field ---------- */
  const cyber = {
    name: 'Cyber', ps: [], rings: [], timer: 0,
    init() {
      const n = Math.min(110, Math.round((W * H) / 16000));
      this.ps = Array.from({ length: n }, () => ({
        x: rand(0, W), y: rand(0, H), vx: rand(-12, 12), vy: rand(-12, 12),
        r: rand(1, 2.3), z: rand(0.3, 1),
        c: Math.random() < 0.78 ? COL.cy : (Math.random() < 0.5 ? COL.teal : COL.vi)
      }));
      this.rings = []; this.timer = 0;
    },
    draw(dt, t, a) {
      const mx = mouse.x * W, my = mouse.y * H, R = 140, L = 130;
      const px = (mouse.x - 0.5) * 30, py = (mouse.y - 0.5) * 30;
      const ps = this.ps;
      for (const p of ps) {
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
        if (d < R && d > 0.1) { const f = (1 - d / R) * 60 * dt; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
        p.vx *= 1 - 0.4 * dt; p.vy *= 1 - 0.4 * dt;
        if (Math.hypot(p.vx, p.vy) < 6) { p.vx += rand(-3, 3) * dt; p.vy += rand(-3, 3) * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < ps.length; i++) {
        const A = ps[i], ax = A.x + px * A.z, ay = A.y + py * A.z;
        for (let j = i + 1; j < ps.length; j++) {
          const B = ps[j], bx = B.x + px * B.z, by = B.y + py * B.z;
          const d2 = (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
          if (d2 < L * L) {
            ctx.globalAlpha = a * (1 - Math.sqrt(d2) / L) * 0.24;
            ctx.strokeStyle = rgba(COL.cy, 1);
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
      }
      for (const p of ps) {
        const x = p.x + px * p.z, y = p.y + py * p.z;
        ctx.globalAlpha = a * 0.16; ctx.fillStyle = rgba(p.c, 1); ctx.beginPath(); ctx.arc(x, y, p.r * 3.2, 0, TAU); ctx.fill();
        ctx.globalAlpha = a * (0.55 + p.z * 0.4); ctx.beginPath(); ctx.arc(x, y, p.r, 0, TAU); ctx.fill();
      }
      this.timer += dt;
      if (this.timer > 4.5) { this.timer = 0; this.rings.push({ x: rand(0, W), y: rand(0, H), r: 0 }); }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const g = this.rings[i]; g.r += 70 * dt;
        const k = 1 - g.r / 190;
        if (k <= 0) { this.rings.splice(i, 1); continue; }
        ctx.globalAlpha = a * k * 0.35; ctx.strokeStyle = rgba(COL.teal, 1);
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  };

  /* ---------- Mode 3: neural network connections ---------- */
  const neural = {
    name: 'Neural', nodes: [], layers: [], acts: [], spawn: 0,
    init() {
      const counts = W < 700 ? [3, 5, 5, 3] : [4, 6, 7, 6, 4];
      this.nodes = []; this.layers = []; this.acts = []; this.spawn = 0;
      counts.forEach((n, li) => {
        const layer = [];
        for (let k = 0; k < n; k++) {
          const nd = {
            li, bx: W * (0.08 + 0.84 * li / (counts.length - 1)),
            by: H * (0.14 + 0.72 * (n === 1 ? 0.5 : k / (n - 1))),
            ph: rand(0, TAU), glow: 0, x: 0, y: 0
          };
          layer.push(nd); this.nodes.push(nd);
        }
        this.layers.push(layer);
      });
    },
    fire(from) {
      const next = this.layers[from.li + 1];
      if (!next) return;
      this.acts.push({ a: from, b: next[Math.floor(Math.random() * next.length)], p: 0, sp: rand(0.55, 0.9) });
    },
    draw(dt, t, a) {
      const ox = (mouse.x - 0.5) * 26, oy = (mouse.y - 0.5) * 26;
      for (const n of this.nodes) {
        const d = 0.4 + n.li * 0.35;
        n.x = n.bx + ox * d + Math.sin(t * 0.0006 + n.ph) * 6;
        n.y = n.by + oy * d + Math.cos(t * 0.0005 + n.ph) * 6;
        n.glow = Math.max(0, n.glow - dt * 1.1);
      }
      this.spawn += dt;
      if (this.spawn > 0.9) { this.spawn = 0; const l0 = this.layers[0]; this.fire(l0[Math.floor(Math.random() * l0.length)]); }
      ctx.save();
      ctx.lineWidth = 1;
      ctx.globalAlpha = a * 0.09; ctx.strokeStyle = rgba(COL.cy, 1);
      for (let li = 0; li < this.layers.length - 1; li++) {
        for (const A of this.layers[li]) for (const B of this.layers[li + 1]) {
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
        }
      }
      for (let i = this.acts.length - 1; i >= 0; i--) {
        const s = this.acts[i]; s.p += s.sp * dt;
        if (s.p >= 1) { s.b.glow = 1; this.fire(s.b); this.acts.splice(i, 1); continue; }
        const x = s.a.x + (s.b.x - s.a.x) * s.p, y = s.a.y + (s.b.y - s.a.y) * s.p;
        ctx.globalAlpha = a * 0.35; ctx.strokeStyle = rgba(COL.teal, 1);
        ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(x, y); ctx.stroke();
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = rgba(COL.teal, 1);
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill();
      }
      for (const n of this.nodes) {
        ctx.globalAlpha = a * (0.12 + n.glow * 0.4); ctx.fillStyle = rgba(n.li % 2 ? COL.vi : COL.cy, 1);
        ctx.beginPath(); ctx.arc(n.x, n.y, 12 + n.glow * 8, 0, TAU); ctx.fill();
        ctx.globalAlpha = a * (0.6 + n.glow * 0.4); ctx.fillStyle = rgba(COL.cy, 1);
        ctx.beginPath(); ctx.arc(n.x, n.y, 3.4, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  };

  /* ---------- Mode 4: holographic grid ---------- */
  const grid = {
    name: 'Grid', tris: [],
    init() {
      this.tris = Array.from({ length: 6 }, () => ({ x: rand(0.1, 0.9), y: rand(0.08, 0.45), s: rand(22, 48), r: rand(0, TAU), v: rand(-0.3, 0.3), z: rand(0.4, 1) }));
    },
    draw(dt, t, a) {
      const hy = H * 0.58 + (mouse.y - 0.5) * 28, vx = W / 2 + (mouse.x - 0.5) * 140;
      ctx.save();
      const g = ctx.createLinearGradient(0, hy - 90, 0, hy + 40);
      g.addColorStop(0, 'rgba(0,217,255,0)'); g.addColorStop(0.7, 'rgba(0,217,255,0.10)'); g.addColorStop(1, 'rgba(139,92,246,0.06)');
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, hy - 90, W, 130);
      ctx.lineWidth = 1; ctx.strokeStyle = rgba(COL.cy, 1);
      ctx.globalAlpha = a * 0.13;
      for (let i = -26; i <= 26; i++) {
        ctx.beginPath(); ctx.moveTo(vx + i * 10, hy); ctx.lineTo(vx + i * (W / 9), H); ctx.stroke();
      }
      const phase = (t * 0.00012) % 1, N = 16;
      for (let k = 0; k < N; k++) {
        const z = (k / N + phase) % 1, y = hy + (H - hy) * Math.pow(z, 2.4);
        ctx.globalAlpha = a * (0.04 + 0.2 * z);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.globalAlpha = a * 0.3; ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(W, hy); ctx.stroke();
      ctx.strokeStyle = rgba(COL.vi, 1);
      for (const tr of this.tris) {
        tr.r += tr.v * dt;
        const x = tr.x * W + (mouse.x - 0.5) * 40 * tr.z, y = tr.y * H + (mouse.y - 0.5) * 40 * tr.z;
        ctx.globalAlpha = a * 0.3 * tr.z;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const ang = tr.r + k * (TAU / 3);
          const px = x + Math.cos(ang) * tr.s, py = y + Math.sin(ang) * tr.s;
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
    }
  };

  /* ---------- Mode 5: flowing data streams ---------- */
  const streams = {
    name: 'Streams', cols: [], lh: 16,
    glyph() { return '01'[Math.random() < 0.5 ? 0 : 1]; },
    init() {
      const cw = W < 700 ? 30 : 24, n = Math.ceil(W / cw);
      this.cols = Array.from({ length: n }, (_, i) => {
        const len = Math.floor(rand(8, 18));
        return { x: i * cw + cw / 2, y: rand(-H, H * 0.6), v: rand(40, 110), len, tick: 0, chars: Array.from({ length: len }, () => this.glyph()) };
      });
    },
    draw(dt, t, a) {
      ctx.save();
      ctx.font = '13px "Courier New", Consolas, monospace';
      ctx.textAlign = 'center';
      const mx = mouse.x * W;
      for (const c of this.cols) {
        const boost = 1 + clamp(1 - Math.abs(c.x - mx) / 160, 0, 1) * 0.8;
        c.y += c.v * boost * dt;
        if (c.y - c.len * this.lh > H) c.y = -rand(0, H * 0.5);
        c.tick += dt;
        if (c.tick > 0.16) { c.tick = 0; c.chars[Math.floor(Math.random() * c.len)] = this.glyph(); }
        for (let k = 0; k < c.len; k++) {
          const y = c.y - k * this.lh;
          if (y < -10 || y > H + 10) continue;
          ctx.globalAlpha = a * (1 - k / c.len) * (k === 0 ? 0.75 : 0.42);
          ctx.fillStyle = k === 0 ? rgba(COL.teal, 1) : rgba(COL.cy, 1);
          ctx.fillText(c.chars[k], c.x, y);
        }
      }
      ctx.restore();
    }
  };

  const modes = [circuit, cyber, neural, grid, streams];

  /* ---------- manager ---------- */
  let cur = 0, next = -1, prog = 1, auto = true, autoTimer = 0;
  let autoDelay = rand(10000, 15000), raf = 0, last = 0;
  const TRANSITION = 1800;

  function drawBase() {
    const g = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.max(W, H) * 0.8);
    g.addColorStop(0, '#0B1729'); g.addColorStop(1, '#07111F');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.75);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    modes.forEach(m => m.init());
    if (reduceQuery.matches) renderStatic();
  }

  function renderStatic() {
    drawBase();
    modes[cur].draw(0.016, 1000, 1);
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    const k = Math.min(1, dt * 4);
    mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
    drawBase();
    if (next >= 0) {
      prog += (dt * 1000) / TRANSITION;
      const e = ease(clamp(prog, 0, 1));
      modes[cur].draw(dt, ts, 1 - e);
      modes[next].draw(dt, ts, e);
      if (prog >= 1) { cur = next; next = -1; }
    } else {
      modes[cur].draw(dt, ts, 1);
    }
    if (auto && next < 0) {
      autoTimer += dt * 1000;
      if (autoTimer > autoDelay) setMode((cur + 1) % modes.length);
    }
    raf = requestAnimationFrame(frame);
  }

  function setMode(i) {
    autoTimer = 0; autoDelay = rand(10000, 15000);
    const target = next >= 0 ? next : cur;
    if (i === target) return;
    if (reduceQuery.matches) { cur = i; next = -1; renderStatic(); }
    else { if (next >= 0) cur = next; next = i; prog = 0; }
    updateUI(i);
  }

  const buttons = Array.from(document.querySelectorAll('.mode-btn'));
  const autoBtn = document.getElementById('auto-toggle');
  function updateUI(active) {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.mode) === active)));
    autoBtn.setAttribute('aria-pressed', String(auto));
  }
  buttons.forEach(b => b.addEventListener('click', () => setMode(Number(b.dataset.mode))));
  autoBtn.addEventListener('click', () => {
    auto = !auto; autoTimer = 0;
    autoBtn.setAttribute('aria-pressed', String(auto));
  });

  /* ---------- interaction ---------- */
  window.addEventListener('pointermove', e => {
    mouse.tx = e.clientX / W; mouse.ty = e.clientY / H;
  }, { passive: true });

  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });

  /* hide external statistics images if the service is unavailable */
  document.querySelectorAll('img.stat').forEach(img => {
    img.addEventListener('error', () => img.classList.add('hidden'));
  });

  /* ---------- start / stop ---------- */
  let resizeTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });

  function start() {
    cancelAnimationFrame(raf);
    if (reduceQuery.matches) { auto = false; autoBtn.setAttribute('aria-pressed', 'false'); renderStatic(); return; }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  reduceQuery.addEventListener('change', start);

  resize();
  start();
})();
