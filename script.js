'use strict';

/* ---------- Animated background: signal + ΔΣ bitstream ---------- */
(() => {
  const c = document.getElementById('bg');
  const ctx = c.getContext('2d');
  let w, h, dpr, t = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
  };
  resize(); addEventListener('resize', resize);

  // grid dots
  const dots = () => {
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    const g = 38 * dpr;
    for (let x = g / 2; x < w; x += g) for (let y = g / 2; y < h; y += g) ctx.fillRect(x, y, dpr, dpr);
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    dots();
    const mid = h * 0.78, amp = h * 0.07, len = w;
    // analog sine
    ctx.lineWidth = 2 * dpr;
    const grd = ctx.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, 'rgba(76,201,240,.55)'); grd.addColorStop(.55, 'rgba(123,97,255,.55)'); grd.addColorStop(1, 'rgba(247,37,133,.45)');
    ctx.strokeStyle = grd; ctx.beginPath();
    for (let x = 0; x <= len; x += 4 * dpr) {
      const y = mid - amp * Math.sin(x / (160 * dpr) + t);
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    // first-order ΔΣ bitstream of the same signal
    let integ = 0, prev = 1;
    const step = 6 * dpr;
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1 * dpr; ctx.beginPath();
    for (let x = 0; x <= len; x += step) {
      const u = Math.sin(x / (160 * dpr) + t) * 0.8;
      integ += u - prev;
      const bit = integ >= 0 ? 1 : -1;
      const y = mid - bit * amp * 1.25;
      if (x === 0) ctx.moveTo(x, y); else { ctx.lineTo(x, mid - prev * amp * 1.25); ctx.lineTo(x, y); }
      prev = bit;
    }
    ctx.stroke();
    t += 0.012;
    if (!reduce) requestAnimationFrame(draw);
  };
  draw();
})();

/* ---------- Typed text ---------- */
(() => {
  const el = document.getElementById('typed');
  const words = ['ΔΣ ADCs.', 'SAR ADCs.', 'low-noise amplifiers.', 'RF mixers.', 'OTAs.', 'silicon that works.'];
  let i = 0, j = 0, del = false;
  const tick = () => {
    const w = words[i];
    el.textContent = w.slice(0, j);
    if (!del && j < w.length) j++;
    else if (del && j > 0) j--;
    else if (!del) { del = true; return setTimeout(tick, 1400); }
    else { del = false; i = (i + 1) % words.length; }
    setTimeout(tick, del ? 40 : 85);
  };
  tick();
})();

/* ---------- Nav, progress, menu ---------- */
const nav = document.getElementById('nav');
const prog = document.getElementById('progress');
const links = [...document.querySelectorAll('.nav-links a')];
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
addEventListener('scroll', () => {
  const s = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  prog.style.width = (s / max) * 100 + '%';
  nav.classList.toggle('scrolled', s > 30);
  let cur = sections[0];
  sections.forEach(sec => { if (sec.offsetTop - 140 <= s) cur = sec; });
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur.id));
}, { passive: true });
const navLinks = document.getElementById('navLinks');
document.getElementById('menuBtn').addEventListener('click', () => navLinks.classList.toggle('open'));
links.forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ---------- Reveal on scroll + counters ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, k) => {
  el.style.transitionDelay = (k % 4) * 70 + 'ms';
  io.observe(el);
});
function countUp(el) {
  const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), dur = 1600, t0 = performance.now();
  const f = now => {
    const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = (end * e).toFixed(dec);
    if (p < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

/* ---------- Project filters ---------- */
const cards = [...document.querySelectorAll('#projectGrid .card')];
document.querySelectorAll('#filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#filters button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  const f = b.dataset.f;
  cards.forEach(c => c.classList.toggle('hide', f !== 'all' && !c.dataset.cat.split(' ').includes(f)));
}));

/* ---------- Card glow + tilt ---------- */
if (matchMedia('(hover: hover)').matches) {
  cards.forEach(c => {
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      c.style.transform = `perspective(900px) rotateX(${(y / r.height - .5) * -5}deg) rotateY(${(x / r.width - .5) * 5}deg) translateY(-4px)`;
    });
    c.addEventListener('mouseleave', () => { c.style.transform = ''; });
  });
}

document.getElementById('yr').textContent = new Date().getFullYear();
