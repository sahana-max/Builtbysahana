import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
let lenis: Lenis | undefined;

/* =========================================================
   Works with or without motion
   ========================================================= */
function initMenu() {
  const btn = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-menu]');
  if (!btn || !menu) return;
  let open = false;
  const set = (next: boolean) => {
    open = next;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.toggleAttribute('inert', !open);
    document.documentElement.classList.toggle('menu-open', open);
    if (open) { lenis?.stop(); setTimeout(() => $<HTMLAnchorElement>('a', menu)?.focus(), 300); } else lenis?.start();
  };
  btn.addEventListener('click', () => set(!open));
  // capture: close (and restart smooth scroll) before the anchor's own scroll handler runs
  menu.addEventListener('click', (e) => { const t = e.target as Element; if (t.closest('a') || t.closest('[data-menu-close]')) set(false); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
}

function initForm() {
  const form = $<HTMLFormElement>('[data-contact-form]');
  const status = $('[data-form-status]');
  if (!form || !status) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = 'Please fill in your name, a valid email and a message.';
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    const topic = String(data.get('topic') ?? '');
    const sent = () => { form.classList.remove('is-sent'); void form.offsetWidth; form.classList.add('is-sent'); };
    const action = form.dataset.action;
    if (!action) {
      const body = encodeURIComponent(`${topic ? `Topic: ${topic}\n\n` : ''}${data.get('message')}\n\n- ${data.get('name')} (${data.get('email')})`);
      const subject = encodeURIComponent(topic ? `Portfolio enquiry: ${topic}` : 'Portfolio enquiry');
      sent();
      location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
      status.textContent = 'Opening your email app...';
      return;
    }
    status.textContent = 'Sending...';
    try {
      const res = await fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      sent();
      form.reset();
      status.textContent = 'Thanks! Your message is on its way. I will reply within one working day.';
    } catch {
      status.textContent = `Something went wrong. Please email me at ${form.dataset.email}.`;
    }
  });
}

function splitWords(h: HTMLElement): HTMLElement[] {
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((n) => {
    const frag = document.createDocumentFragment();
    (n.textContent ?? '').split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(part); return; }
      const outer = document.createElement('span');
      outer.className = 'w';
      const inner = document.createElement('span');
      inner.className = 'wi';
      inner.textContent = part;
      outer.append(inner);
      frag.append(outer);
    });
    n.replaceWith(frag);
  });
  return $$('.wi', h);
}

/** Active menu link and the scroll-progress dial. */
function initNav() {
  const links = $$<HTMLAnchorElement>('[data-nav-link]');
  const ring = $<SVGCircleElement>('[data-progress-ring]');
  const sections = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute('href') ?? '')).filter(Boolean) as HTMLElement[];
  const C = 119.38;
  let raf = 0;
  const update = () => {
    raf = 0;
    const line = innerHeight * 0.5;
    let active = -1;
    sections.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < line && r.bottom > line) active = i; });
    links.forEach((l, i) => {
      l.classList.toggle('is-active', i === active);
      if (i === active) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    if (ring) ring.style.strokeDashoffset = String(C * (1 - p));
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();
}

/** Services strip: hover / focus / tap opens a panel. */
function initStrip() {
  const items = $$('[data-strip-item]');
  const open = (el: HTMLElement) => items.forEach((it) => { const on = it === el; it.classList.toggle('is-open', on); it.setAttribute('aria-expanded', String(on)); });
  items.forEach((it) => {
    it.addEventListener('mouseenter', () => { if (finePointer) open(it); });
    it.addEventListener('focus', () => open(it));
    it.addEventListener('click', () => open(it));
    it.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(it); } });
  });
}

function initSmoothScroll() {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = id === '#top' ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      lenis?.scrollTo(target, { offset: 0, duration: 1.4 });
      history.replaceState(null, '', id);
    }),
  );
}

/* =========================================================
   Motion
   ========================================================= */
function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const bar = $('[data-preloader-bar]');
    const sig = $<SVGTextElement>('.hero [data-sig]');
    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: resolve });
      tl.from('.hero__mono span', { yPercent: 30, opacity: 0, duration: 1.6, stagger: 0.1, ease: 'power2.out' }, 0)
        .from('[data-hero-media]', { yPercent: 18, opacity: 0, duration: 1.2 }, 0.15)
        .from('[data-hero-line]', { yPercent: 115, duration: 1, stagger: 0.12, ease: 'power4.out' }, 0.3)
        .from('[data-hero-fade]', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.6)
        .from('.hero__side--r > *:not(.sig)', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.7)
        .from('.hero__card', { rotate: -18, scale: 0.6, duration: 1, ease: 'back.out(1.6)' }, 0.7);
      if (sig) drawSig(sig, tl, 0.8);
    };
    if (!pre || !counter) return play();
    const n = { v: 0 };
    gsap.to(n, {
      v: 100, duration: 1.3, ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(n.v));
        if (bar) bar.style.transform = `scaleX(${n.v / 100})`;
      },
      onComplete: () => {
        gsap.to(pre, { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)', duration: 0.9, delay: 0.1, ease: 'power4.inOut', onComplete: () => { pre.remove(); } });
        play();
      },
    });
  });
}

/** Handwriting: trace the stroke, then flood the fill. */
function drawSig(el: SVGTextElement, tl: gsap.core.Timeline, at: number | string) {
  const len = 900;
  gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 });
  tl.to(el, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' }, at)
    .to(el, { fillOpacity: 1, duration: 0.6 }, '-=0.5');
}

function initRoles() {
  const items = $$('.role-item');
  if (items.length < 2) return;
  gsap.set(items, { opacity: 0, yPercent: 90 });
  gsap.set(items[0], { opacity: 1, yPercent: 0 });
  let i = 0;
  const swap = () => {
    const cur = items[i];
    i = (i + 1) % items.length;
    const next = items[i];
    gsap.timeline()
      .to(cur, { opacity: 0, yPercent: -90, duration: 0.4, ease: 'power2.in' })
      .set(cur, { yPercent: 90 })
      .to(next, { opacity: 1, yPercent: 0, duration: 0.5, ease: 'power3.out' }, '<0.15')
      .add(() => { items.forEach((el, k) => el.setAttribute('aria-hidden', k === i ? 'false' : 'true')); }, '<');
  };
  gsap.to({}, { duration: 2.6, repeat: -1, onRepeat: swap });
}

/** Diagonal wipe: each .cut section's slanted top edge flattens as it arrives. */
function initCuts() {
  $$('.cut').forEach((s) => {
    gsap.fromTo(s, { '--c': '9vw' }, { '--c': '0vw', ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 25%', scrub: true } });
  });
}

function initHeroScroll() {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  tl.to('.hero__mono span:first-child', { xPercent: -14 }, 0)
    .to('.hero__mono span:last-child', { xPercent: 14 }, 0)
    .to('[data-hero-media]', { yPercent: 10, scale: 0.96 }, 0)
    .to('.hero__head', { yPercent: -40, opacity: 0.2 }, 0);
}

/** Generic reveals for headings and blocks outside the pinned scenes. */
function initReveals() {
  $$<HTMLElement>('.mega, .contact__title, .numbers__title, .field__title').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 110, duration: 1, stagger: 0.06, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  gsap.utils.toArray<HTMLElement>('.about__details > *, .strip__item, .meter, .contact__intro > *:not(.contact__title), .form, .num').forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('.bar__fill').forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 92%' } }));
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  const sig = $<SVGTextElement>('.contact [data-sig]');
  if (sig) drawSig(sig, gsap.timeline({ scrollTrigger: { trigger: sig, start: 'top 85%' } }), 0);
}

/** Dot-matrix word drawn on a canvas: scattered particles gather into letters. */
function dotWord(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  type P = { x: number; y: number; sx: number; sy: number; r: number };
  let pts: P[] = [];
  let w = 0, h = 0, dpr = 1;
  let prog = 0;
  const build = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const o = off.getContext('2d')!;
    let size = Math.min(h * 0.5, w / (text.length * 0.62));
    o.font = `900 ${size}px "Red Hat Display Variable", "Red Hat Display", sans-serif`;
    const tw = o.measureText(text).width;
    if (tw > w * 0.94) { size *= (w * 0.94) / tw; o.font = `900 ${size}px "Red Hat Display Variable", "Red Hat Display", sans-serif`; }
    o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#000';
    o.fillText(text, w / 2, h / 2);
    const data = o.getImageData(0, 0, w, h).data;
    const gap = w < 700 ? 5 : 7;
    pts = [];
    for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) {
      if (data[(y * w + x) * 4 + 3] > 128) {
        const a = Math.random() * Math.PI * 2, d = (0.4 + Math.random() * 0.8) * Math.max(w, h);
        pts.push({ x, y, sx: w / 2 + Math.cos(a) * d, sy: h / 2 + Math.sin(a) * d, r: gap * 0.3 });
      }
    }
    draw();
  };
  const draw = () => {
    if (!w) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const form = Math.min(1, prog / 0.45);            // gather
    const fade = prog < 0.55 ? 1 : Math.max(0.12, 1 - (prog - 0.55) / 0.3); // dim behind the quote
    const e = 1 - Math.pow(1 - form, 3);
    ctx.fillStyle = `rgba(255,185,150,${fade})`;
    ctx.beginPath();
    for (const p of pts) {
      const x = p.sx + (p.x - p.sx) * e, y = p.sy + (p.y - p.sy) * e;
      ctx.moveTo(x + p.r, y); ctx.arc(x, y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();
  };
  build();
  document.fonts?.ready.then(build);
  addEventListener('resize', () => build());
  return { set: (v: number) => { prog = v; draw(); } };
}

function initAbout() {
  const pin = $('[data-about-pin]');
  if (!pin) return;
  const canvas = $<HTMLCanvasElement>('[data-dots]', pin);
  const dw = canvas ? dotWord(canvas, canvas.dataset.dots ?? '') : null;
  const quote = $('[data-about-quote]', pin);
  const cards = $$('[data-deal]', pin);
  const spots = [[-30, -18, -9], [28, -22, 7], [-26, 20, 5], [30, 18, -6]];
  gsap.set(cards, { yPercent: 120, y: () => innerHeight * 0.6, rotate: 0, opacity: 0 });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: pin, start: 'top top', end: '+=260%', pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: (st) => dw?.set(st.progress) },
  });
  tl.to({}, { duration: 0.35 })
    .from(quote, { opacity: 0, y: 60, duration: 0.2 }, 0.3);
  cards.forEach((c, i) => {
    const [x, y, r] = spots[i % spots.length];
    tl.to(c, { opacity: 1, yPercent: 0, y: 0, x: () => (x / 100) * innerWidth, top: `${50 + y}%`, rotate: r, duration: 0.18, ease: 'power2.out' }, 0.55 + i * 0.08);
  });
  tl.to({}, { duration: 0.1 });
}

/** Experience: the row of cards slides sideways while the section is pinned. */
function initField() {
  const pin = $('[data-field-pin]');
  const viewport = $('[data-field-viewport]');
  const track = $('[data-field-track]');
  if (!pin || !viewport || !track) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    viewport.style.overflow = 'visible';
    const dist = () => Math.max(0, track.scrollWidth - innerWidth * 0.75);
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    $$('[data-tcard]', track).forEach((c, i) => {
      gsap.from(c, { rotateY: -35, rotate: i % 2 ? 4 : -4, y: 80, transformPerspective: 1000, ease: 'power2.out', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 100%', end: 'left 55%', scrub: true } });
    });
    gsap.to('[data-giant]', { xPercent: -25, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${dist()}`, scrub: true } });
    return () => { viewport.style.overflow = ''; };
  });
  mm.add('(max-width: 899px)', () => {
    $$('[data-tcard]').forEach((c) => gsap.from(c, { y: 50, opacity: 0, duration: 0.8, scrollTrigger: { trigger: c, start: 'left 95%', horizontal: false } }));
  });
}

/** Work: pinned switcher stepping through each project. */
function initWork() {
  const work = $('[data-work]');
  const pin = $('[data-work-pin]');
  if (!work || !pin) return;
  const shots = $$('[data-wshot]', work);
  const items = $$('[data-witem]', work);
  const dots = $$('[data-wdot]', work);
  const n = items.length;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px)', () => {
    work.classList.add('is-live');
    let cur = -1;
    const show = (k: number) => {
      if (k === cur) return;
      cur = k;
      shots.forEach((s, i) => { s.classList.toggle('is-active', i === k); s.classList.toggle('is-prev', i < k); });
      items.forEach((it, i) => { const on = i === k; it.classList.toggle('is-active', on); it.toggleAttribute('inert', !on); });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === k));
    };
    show(0);
    ScrollTrigger.create({
      trigger: pin, start: 'top top', end: () => `+=${n * innerHeight * 0.8}`, pin: true, invalidateOnRefresh: true,
      onUpdate: (st) => show(Math.min(n - 1, Math.floor(st.progress * n))),
    });
    gsap.fromTo('.work__giant', { xPercent: 0 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${n * innerHeight * 0.8}`, scrub: true } });
    return () => {
      work.classList.remove('is-live');
      [...shots, ...items, ...dots].forEach((el) => el.classList.remove('is-active', 'is-prev'));
      items.forEach((it) => it.removeAttribute('inert'));
      shots[0]?.classList.add('is-active');
    };
  });
  mm.add('(max-width: 999px)', () => {
    items.forEach((it) => gsap.from(it, { y: 60, opacity: 0, duration: 0.9, scrollTrigger: { trigger: it, start: 'top 88%' } }));
  });
}

/** Marquees: logo strips loop; giant words follow the scroll direction. */
function initMarquees() {
  $$('[data-logos]').forEach((t) => {
    gsap.to(t, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
  });
  $$<HTMLElement>('[data-mq]').forEach((row) => {
    const dir = Number(row.dataset.mq) || -1;
    gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -25 }, { xPercent: dir < 0 ? -25 : 0, ease: 'none', scrollTrigger: { trigger: '.skills', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('[data-tool]', { y: 120, rotate: () => gsap.utils.random(-25, 25), opacity: 0, duration: 1, stagger: 0.05, ease: 'back.out(1.4)', scrollTrigger: { trigger: '[data-tools]', start: 'top 85%' } });
}

/** Contact: polaroids swing down on their strings. */
function initContact() {
  const hang = $$('[data-hang]');
  if (!hang.length) return;
  gsap.from(hang, { yPercent: -140, rotate: () => gsap.utils.random(-30, 30), duration: 1.4, stagger: 0.1, ease: 'elastic.out(1, 0.55)', scrollTrigger: { trigger: '.hang', start: 'top 85%' } });
}

function initPointer() {
  if (!finePointer) return;
  $$('.pill, .socials a, .footer__top').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
  $$('[data-tcard], .hero__card').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.set(el, { transformPerspective: 900 });
      ry(((e.clientX - r.left) / r.width - 0.5) * 12);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    });
    el.addEventListener('mouseleave', () => { rx(0); ry(0); });
  });
  const cursor = $('.cursor');
  if (!cursor) return;
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3' });
  addEventListener('mousemove', (e) => { gsap.set(cursor, { opacity: 1 }); cx(e.clientX); cy(e.clientY); }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    cursor.classList.toggle('is-hot', Boolean((e.target as Element).closest('a, button, input, textarea, label, [data-strip-item]')));
  });
  document.addEventListener('mouseleave', () => gsap.set(cursor, { opacity: 0 }));
}

/* =========================================================
   Boot
   ========================================================= */
initMenu();
initForm();
initNav();
initStrip();

if (!reduce) {
  initSmoothScroll();
  const ctx = gsap.context(() => {
    initRoles();
    initCuts();
    initAbout();
    initField();
    initWork();
    initReveals();
    initMarquees();
    initContact();
    initPointer();
  });
  intro().then(() => { ctx.add(initHeroScroll); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
