import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Draggable, MotionPathPlugin);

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
      lenis?.scrollTo(target, { duration: 1.4 });
      history.replaceState(null, '', id);
    }),
  );
}

/** Active link, top progress bar, and a nav that tucks away on scroll down. */
function initNav() {
  const nav = $('[data-nav]');
  const links = $$<HTMLAnchorElement>('[data-nav-link]');
  const bar = $('[data-progress-bar]');
  const sections = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute('href') ?? '')).filter(Boolean) as HTMLElement[];
  let raf = 0;
  let lastY = scrollY;
  const update = () => {
    raf = 0;
    const line = innerHeight * 0.4;
    let active = -1;
    sections.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < line && r.bottom > line) active = i; });
    links.forEach((l, i) => {
      l.classList.toggle('is-active', i === active);
      if (i === active) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    const y = scrollY;
    if (nav && !document.documentElement.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > lastY && y > 400);
    nav?.classList.toggle('is-solid', y > 40);
    lastY = y;
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();
}

/* =========================================================
   Works with or without motion
   ========================================================= */
const ROAD = 'M500,0 C500,90 840,110 840,220 S180,340 180,470 S820,600 820,720 S500,860 500,1000';

/** Fit the road to the real size of its box so the line keeps an even width. */
function fitRoad(): boolean {
  const wrap = $('[data-road]');
  const svg = $<SVGSVGElement>('.road__svg');
  if (!wrap || !svg || !matchMedia('(min-width: 900px)').matches) return false;
  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  let k = 0;
  const d = ROAD.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round(Number(n) * (k++ % 2 ? h : w) / 1000)));
  $$<SVGPathElement>('path', svg).forEach((p) => p.setAttribute('d', d));
  return true;
}

/** Sticker board: drag any sticker; Shuffle scatters them, press again to tidy. */
function initBoard() {
  const board = $('[data-board]');
  if (!board) return;
  const stickers = $$('[data-sticker]', board);
  Draggable.create(stickers, {
    bounds: board, zIndexBoost: true,
    onPress() { (this.target as HTMLElement).classList.add('is-drag'); },
    onRelease() { (this.target as HTMLElement).classList.remove('is-drag'); },
  });
  let scattered = false;
  $('[data-shuffle]')?.addEventListener('click', () => {
    scattered = !scattered;
    const b = board.getBoundingClientRect();
    stickers.forEach((s) => {
      const r = s.getBoundingClientRect();
      const cx = Number(gsap.getProperty(s, 'x'));
      const cy = Number(gsap.getProperty(s, 'y'));
      const baseL = r.left - cx - b.left;
      const baseT = r.top - cy - b.top;
      const tx = scattered ? 20 + Math.random() * Math.max(0, b.width - r.width - 40) - baseL : 0;
      const ty = scattered ? 20 + Math.random() * Math.max(0, b.height - r.height - 40) - baseT : 0;
      gsap.to(s, { x: tx, y: ty, rotate: scattered ? gsap.utils.random(-14, 14) : 0, duration: reduce ? 0 : 0.9, ease: 'back.out(1.4)' });
    });
  });
}

/* =========================================================
   Motion
   ========================================================= */
function drawPath(p: SVGPathElement | null) {
  if (!p) return null;
  const len = p.getTotalLength();
  gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
  return len;
}

function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const play = () => {
      drawPath($<SVGPathElement>('.hero__swoosh path'));
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: resolve });
      tl.from('[data-hero-line]', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0)
        .to('.hero__swoosh path', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.5)
        .from('[data-hero-fade]', { y: 26, opacity: 0, duration: 1, stagger: 0.07 }, 0.3)
        .from('.hero__blob', { scale: 0.4, opacity: 0, duration: 1.4, ease: 'back.out(1.6)' }, 0.1)
        .from('.hero__photo', { y: 80, opacity: 0, duration: 1.3 }, 0.25)
        .from('.hero__social li', { x: 30, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.7)
        .from('.nav', { autoAlpha: 0, duration: 0.9 }, 0.3);
    };
    if (!pre || !counter) return play();
    drawPath($<SVGPathElement>('[data-pre-swoosh]'));
    gsap.from('.pre__hi, .pre__name', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' });
    gsap.to('[data-pre-swoosh]', { strokeDashoffset: 0, duration: 1.1, delay: 0.35, ease: 'power2.inOut' });
    const n = { v: 0 };
    gsap.to(n, {
      v: 100, duration: 1.4, ease: 'power2.inOut',
      onUpdate: () => { counter.textContent = String(Math.round(n.v)); },
      onComplete: () => {
        gsap.to(pre, { yPercent: -100, duration: 0.9, delay: 0.15, ease: 'expo.inOut', onComplete: () => { pre.style.display = 'none'; } });
        gsap.delayedCall(0.45, play);
      },
    });
  });
}

/** Hero photo turns toward the cursor. */
function initLook() {
  const el = $('[data-look]');
  const box = $('[data-hero-visual]');
  if (!el || !box || !finePointer) return;
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
  const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
  const mx = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' });
  const bx = gsap.quickTo('.hero__blob', 'x', { duration: 1.2, ease: 'power3.out' });
  addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect();
    if (r.bottom < 0) return;
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
    ry(dx * 14); rx(dy * -8); mx(dx * 14); bx(dx * -18);
  }, { passive: true });
}

/** About: the polaroid stack shuffles itself; click to shuffle sooner. */
function initStack() {
  const stack = $('[data-stack]');
  if (!stack) return;
  const rots = [-4, 5, -1];
  const offs = [0, 14, -8];
  const lay = (instant = false) => {
    $$('[data-card]', stack).forEach((c, i) => gsap.to(c, { rotate: rots[i % 3], x: offs[i % 3], y: 0, duration: instant ? 0 : 0.6, ease: 'back.out(1.6)' }));
  };
  lay(true);
  let busy = false;
  const shuffle = () => {
    if (busy) return;
    busy = true;
    const cards = $$('[data-card]', stack);
    const top = cards[cards.length - 1];
    gsap.timeline({ onComplete: () => { busy = false; } })
      .to(top, { x: '75%', y: -30, rotate: 16, duration: 0.45, ease: 'power2.out' })
      .add(() => { stack.prepend(top); lay(); });
  };
  stack.addEventListener('click', () => { shuffle(); auto.restart(true); });
  const auto = gsap.delayedCall(3, function loop() { shuffle(); auto.restart(true); });
  ScrollTrigger.create({ trigger: stack, start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? auto.resume() : auto.pause()) });
  gsap.from($$('[data-card]', stack), { y: 120, opacity: 0, rotate: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: stack, start: 'top 80%' }, onComplete: () => lay() });
}

/** Work: the cards start as a messy pile and tidy into a grid as you scroll. */
function initTable() {
  const table = $('[data-table]');
  if (!table) return;
  const cards = $$('[data-wcard]', table);
  const wide = matchMedia('(min-width: 900px)').matches;
  const mess = [[-60, 40, -9], [70, -30, 7], [-40, -60, 5], [50, 50, -6]];
  const k = wide ? 1 : 0.35;
  gsap.fromTo(cards,
    { x: (i) => mess[i % 4][0] * k, y: (i) => mess[i % 4][1] * k, rotate: (i) => mess[i % 4][2] },
    { x: 0, y: 0, rotate: 0, ease: 'power2.out', stagger: 0.05, scrollTrigger: { trigger: table, start: 'top 85%', end: wide ? 'center 55%' : 'top 25%', scrub: 0.8 } });
}

/** Journey: the road draws itself and a little avatar walks along it. */
function initRoad() {
  const wrap = $('[data-road]');
  const line = $<SVGPathElement>('[data-road-line]');
  const walker = $('[data-walker]');
  if (!wrap || !line) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const prep = () => { fitRoad(); const len = line.getTotalLength(); gsap.set(line, { strokeDasharray: len, strokeDashoffset: len }); };
    prep();
    ScrollTrigger.addEventListener('refreshInit', prep);
    const st = { trigger: wrap, start: 'top 60%', end: 'bottom 70%', scrub: 0.6, invalidateOnRefresh: true };
    gsap.to(line, { strokeDashoffset: 0, ease: 'none', scrollTrigger: st });
    if (walker) gsap.to(walker, { ease: 'none', motionPath: { path: line, align: line, alignOrigin: [0.5, 0.5] }, scrollTrigger: { ...st } });
    return () => ScrollTrigger.removeEventListener('refreshInit', prep);
  });
  $$('[data-stop]').forEach((s) => {
    gsap.from($('.stop__card', s), { y: 60, rotate: s.classList.contains('stop--r') ? 4 : -4, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%' } });
    const pic = $('.stop__pic', s);
    if (pic) gsap.from(pic, { scale: 0.6, rotate: -20, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: s, start: 'top 80%' } });
  });
}

/** Reveals: words rise, underlines draw, notes and stickers drop in, numbers roll. */
function initReveals() {
  $$<HTMLElement>('[data-split]').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 115, duration: 1.1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$<HTMLElement>('.mark').forEach((m) => {
    m.style.setProperty('--mk', '0');
    ScrollTrigger.create({ trigger: m, start: 'top 85%', once: true, onEnter: () => gsap.delayedCall(0.45, () => m.style.setProperty('--mk', '1')) });
  });
  $$<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('[data-sticky]').forEach((s, i) => {
    gsap.from(s, { y: 90, rotate: i % 2 ? 10 : -10, opacity: 0, duration: 1.2, delay: i * 0.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.notes__grid', start: 'top 82%' } });
  });
  gsap.from('[data-sticker]', { y: -120, rotate: () => gsap.utils.random(-30, 30), opacity: 0, duration: 1, stagger: 0.03, ease: 'bounce.out', scrollTrigger: { trigger: '[data-board]', start: 'top 80%' } });
  $$('.bar__fill').forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 94%' } }));
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  $$('[data-num]').forEach((n, i) => {
    gsap.from(n, { y: 50, opacity: 0, duration: 1.1, delay: i * 0.08, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } });
    $$<HTMLElement>('[data-reel]', n).forEach((r, j) => {
      const d = Number(r.dataset.reel);
      gsap.fromTo(r, { y: 0, yPercent: 0 }, { y: 0, yPercent: -d * 10, duration: 1.6 + j * 0.25, delay: i * 0.1, ease: 'power3.inOut', scrollTrigger: { trigger: n, start: 'top 88%' } });
    });
  });
  const card = $('[data-contact-card]');
  if (card) {
    gsap.from(card, { scale: 0.92, y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
    gsap.from($('.contact__media', card), { yPercent: 40, opacity: 0, duration: 1.4, delay: 0.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 80%' } });
  }
  if ($('[data-giant]')) gsap.from('[data-giant]', { yPercent: 50, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: '[data-giant]', start: 'top 98%' } });
}

/* =========================================================
   Boot
   ========================================================= */
initMenu();
initForm();
initNav();
initBoard();
if (reduce) fitRoad();

if (!reduce) {
  initSmoothScroll();
  const ctx = gsap.context(() => {
    initReveals();
    initStack();
    initTable();
    initRoad();
  });
  initLook();
  intro().then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
