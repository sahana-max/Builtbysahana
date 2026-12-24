import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

/** Work rope: buttons and mouse drag (works with or without motion). */
function initCarousel() {
  const track = $('[data-work-track]');
  const prev = $<HTMLButtonElement>('[data-work-prev]');
  const next = $<HTMLButtonElement>('[data-work-next]');
  if (!track) return;
  const step = () => (track.querySelector<HTMLElement>('[data-hang]')?.offsetWidth ?? 360) + 32;
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth - 4;
    if (prev) prev.disabled = track.scrollLeft <= 4;
    if (next) next.disabled = track.scrollLeft >= max;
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
const desktop = () => matchMedia('(min-width: 900px)').matches;

function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: resolve });
      tl.from('[data-ch]', { yPercent: 110, opacity: 0, duration: 1.2, stagger: 0.045 }, 0)
        .from('[data-hero-photo]', { yPercent: 30, opacity: 0, duration: 1.4 }, 0.1)
        .from('.hero__halo', { scale: 0.3, opacity: 0, duration: 1.6 }, 0.15)
        .from('[data-hero-fade]', { y: 30, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.45)
        .from('.nav', { autoAlpha: 0, duration: 1 }, 0.4);
    };
    if (!pre || !counter) return play();
    const fill = $('[data-pre-fill]');
    const tool = $('[data-pre-tool]');
    const names = (tool?.dataset.tools ?? '').split('|').filter(Boolean);
    const cols = $$('.pre__cols i', pre);
    gsap.from('[data-pre-photo]', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.2 });
    const n = { v: 0 };
    gsap.to(n, {
      v: 100, duration: 2.2, ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(n.v));
        if (fill) fill.style.clipPath = `inset(${100 - n.v}% 0 0 0)`;
        if (tool && names.length) tool.textContent = names[Math.min(names.length - 1, Math.floor((n.v / 100) * names.length))];
      },
      onComplete: () => {
        gsap.timeline()
          .to(cols, { scaleY: 1, duration: 0.6, stagger: 0.06, ease: 'power3.inOut' })
          .set(['.pre__name', '.pre__photo', '.pre__tool', '.pre__count'], { autoAlpha: 0 })
          .set(pre, { backgroundColor: 'transparent' })
          .add(play, '+=0.05')
          .to(cols, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.7, stagger: 0.06, ease: 'power3.inOut' }, '<')
          .add(() => { pre.style.display = 'none'; });
      },
    });
  });
}

/** Hero: letters drift apart while a yellow circle swells out of the photo and fills the screen. */
function initHeroScroll() {
  const chars = $$('[data-ch]');
  const mid = (chars.length - 1) / 2;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: '+=110%', pin: true, scrub: 0.8, anticipatePin: 1, refreshPriority: 1 } });
    tl.to(chars, { x: (i) => (i - mid) * innerWidth * 0.022, ease: 'none', duration: 1 }, 0)
      .to('[data-hero-fade]', { opacity: 0, y: -30, ease: 'none', duration: 0.5 }, 0)
      .to('[data-hero-photo]', { scale: 0.9, ease: 'none', duration: 0.6 }, 0)
      .to('[data-hero-circle]', { scale: 1, ease: 'power2.in', duration: 0.75 }, 0.25);
  });
  mm.add('(max-width: 899px)', () => {
    gsap.to('[data-hero-photo]', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true } });
  });
}

/** Statement: words fly in from scattered spots and settle into the sentence. */
function initStatement() {
  const sec = $('[data-statement]');
  if (!sec) return;
  const words = $$('[data-sw]', sec);
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const from = words.map((_, i) => ({ x: rnd(-38, 38) * (innerWidth / 100), y: rnd(-30, 30) * (innerHeight / 100), r: rnd(-25, 25), s: i % 3 ? 0.7 : 1.3 }));
  const tl = gsap.timeline({ scrollTrigger: desktop()
    ? { trigger: sec, start: 'top top', end: '+=90%', pin: true, scrub: 0.8 }
    : { trigger: sec, start: 'top 85%', end: 'center 55%', scrub: 0.8 } });
  words.forEach((w, i) => {
    tl.fromTo(w, { x: from[i].x, y: from[i].y, rotate: from[i].r, scale: from[i].s, opacity: 0.12 }, { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 1 }, i * 0.04);
  });
}

/** Two marquee rows slide opposite ways as you scroll and keep drifting on their own. */
function initMarquee() {
  $$('[data-marquee]').forEach((row) => {
    const dir = row.dataset.marquee === '1' ? 1 : -1;
    const loop = gsap.fromTo(row, { xPercent: dir > 0 ? -50 : 0 }, { xPercent: dir > 0 ? 0 : -50, duration: 60, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: row, start: 'top bottom', end: 'bottom top',
      onUpdate: (st) => {
        const v = st.getVelocity() / 300;
        gsap.to(loop, { timeScale: (st.direction || 1) * Math.max(1, Math.min(8, 1 + Math.abs(v))), duration: 0.25, overwrite: true });
      },
    });
  });
}

/** About badge: drops in on its strap, then sways and reacts to scroll speed. */
function initBadge() {
  const badge = $('[data-badge]');
  if (!badge) return;
  gsap.from(badge, { y: -420, rotate: 14, duration: 1.8, ease: 'elastic.out(1, 0.45)', scrollTrigger: { trigger: badge, start: 'top 85%' } });
  const sway = gsap.to(badge, { rotate: 3, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
  gsap.set(badge, { rotate: -3 });
  ScrollTrigger.create({ trigger: badge, start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? sway.play() : sway.pause()) });
  const tilt = gsap.quickTo($('.badge__card', badge), 'rotate', { duration: 0.8, ease: 'elastic.out(1, 0.35)' });
  ScrollTrigger.create({ trigger: badge, start: 'top bottom', end: 'bottom top', onUpdate: (st) => { tilt(Math.max(-12, Math.min(12, st.getVelocity() / -150))); gsap.delayedCall(0.15, () => tilt(0)); } });
}

/** Services: pinned; the orbit turns, the active bubble and copy swap, the backdrop changes tone. */
function initServices() {
  const sec = $('[data-svc]');
  const pin = $('[data-svc-pin]');
  const ring = $('[data-orbit]');
  if (!sec || !pin || !ring) return;
  const panels = $$('[data-svc-panel]', sec);
  const actives = $$('.orbit__aic', sec);
  const n = panels.length;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    sec.classList.add('is-live');
    let cur = -1;
    const show = (k: number) => {
      if (k === cur) return;
      cur = k;
      panels.forEach((p, i) => { p.classList.toggle('is-active', i === k); p.toggleAttribute('inert', i !== k); });
      actives.forEach((a, i) => a.classList.toggle('is-active', i === k));
      sec.dataset.tone = String(k);
    };
    show(0);
    ScrollTrigger.create({
      trigger: pin, start: 'top top', end: () => `+=${n * innerHeight * 0.8}`, pin: true, scrub: true, invalidateOnRefresh: true,
      onUpdate: (s) => {
        ring.style.setProperty('--rot', `${s.progress * -240}deg`);
        show(Math.min(n - 1, Math.floor(s.progress * n * 0.9999)));
      },
    });
    return () => { sec.classList.remove('is-live'); panels.forEach((p) => p.removeAttribute('inert')); delete sec.dataset.tone; };
  });
  mm.add('(max-width: 1023px)', () => {
    const o = { r: 0 };
    gsap.to(o, { r: -360, duration: 40, ease: 'none', repeat: -1, onUpdate: () => ring.style.setProperty('--rot', `${o.r}deg`) });
    panels.forEach((p) => gsap.from(p, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 90%' } }));
  });
  gsap.from('[data-orbit-ic]', { scale: 0, duration: 0.9, stagger: 0.07, ease: 'back.out(2)', scrollTrigger: { trigger: '.orbit', start: 'top 80%' } });
}

/** Work: cards drop onto the rope; scrolling the rope makes them swing and the rope bounce. */
function initWork() {
  const track = $('[data-work-track]');
  const rope = $<SVGPathElement>('[data-rope]');
  if (!track) return;
  const cards = $$('[data-hang]', track);
  gsap.from(cards, { y: -160, rotate: (i) => (i % 2 ? 10 : -10), opacity: 0, duration: 1.6, stagger: 0.1, ease: 'elastic.out(1, 0.5)', scrollTrigger: { trigger: track, start: 'top 80%' } });
  const swings = cards.map((c) => gsap.quickTo(c, 'rotate', { duration: 1.2, ease: 'elastic.out(1.1, 0.3)' }));
  const sag = { v: 110 };
  const draw = () => rope?.setAttribute('d', `M0,40 Q720,${sag.v} 1440,40`);
  let last = track.scrollLeft;
  let settle: gsap.core.Tween | undefined;
  track.addEventListener('scroll', () => {
    const dv = track.scrollLeft - last;
    last = track.scrollLeft;
    const tilt = Math.max(-9, Math.min(9, dv * -0.6));
    swings.forEach((s) => s(tilt));
    sag.v = 110 + Math.min(30, Math.abs(dv) * 1.5);
    draw();
    settle?.kill();
    settle = gsap.to(sag, { v: 110, duration: 1.4, ease: 'elastic.out(1, 0.3)', onUpdate: draw, delay: 0.05 });
    gsap.delayedCall(0.12, () => swings.forEach((s) => s(0)));
  }, { passive: true });
}

/** Experience: each year fills in as it passes, the rail grows, dots light up. */
function initYears() {
  gsap.to('[data-years-fill]', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.years__list', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
  $$('[data-yr]').forEach((row) => {
    gsap.fromTo($('[data-yr-fill]', row), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: row, start: 'top 82%', end: 'top 42%', scrub: 0.6 } });
    gsap.from($('.yr__info', row), { x: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 85%' } });
    ScrollTrigger.create({ trigger: row, start: 'top 60%', end: 'max', onToggle: (st) => row.classList.toggle('is-on', st.isActive) });
  });
}

/** Reveals: masked words rise, blocks fade up, numbers count and slide in from their side. */
function initReveals() {
  $$<HTMLElement>('[data-split]').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 115, duration: 1.2, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.from('[data-tool]', { y: 30, opacity: 0, scale: 0.8, duration: 0.8, stagger: 0.035, ease: 'back.out(2)', scrollTrigger: { trigger: '[data-tools]', start: 'top 88%' } });
  $$('.bar__fill').forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 94%' } }));
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  $$('[data-dn]').forEach((d) => {
    gsap.from(d, { x: d.classList.contains('dn--r') ? 140 : -140, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: d, start: 'top 88%' } });
  });
  if ($('[data-giant]')) gsap.from('[data-giant]', { yPercent: 50, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '[data-giant]', start: 'top 98%' } });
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
    initStatement();
    initMarquee();
    initReveals();
    initBadge();
    initServices();
    initWork();
    initYears();
  });
  intro().then(() => { ctx.add(initHeroScroll); ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
