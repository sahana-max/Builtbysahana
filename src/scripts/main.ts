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
      tl.from('[data-hero-glow]', { opacity: 0, scale: 0.7, duration: 2.2 }, 0)
        .from('[data-hero-media]', { opacity: 0, scale: 1.08, filter: 'blur(14px)', duration: 2 }, 0.05)
        .from('[data-hero-line]', { yPercent: 115, duration: 1.5, stagger: 0.12 }, 0.15)
        .from('[data-hero-fade]', { y: 26, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.5)
        .from('.nav', { autoAlpha: 0, duration: 1 }, 0.4);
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
        gsap.to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, delay: 0.1, ease: 'expo.inOut', onComplete: () => { pre.style.display = 'none'; } });
        gsap.delayedCall(0.4, play);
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

/** Hero: photo drifts and dims, name lifts away; tool band speeds up with scroll. */
function initHeroScroll() {
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 } })
    .to('[data-hero-media]', { yPercent: 12, scale: 1.05, opacity: 0.35, ease: 'none' }, 0)
    .to('[data-hero-glow]', { yPercent: 20, opacity: 0.4, ease: 'none' }, 0)
    .to('.hero__name', { yPercent: -25, ease: 'none' }, 0);
  $$('[data-band]').forEach((t) => {
    const loop = gsap.to(t, { xPercent: -50, duration: 50, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      onUpdate: (st) => {
        gsap.to(loop, { timeScale: 1 + Math.min(4, Math.abs(st.getVelocity()) / 400), duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: 1, duration: 1 }); } });
      },
    });
  });
}

/** Reveals: masked words rise, blocks fade up, the big paragraph lights word by word. */
function initReveals() {
  $$<HTMLElement>('[data-split]').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 115, duration: 1.3, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });
  $$<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$<HTMLElement>('[data-words]').forEach((p) => {
    const text = (p.textContent ?? '').trim();
    p.setAttribute('aria-label', text);
    p.textContent = '';
    text.split(/\s+/).forEach((w, i) => {
      if (i) p.append(' ');
      const s = document.createElement('span');
      s.className = 'wd';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      p.append(s);
    });
    const spans = $$('.wd', p);
    ScrollTrigger.create({
      trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: (st) => {
        const k = Math.round(st.progress * spans.length);
        spans.forEach((s, i) => s.classList.toggle('on', i < k));
      },
    });
  });
  gsap.from('[data-tool]', { yPercent: 60, opacity: 0, duration: 1, stagger: 0.04, ease: 'expo.out', scrollTrigger: { trigger: '[data-tools]', start: 'top 85%' } });
  $$('.bar__fill').forEach((b) => gsap.from(b, { scaleX: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 94%' } }));
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  $$('[data-num]').forEach((n, i) => {
    gsap.from(n, { y: 50, opacity: 0, duration: 1.2, delay: i * 0.08, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 90%' } });
  });
  if ($('.about__photo img')) gsap.from('.about__photo img', { scale: 1.25, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.about__photo', start: 'top 85%' } });
  if ($('[data-giant]')) gsap.from('[data-giant]', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '[data-giant]', start: 'top 98%' } });
}

/** Expertise: a red line runs across the three steps, lighting each number. */
function initExpertise() {
  const wrap = $('[data-steps]');
  if (!wrap) return;
  const steps = $$('[data-step]', wrap);
  steps.forEach((s, i) => {
    gsap.from(s, { y: 60, opacity: 0, duration: 1.2, delay: i * 0.12, ease: 'expo.out', scrollTrigger: { trigger: wrap, start: 'top 82%' } });
    ScrollTrigger.create({ trigger: s, start: 'top 75%', once: true, onEnter: () => { gsap.delayedCall(0.25 + i * 0.35, () => s.classList.add('is-on')); } });
  });
  gsap.to('[data-steps-fill]', { scaleX: 1, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: wrap, start: 'top 75%' } });
}

/** Work: screenshots unveil with a clip and drift inside their frames. */
function initWork() {
  $$('[data-wcard]').forEach((c) => {
    gsap.from($('.wcard__shot', c), { clipPath: 'inset(18% 10% 18% 10% round 18px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 88%' } });
    gsap.from($('.wcard__body', c), { y: 40, opacity: 0, duration: 1.2, delay: 0.15, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 85%' } });
    const img = $('[data-parallax]', c);
    if (img) gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/** Experience rows: rise in and light their top rule. */
function initTimeline() {
  $$('[data-row]').forEach((row) => {
    gsap.from(row.children, { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 88%' } });
    ScrollTrigger.create({ trigger: row, start: 'top 60%', end: 'bottom 40%', onToggle: (st) => row.classList.toggle('is-on', st.isActive) });
  });
}

/* =========================================================
   Boot
   ========================================================= */
initMenu();
initForm();
initNav();

if (!reduce) {
  initSmoothScroll();
  const ctx = gsap.context(() => {
    initRoles();
    initReveals();
    initExpertise();
    initWork();
    initTimeline();
  });
  intro().then(() => { ctx.add(initHeroScroll); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
