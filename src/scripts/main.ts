import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

/* ---------- Works with or without motion ---------- */
function initMenu() {
  const btn = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const nav = $('[data-nav]');
  if (!btn || !menu) return;
  let open = false;
  const set = (next: boolean) => {
    open = next;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.toggleAttribute('inert', !open);
    nav?.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    if (open) lenis?.stop(); else lenis?.start();
  };
  btn.addEventListener('click', () => set(!open));
  // capture: close (and restart smooth scroll) before the anchor's own scroll handler runs
  menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches && open) set(false); });
  const solid = () => nav?.classList.toggle('is-solid', scrollY > 40);
  solid();
  addEventListener('scroll', solid, { passive: true });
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
    const action = form.dataset.action;
    if (!action) {
      const body = encodeURIComponent(`${data.get('message')}\n\n- ${data.get('name')} (${data.get('email')})`);
      location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Portfolio enquiry')}&body=${body}`;
      status.textContent = 'Opening your email app...';
      return;
    }
    status.textContent = 'Sending...';
    try {
      const res = await fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = 'Thanks! Your message is on its way. I will reply within one working day.';
    } catch {
      status.textContent = `Something went wrong. Please email me at ${form.dataset.email}.`;
    }
  });
}

/* ---------- Motion ---------- */
let lenis: Lenis | undefined;

function initNav(ctx: gsap.Context) {
  const nav = $('[data-nav]');
  const links = $$<HTMLAnchorElement>('[data-nav-link]');
  ctx.add(() => {
    links.forEach((a) => {
      const section = document.querySelector<HTMLElement>(a.getAttribute('href') ?? '');
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) {
            links.forEach((l) => { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
            a.classList.add('is-active');
            a.setAttribute('aria-current', 'true');
          } else {
            a.classList.remove('is-active');
            a.removeAttribute('aria-current');
          }
        },
      });
    });
    if (nav && !reduce) {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const hide = self.direction === 1 && self.scroll() > 200;
          gsap.to(nav, { yPercent: hide ? -160 : 0, duration: 0.35, ease: 'power2.out', overwrite: true });
        },
      });
    }
  });
}

function initSmoothScroll() {
  if (reduce) return;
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
      lenis?.scrollTo(target, { offset: 0, duration: 1.1 });
      history.replaceState(null, '', id);
    }),
  );
}

function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const bar = $('[data-preloader-bar]');
    const heroLines = $$('[data-hero-line]');
    const fades = $$('[data-hero-fade]');
    const media = $('[data-hero-media]');
    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: resolve });
      tl.from(heroLines, { yPercent: 115, duration: 0.9, stagger: 0.12 })
        .from(fades, { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=0.5');
      if (media) tl.from(media, { scale: 0.9, opacity: 0, duration: 1 }, 0.1);
    };
    if (!pre || !counter) return play();
    const n = { v: 0 };
    gsap.to(n, {
      v: 100, duration: 1.6, ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(n.v));
        if (bar) bar.style.transform = `scaleX(${n.v / 100})`;
      },
      onComplete: () => {
        gsap.to(pre, { yPercent: -100, borderBottomLeftRadius: '50% 16vh', borderBottomRightRadius: '50% 16vh', duration: 0.9, delay: 0.15, ease: 'power4.inOut', onComplete: () => { pre.remove(); } });
        play();
      },
    });
  });
}

function initRoles() {
  const items = $$('.role-item');
  if (items.length < 2) return;
  gsap.set(items, { opacity: 0, yPercent: 60 });
  gsap.set(items[0], { opacity: 1, yPercent: 0 });
  let i = 0;
  const swap = () => {
    const cur = items[i];
    i = (i + 1) % items.length;
    const next = items[i];
    gsap.timeline()
      .to(cur, { opacity: 0, yPercent: -60, duration: 0.4, ease: 'power2.in' })
      .set(cur, { yPercent: 60 })
      .to(next, { opacity: 1, yPercent: 0, duration: 0.5, ease: 'power3.out' }, '<0.1')
      .add(() => { items.forEach((el, k) => el.setAttribute('aria-hidden', k === i ? 'false' : 'true')); }, '<');
  };
  gsap.delayedCall(0, () => gsap.to({}, { duration: 2.6, repeat: -1, onRepeat: swap }));
}

function initScrollAnimations() {
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  $$('[data-stagger]').forEach((group) => {
    gsap.from(Array.from(group.children), { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: group, start: 'top 88%', once: true } });
  });
  $$('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US'); }, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  $$('.bar__fill').forEach((bar) => {
    gsap.from(bar, { scaleX: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: bar, start: 'top 92%', once: true } });
  });
  const tl = $('[data-timeline]');
  const line = $('.path__line');
  if (tl && line) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1100px)', () => {
      gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: true } });
    });
    mm.add('(max-width: 1099px)', () => {
      gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 70%', scrub: true } });
    });
  }
  const track = $('.marquee__track');
  if (track) {
    gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    gsap.to(track, { x: '-=120', ease: 'none', scrollTrigger: { trigger: track, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  }
}

/* ---------- Modern motion layer ---------- */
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

function initModernEffects() {
  // Scroll progress bar
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Word-by-word heading reveals (replaces the plain fade on section titles)
  $$('.section h2').forEach((h) => {
    if (h.closest('.hero') || h.dataset.split) return;
    h.dataset.split = '1';
    h.removeAttribute('data-reveal');
    const words = splitWords(h);
    gsap.from(words, { yPercent: 115, rotate: 5, duration: 0.95, stagger: 0.06, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
  });

  // Photo clip reveal with a settling zoom
  $$('.services__photo').forEach((box) => {
    box.removeAttribute('data-reveal');
    const img = $('img', box);
    gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
    if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
  });

  // 3D tilt on cards (mouse only)
  if (finePointer) {
    $$('.service, .case').forEach((el) => {
      el.setAttribute('data-tilt', '');
      gsap.set(el, { transformPerspective: 900 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      el.addEventListener('mouseleave', () => { rx(0); ry(0); });
    });
  }
}

function initHeroMotion() {
  const hero = $('.hero');
  if (!hero) return;
  gsap.matchMedia().add('(min-width: 1100px)', () => {
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('.hero__media', { y: -20, scale: 1.03, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__card--a', { yPercent: -28, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__card--b', { yPercent: -16, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__card--c', { yPercent: -40, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__seal', { yPercent: -60, rotate: 90, ease: 'none', scrollTrigger: st });
    const masks = $$('.hero__title .line-mask');
    if (masks[0]) gsap.to(masks[0], { x: -110, ease: 'none', scrollTrigger: st });
    if (masks[1]) gsap.to(masks[1], { x: 110, ease: 'none', scrollTrigger: st });
  });
  // Gentle idle float on the info cards
  $$('.hero__card').forEach((c, i) => {
    gsap.to(c, { y: i % 2 ? -9 : 9, duration: 2.6 + i * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
}

function initMagneticAndCursor() {
  if (!finePointer) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
  const cursor = $('.cursor');
  if (!cursor) return;
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
  window.addEventListener('mousemove', (e) => { gsap.set(cursor, { opacity: 1 }); cx(e.clientX); cy(e.clientY); }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const hot = (e.target as Element).closest('a, button, input, textarea, [tabindex]');
    gsap.to(cursor, { scale: hot ? 1.8 : 1, duration: 0.25 });
  });
  document.addEventListener('mouseleave', () => gsap.set(cursor, { opacity: 0 }));
}

/* ---------- Boot ---------- */
initMenu();
initForm();

const ctx = gsap.context(() => {});
initNav(ctx);

if (!reduce) {
  initSmoothScroll();
  ctx.add(() => {
    initModernEffects();
    initScrollAnimations();
    initMagneticAndCursor();
    initRoles();
    intro().then(() => { ctx.add(initHeroMotion); ScrollTrigger.refresh(); });
  });
}

window.addEventListener('pagehide', () => {
  ctx.revert();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  lenis?.destroy();
});
