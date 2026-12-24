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
    lastY = y;
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();
}

/** Work carousel: buttons, drag to scroll (works without motion too). */
function initCarousel() {
  const track = $('[data-work-track]');
  const prev = $<HTMLButtonElement>('[data-work-prev]');
  const next = $<HTMLButtonElement>('[data-work-next]');
  if (!track) return;
  const step = () => (track.querySelector<HTMLElement>('[data-wcard]')?.offsetWidth ?? 360) + 32;
  const idx = $('[data-work-idx]');
  const bar = $('[data-work-bar]');
  const total = track.querySelectorAll('[data-wcard]').length;
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth - 4;
    if (prev) prev.disabled = track.scrollLeft <= 4;
    if (next) next.disabled = track.scrollLeft >= max;
    const p = max > 0 ? Math.min(1, track.scrollLeft / max) : 1;
    const k = track.scrollLeft >= max ? total - 1 : Math.min(total - 1, Math.round(track.scrollLeft / step()));
    if (idx) idx.textContent = String(k + 1).padStart(2, '0');
    if (bar) bar.style.transform = `scaleX(${Math.max(1 / total, p)})`;
  };
  prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
  let down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('is-drag'); }
    if (moved) track.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) {
      track.classList.remove('is-drag');
      const s = step();
      track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
    }
  });
}

/* =========================================================
   Motion
   ========================================================= */
function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const bar = $('[data-preloader-bar]');
    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: resolve });
      tl.from('[data-hero-line]', { yPercent: 110, duration: 1.4, stagger: 0.12 }, 0)
        .from('[data-hero-disc]', { scale: 0.4, opacity: 0, duration: 1.6 }, 0.1)
        .from('.hero__arch', { scaleY: 0.6, transformOrigin: '50% 100%', opacity: 0, duration: 1.6 }, 0.15)
        .from('.hero .dots, .hero .squiggle', { scale: 0, opacity: 0, duration: 1, stagger: 0.1, ease: 'back.out(2)' }, 0.6)
        .from('.hero__photo', { yPercent: 14, opacity: 0, duration: 1.4 }, 0.3)
        .from('[data-hero-fade]', { y: 26, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.45)
        .from('.nav', { y: -24, autoAlpha: 0, duration: 1 }, 0.3);
    };
    if (!pre || !counter) return play();
    const n = { v: 0 };
    gsap.to(n, {
      v: 100, duration: 1.2, ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(n.v));
        if (bar) bar.style.transform = `scaleX(${n.v / 100})`;
      },
      onComplete: () => {
        gsap.to(pre, { yPercent: -100, duration: 1, delay: 0.1, ease: 'expo.inOut', onComplete: () => { pre.remove(); } });
        gsap.delayedCall(0.35, play);
      },
    });
  });
}

function initRoles() {
  const items = $$('.role-item');
  if (items.length < 2) return;
  gsap.set(items, { opacity: 0, yPercent: 100 });
  gsap.set(items[0], { opacity: 1, yPercent: 0 });
  let i = 0;
  const swap = () => {
    const cur = items[i];
    i = (i + 1) % items.length;
    const next = items[i];
    gsap.timeline()
      .to(cur, { opacity: 0, yPercent: -100, duration: 0.5, ease: 'power3.in' })
      .set(cur, { yPercent: 100 })
      .to(next, { opacity: 1, yPercent: 0, duration: 0.7, ease: 'expo.out' }, '<0.2')
      .add(() => { items.forEach((el, k) => el.setAttribute('aria-hidden', k === i ? 'false' : 'true')); }, '<');
  };
  gsap.to({}, { duration: 2.8, repeat: -1, onRepeat: swap });
}

function initHeroScroll() {
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } })
    .to('[data-hero-disc]', { scale: 1.15, yPercent: 10, ease: 'none' }, 0)
    .to('.hero__photo', { yPercent: 6, ease: 'none' }, 0)
    .to('.hero__name', { yPercent: -30, opacity: 0.4, ease: 'none' }, 0);
  $$('[data-band]').forEach((t) => gsap.to(t, { xPercent: -50, duration: 45, ease: 'none', repeat: -1 }));
}

/** Soft reveals: words rise, blocks fade up, numbers count. */
function initReveals() {
  $$<HTMLElement>('[data-split]').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 110, duration: 1.2, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.from('[data-tool]', { y: 24, opacity: 0, duration: 0.8, stagger: 0.035, ease: 'expo.out', scrollTrigger: { trigger: '[data-tools]', start: 'top 88%' } });
  $$('.bar__fill').forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 94%' } }));
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  $$('[data-num]').forEach((n, i) => {
    gsap.from(n, { y: 40, opacity: 0, duration: 1.2, delay: i * 0.08, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } });
    gsap.from($('.num__line', n), { scaleX: 0, duration: 1.4, delay: i * 0.08, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } });
  });
  $$<HTMLElement>('.hl').forEach((h) => {
    h.style.setProperty('--hl', '0');
    ScrollTrigger.create({ trigger: h, start: 'top 85%', once: true, onEnter: () => gsap.delayedCall(0.5, () => h.style.setProperty('--hl', '1')) });
  });
}

/** About portrait: soft parallax, stat chips float. */
function initPortrait() {
  const p = $('[data-portrait]');
  if (!p) return;
  gsap.from($('.portrait__frame', p), { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 80%' } });
  gsap.from($('.portrait__shape', p), { x: 40, y: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 80%' } });
  $$('[data-float]', p).forEach((c, i) => {
    gsap.from(c, { scale: 0.6, opacity: 0, duration: 1, delay: 0.5 + i * 0.15, ease: 'back.out(1.8)', scrollTrigger: { trigger: p, start: 'top 80%' } });
    gsap.to(c, { yPercent: i ? 14 : -14, duration: 2.8 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  gsap.to($('.portrait__shape', p), { yPercent: -8, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: 1 } });
}

/** Core expertise: pinned; tabs fill as you scroll and the card deck shuffles forward. */
function initExpertise() {
  const sec = $('[data-exp]');
  const pin = $('[data-exp-pin]');
  if (!sec || !pin) return;
  const cards = $$('[data-xp]', sec);
  const tabs = $$('[data-xp-tab]', sec);
  const bars = $$('[data-xp-bar]', sec);
  const n = cards.length;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    sec.classList.add('is-live');
    let cur = -1;
    const show = (k: number) => {
      if (k === cur) return;
      cur = k;
      cards.forEach((c, i) => {
        c.classList.toggle('is-active', i === k);
        c.classList.toggle('is-next', i === k + 1);
        c.classList.toggle('is-next2', i === k + 2);
        c.classList.toggle('is-prev', i < k);
        c.toggleAttribute('inert', i !== k);
      });
      tabs.forEach((t, i) => t.classList.toggle('is-active', i === k));
    };
    show(0);
    const st = ScrollTrigger.create({
      trigger: pin, start: 'top top', end: () => `+=${n * innerHeight * 0.7}`, pin: true, invalidateOnRefresh: true,
      onUpdate: (s) => {
        const p = s.progress * n;
        show(Math.min(n - 1, Math.floor(p * 0.9999)));
        bars.forEach((b, i) => gsap.set(b, { scaleX: Math.max(0, Math.min(1, p - i)) }));
      },
    });
    tabs.forEach((t, i) => {
      t.style.cursor = 'pointer';
      t.addEventListener('click', () => lenis?.scrollTo(st.start + (st.end - st.start) * ((i + 0.5) / n), { duration: 1.2 }));
    });
    return () => {
      sec.classList.remove('is-live');
      cards.forEach((c) => { c.removeAttribute('inert'); c.classList.remove('is-next', 'is-next2', 'is-prev'); });
    };
  });
  mm.add('(max-width: 1023px)', () => {
    cards.forEach((c) => gsap.from(c, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%' } }));
  });
}

/** Work: cards rise in a cascade. */
function initWork() {
  gsap.from('[data-wcard]', { y: 80, opacity: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.work__rail', start: 'top 82%' } });
}

/** Experience: the line fills and cards slide in from their side. */
function initTimeline() {
  const tl = $('[data-tl]');
  if (!tl) return;
  gsap.to('[data-tl-fill]', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
  const wide = matchMedia('(min-width: 960px)').matches;
  $$('[data-tl-row]', tl).forEach((row, i) => {
    ScrollTrigger.create({ trigger: row, start: 'top 65%', end: 'max', onToggle: (st) => row.classList.toggle('is-on', st.isActive) });
    gsap.from($('.tl__card', row), { x: wide ? (i % 2 ? 70 : -70) : 0, y: wide ? 0 : 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 85%' } });
  });
}

/* =========================================================
   Boot
   ========================================================= */
initMenu();
initForm();
initNav();
initCarousel();

if (!reduce) {
  initSmoothScroll();
  const ctx = gsap.context(() => {
    initRoles();
    initReveals();
    initPortrait();
    initExpertise();
    initWork();
    initTimeline();
  });
  intro().then(() => { ctx.add(initHeroScroll); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
