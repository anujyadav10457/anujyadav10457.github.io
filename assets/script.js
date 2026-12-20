'use strict';
{
/* ---------- Animated background: analog signal + ΔΣ bitstream ---------- */
const c = document.getElementById('bg');
if (c) {
  const ctx = c.getContext('2d');
  let w, h, dpr, t = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
  };
  resize(); addEventListener('resize', resize);
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    const g = 38 * dpr;
    for (let x = g / 2; x < w; x += g) for (let y = g / 2; y < h; y += g) ctx.fillRect(x, y, dpr, dpr);
    const mid = h * 0.78, amp = h * 0.07;
    const grd = ctx.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, 'rgba(76,201,240,.55)'); grd.addColorStop(.55, 'rgba(123,97,255,.55)'); grd.addColorStop(1, 'rgba(247,37,133,.45)');
    ctx.lineWidth = 2 * dpr; ctx.strokeStyle = grd; ctx.beginPath();
    for (let x = 0; x <= w; x += 4 * dpr) { const y = mid - amp * Math.sin(x / (160 * dpr) + t); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    let integ = 0, prev = 1;
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = dpr; ctx.beginPath();
    for (let x = 0; x <= w; x += 6 * dpr) {
      const u = Math.sin(x / (160 * dpr) + t) * 0.8; integ += u - prev;
      const bit = integ >= 0 ? 1 : -1, y = mid - bit * amp * 1.25;
      if (x === 0) ctx.moveTo(x, y); else { ctx.lineTo(x, mid - prev * amp * 1.25); ctx.lineTo(x, y); }
      prev = bit;
    }
    ctx.stroke();
    t += 0.012;
    if (!reduce) requestAnimationFrame(draw);
  };
  draw();
}

/* ---------- Typed text (home only) ---------- */
const typed = document.getElementById('typed');
if (typed) {
  const words = ['ΔΣ ADCs.', 'SAR ADCs.', 'low-noise amplifiers.', 'RF mixers.', 'OTAs.', 'silicon that works.'];
  let i = 0, j = 0, del = false;
  const tick = () => {
    const wd = words[i]; typed.textContent = wd.slice(0, j);
    if (!del && j < wd.length) j++; else if (del && j > 0) j--;
    else if (!del) { del = true; return setTimeout(tick, 1400); }
    else { del = false; i = (i + 1) % words.length; }
    setTimeout(tick, del ? 40 : 85);
  };
  tick();
}

/* ---------- Nav, progress, menu ---------- */
const nav = document.getElementById('nav'), prog = document.getElementById('progress');
addEventListener('scroll', () => {
  const s = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  if (prog) prog.style.width = (max > 0 ? s / max * 100 : 0) + '%';
  if (nav) nav.classList.toggle('scrolled', s > 30);
}, { passive: true });
const navLinks = document.getElementById('navLinks'), menuBtn = document.getElementById('menuBtn');
if (menuBtn) menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ---------- Reveal on scroll + counters ---------- */
const countUp = el => {
  const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), dur = 1600, t0 = performance.now();
  const f = now => { const p = Math.min((now - t0) / dur, 1); el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(countUp);
  io.unobserve(e.target);
}), { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach((el, k) => { el.style.transitionDelay = (k % 4) * 70 + 'ms'; io.observe(el); });

/* ---------- Project filters ---------- */
const cards = [...document.querySelectorAll('.projects .card')];
document.querySelectorAll('#filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#filters button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  const f = b.dataset.f;
  cards.forEach(cd => cd.classList.toggle('hide', f !== 'all' && !cd.dataset.cat.split(' ').includes(f)));
}));

/* ---------- Card glow + tilt ---------- */
if (matchMedia('(hover: hover)').matches) {
  cards.forEach(cd => {
    cd.addEventListener('mousemove', e => {
      const r = cd.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      cd.style.setProperty('--mx', x + 'px'); cd.style.setProperty('--my', y + 'px');
      cd.style.transform = `perspective(900px) rotateX(${(y / r.height - .5) * -4}deg) rotateY(${(x / r.width - .5) * 4}deg) translateY(-4px)`;
    });
    cd.addEventListener('mouseleave', () => { cd.style.transform = ''; });
  });
}

const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
}
