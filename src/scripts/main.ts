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
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!menu.hidden && !(e.target as Element).closest('[data-nav]')) set(false); });
  const solid = () => nav?.classList.toggle('is-solid', scrollY > 40);
  solid();
  addEventListener('scroll', solid, { passive: true });
}

function initSlider() {
  const slider = $('[data-slider]');
  if (!slider) return;
  $$('[data-slide]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.slide);
      const card = slider.querySelector<HTMLElement>('li');
      const step = (card?.offsetWidth ?? 400) + 24;
      slider.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
    }),
  );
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
      v: 100, duration: 0.9, ease: 'power1.inOut',
      onUpdate: () => { counter.textContent = String(Math.round(n.v)); },
      onComplete: () => {
        gsap.to(pre, { yPercent: -100, duration: 0.5, ease: 'power3.inOut', onComplete: () => { pre.remove(); } });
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
initSlider();
initForm();

const ctx = gsap.context(() => {});
initNav(ctx);

if (!reduce) {
  initSmoothScroll();
  ctx.add(() => {
    initScrollAnimations();
    initMagneticAndCursor();
    initRoles();
    intro().then(() => ScrollTrigger.refresh());
  });
}

window.addEventListener('pagehide', () => {
  ctx.revert();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  lenis?.destroy();
});
