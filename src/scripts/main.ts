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

/** Work carousel: tap pauses it on touch screens. */
function initLoop() {
  const loop = $('[data-loop]');
  if (!loop) return;
  loop.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') loop.classList.toggle('is-paused'); });
}

/* =========================================================
   Motion
   ========================================================= */

function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: resolve });
      tl.from('[data-hero-line]', { yPercent: 115, rotate: 5, duration: 1.4, stagger: 0.12 }, 0)
        .from('[data-hero-blob]', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.inOut' }, 0)
        .fromTo('[data-hero-photo]', { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.18 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.15)
        .from('[data-hero-badge]', { scale: 0, rotate: -120, duration: 1.3, ease: 'back.out(1.6)' }, 0.7)
        .from('[data-hero-fade]', { y: 30, opacity: 0, duration: 1, stagger: 0.07 }, 0.35)
        .from('.hero__social li', { x: 30, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.8)
        .from('.nav', { autoAlpha: 0, duration: 0.9 }, 0.3);
    };
    if (!pre || !counter) return play();
    gsap.from('.pre__top, .pre__name', { y: 20, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'expo.out' });
    const n = { v: 0 };
    gsap.to('[data-pre-bar]', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' });
    gsap.to(n, {
      v: 100, duration: 1.6, ease: 'power2.inOut',
      onUpdate: () => { counter.textContent = String(Math.round(n.v)); },
      onComplete: () => {
        gsap.to(pre, {
          keyframes: [
            { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 0 },
            { clipPath: 'polygon(0% 0%, 100% 0%, 100% 55%, 0% 85%)', duration: 0.45, ease: 'power2.in' },
            { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', duration: 0.5, ease: 'power3.out' },
          ],
          delay: 0.1,
          onComplete: () => { pre.style.display = 'none'; },
        });
        gsap.delayedCall(0.5, play);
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

/** Hero video: frames drawn on a canvas, played forward by the scroll. */
type Seq = { seek: (p: number) => void; intro: () => void };
function initSeq(): Seq | null {
  const canvas = $<HTMLCanvasElement>('[data-seq]');
  const box = canvas?.parentElement;
  const ctx2 = canvas?.getContext('2d');
  if (!canvas || !box || !ctx2) return null;
  const base = canvas.dataset.seq ?? '';
  const count = Number(canvas.dataset.seqCount) || 0;
  const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
  const IDLE = Math.round(count * 0.12);
  let cur = 0;
  let want = 0;
  const size = () => {
    const r = box.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    draw(cur, true);
  };
  const nearest = (i: number) => {
    for (let d = 0; d < count; d++) {
      if (frames[i - d]) return i - d;
      if (frames[i + d]) return i + d;
    }
    return -1;
  };
  function draw(i: number, force = false) {
    const k = nearest(i);
    if (k < 0 || (k === cur && !force && i === want)) return;
    const img = frames[k]!;
    const s = Math.min(canvas!.width / img.naturalWidth, canvas!.height / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx2!.clearRect(0, 0, canvas!.width, canvas!.height);
    ctx2!.drawImage(img, (canvas!.width - w) / 2, canvas!.height - h, w, h);
    cur = k;
  }
  const src = (i: number) => `${base}f${String(i + 1).padStart(3, '0')}.webp`;
  const load = (i: number) => new Promise<void>((res) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { frames[i] = img; if (Math.abs(i - want) <= 2) draw(want); res(); };
    img.onerror = () => res();
    img.src = src(i);
  });
  // first frame, then every 8th so scrubbing works early, then the rest
  const order: number[] = [];
  const finest = innerWidth < 960 ? 2 : 1;
  for (const step of [8, 4, 2, 1].filter((n) => n >= finest)) for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
  (async () => {
    await load(0);
    size();
    box.classList.add('is-live');
    for (let i = 1; i < order.length; i += 6) await Promise.all(order.slice(i, i + 6).map(load));
  })();
  addEventListener('resize', size);
  const seek = (p: number) => { want = Math.round(IDLE + p * (count - 1 - IDLE)); draw(want); };
  const intro = () => { const o = { f: 0 }; gsap.to(o, { f: IDLE, duration: 1.4, ease: 'power1.inOut', onUpdate: () => { if (want <= IDLE) { want = Math.round(o.f); draw(want); } } }); };
  return { seek, intro };
}

/** Hero: on desktop it holds in place while the video plays; the name splits apart. */
function initHeroScroll(seq: Seq | null) {
  const hero = $('[data-hero]');
  if (!hero) return;
  const mm = gsap.matchMedia();
  const build = (pin: boolean) => {
    const st = { trigger: hero, start: 'top top', end: pin ? '+=140%' : 'bottom top', scrub: 0.5, pin, anticipatePin: 1, onUpdate: (self: ScrollTrigger) => seq?.seek(self.progress) };
    const tl = gsap.timeline({ scrollTrigger: st });
    tl.to('[data-hero-l1]', { xPercent: -4, ease: 'none' }, 0)
      .to('[data-hero-l2]', { xPercent: 5, ease: 'none' }, 0)
      .to('[data-hero-blob]', { scale: 0.88, ease: 'none' }, 0)
      .to('.hero__scroll', { opacity: 0, ease: 'none', duration: 0.2 }, 0);
    if (!pin) tl.to('[data-hero-visual]', { yPercent: 12, ease: 'none' }, 0);
    else tl.to('.hero__copy', { yPercent: -6, ease: 'none' }, 0);
  };
  mm.add('(min-width: 960px)', () => build(true));
  mm.add('(max-width: 959px)', () => build(false));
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
  gsap.from($$('[data-card]', stack), { y: 160, x: -60, opacity: 0, rotate: -12, duration: 1.3, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: stack, start: 'top 80%' }, onComplete: () => lay() });
}

/** Services: cards stack on top of each other; the counter rolls to the card on top. */
function initServices() {
  const cards = $$('[data-sticky]');
  const reel = $('[data-svc-reel]');
  cards.forEach((c, i) => {
    const inner = $('[data-sticky-in]', c);
    gsap.from(inner, { y: 140, rotate: i % 2 ? 4 : -4, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 92%' } });
    const next = cards[i + 1];
    if (next && inner) gsap.to(inner, { scale: 0.92 + i * 0.02, opacity: 0.75, ease: 'none', scrollTrigger: { trigger: next, start: 'top 60%', end: 'top 20%', scrub: true } });
    if (reel) ScrollTrigger.create({ trigger: c, start: 'top 60%', onEnter: () => gsap.to(reel, { yPercent: (-100 / cards.length) * i, duration: 0.7, ease: 'expo.out' }), onLeaveBack: () => gsap.to(reel, { yPercent: (-100 / cards.length) * Math.max(0, i - 1), duration: 0.7, ease: 'expo.out' }) });
  });
}

/** Journey: the road draws itself, a little avatar walks it, and the big year behind changes. */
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
  const yearEl = $('[data-year]');
  const setYear = (y?: string) => {
    if (!yearEl || !y || yearEl.textContent === y) return;
    gsap.timeline()
      .to(yearEl, { yPercent: -100, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .add(() => { yearEl.textContent = y; })
      .fromTo(yearEl, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
  };
  const stops = $$('[data-stop]');
  stops.forEach((s, i) => {
    const right = s.classList.contains('stop--r');
    gsap.from($('.stop__card', s), { x: right ? 120 : -120, y: 40, rotate: right ? 4 : -4, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%' } });
    const pic = $('.stop__pic', s);
    if (pic) gsap.fromTo(pic, { clipPath: 'inset(0% 0% 100% 0%)', scale: 0.7 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: s, start: 'top 80%' } });
    ScrollTrigger.create({ trigger: s, start: 'top 55%', onEnter: () => setYear(s.dataset.stopYear), onLeaveBack: () => setYear(stops[Math.max(0, i - 1)].dataset.stopYear) });
  });
}

/** Wrap each word in a span for the scroll-driven highlight. */
function splitPlain(el: HTMLElement): HTMLElement[] {
  const words = (el.textContent ?? '').trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent?.trim() ?? '');
  el.innerHTML = words.map((w) => `<span class="sw" aria-hidden="true">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ');
  return $$('.sw', el);
}

/** Reveals, parallax and the horizontal drifts. */
function initReveals() {
  $$<HTMLElement>('[data-split]').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 120, rotate: 6, duration: 1.2, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$<HTMLElement>('[data-scrub-words]').forEach((el) => {
    const words = splitPlain(el);
    gsap.to(words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true } });
  });
  $$<HTMLElement>('[data-parallax]').forEach((el) => {
    const v = Number(el.dataset.parallax) || -20;
    gsap.fromTo(el, { yPercent: -v }, { yPercent: v, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$<HTMLElement>('[data-hscroll]').forEach((el) => {
    const dir = Number(el.dataset.hscroll) || -1;
    gsap.fromTo(el, { xPercent: dir < 0 ? 0 : -30 }, { xPercent: dir < 0 ? -30 : 0, ease: 'none', scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  const from: Record<string, string> = { left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)', up: 'inset(100% 0% 0% 0%)' };
  $$<HTMLElement>('[data-img-reveal]').forEach((el) => {
    gsap.fromTo(el, { clipPath: from[el.dataset.imgReveal ?? 'up'] ?? from.up }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%' } });
  });
  const stats = $('[data-stat-cards]');
  if (stats) gsap.from(stats.children, { y: 70, rotateX: -70, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: stats, start: 'top 88%' } });
  const loop = $('[data-loop-reveal]');
  if (loop) {
    gsap.from($$('.pcard', loop).slice(0, 6), { y: 160, rotate: 6, opacity: 0, duration: 1.3, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: loop, start: 'top 85%' } });
  }
  gsap.from('[data-sticker]', { y: -140, rotate: () => gsap.utils.random(-40, 40), opacity: 0, duration: 1.1, stagger: 0.03, ease: 'bounce.out', scrollTrigger: { trigger: '[data-board]', start: 'top 80%' } });
  $$('.meter').forEach((m, i) => gsap.from(m, { y: 80, opacity: 0, duration: 1.1, delay: i * 0.1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 90%' } }));
  $$('.bar__fill').forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 94%' } }));
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  $$('[data-num]').forEach((n, i) => {
    gsap.from(n, { y: 90, rotateX: -80, opacity: 0, duration: 1.3, delay: i * 0.1, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 92%' } });
    $$<HTMLElement>('[data-reel]', n).forEach((r, j) => {
      const d = Number(r.dataset.reel);
      gsap.fromTo(r, { y: 0, yPercent: 0 }, { y: 0, yPercent: -d * 10, duration: 1.6 + j * 0.25, delay: 0.2 + i * 0.1, ease: 'power3.inOut', scrollTrigger: { trigger: n, start: 'top 88%' } });
    });
  });
  const talk = $('[data-talk]');
  if (talk) {
    gsap.from($$('[data-talk-line]', talk), { yPercent: 105, duration: 1.3, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: talk, start: 'top 75%' } });
    gsap.from('[data-footer-photo]', { yPercent: 30, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: talk, start: 'top 65%' } });
    gsap.from('.talk__mail', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: talk, start: 'top 55%' } });
  }
  if ($('[data-giant]')) gsap.from('[data-giant]', { yPercent: 50, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: '[data-giant]', start: 'top 98%' } });
}

/* =========================================================
   Boot
   ========================================================= */
initMenu();
initNav();
initBoard();
initLoop();
if (reduce) fitRoad();

if (!reduce) {
  initSmoothScroll();
  const seq = initSeq();
  const ctx = gsap.context(() => {
    initReveals();
    initHeroScroll(seq);
    initStack();
    initServices();
    initRoad();
  });
  initLook();
  intro().then(() => ScrollTrigger.refresh());
  gsap.delayedCall(2.3, () => seq?.intro());
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
