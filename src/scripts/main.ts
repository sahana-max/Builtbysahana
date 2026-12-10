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

/** Ticks each "#0x" section tag when it scrolls into view (Intersection Observer). */
function initTags() {
  const tags = $$('[data-tag]');
  if (reduce || !('IntersectionObserver' in window)) { tags.forEach((t) => t.classList.add('is-ticked')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-ticked'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -15% 0px' });
  tags.forEach((t) => io.observe(t));
}

/** Active nav link, sliding pill, and "x/6 resolved" progress ring. */
function initNav() {
  const links = $$<HTMLAnchorElement>('[data-nav-link]');
  const pill = $('[data-nav-pill]');
  const ul = $('[data-nav-links]');
  const ring = $<SVGCircleElement>('[data-progress-ring]');
  const count = $('[data-progress-count]');
  const sections = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute('href') ?? '')).filter(Boolean) as HTMLElement[];
  const C = 94.25;
  let raf = 0;
  const movePill = (a?: HTMLAnchorElement) => {
    if (!pill || !ul) return;
    if (!a) { pill.style.opacity = '0'; return; }
    pill.style.opacity = '1';
    pill.style.width = `${a.offsetWidth}px`;
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const update = () => {
    raf = 0;
    const line = innerHeight * 0.5;
    let active = -1;
    let passed = 0;
    sections.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top < line) { active = i; }
      if (r.bottom < line) passed = i + 1;
    });
    const sec = sections[active];
    if (sec && sec.getBoundingClientRect().bottom < line) active = -1;
    links.forEach((l, i) => {
      const on = i === active;
      l.classList.toggle('is-active', on);
      if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    movePill(links[active]);
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    if (ring) ring.style.strokeDashoffset = String(C * (1 - p));
    if (count) count.textContent = String(Math.max(passed, active + 1, 0));
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  update();
}

/** Pointer drag for stickers/tools, kept inside their container. */
function initDrag(selector: string, boundsSel: string) {
  $$(selector).forEach((el) => {
    const bounds = el.closest<HTMLElement>(boundsSel);
    let sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !finePointer && e.pointerType === 'touch' && !el.matches('[data-sticker], [data-drag]')) return;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-dragging');
      sx = e.clientX; sy = e.clientY;
      ox = Number(gsap.getProperty(el, 'x')); oy = Number(gsap.getProperty(el, 'y'));
      moved = false;
      gsap.to(el, { scale: 1.08, rotation: '+=0', duration: 0.2 });
    });
    el.addEventListener('pointermove', (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      let nx = ox + e.clientX - sx;
      let ny = oy + e.clientY - sy;
      if (bounds) {
        const b = bounds.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const cx = Number(gsap.getProperty(el, 'x')), cy = Number(gsap.getProperty(el, 'y'));
        const baseL = r.left - cx, baseT = r.top - cy;
        nx = Math.min(Math.max(nx, b.left - baseL - 20), b.right - baseL - r.width + 20);
        ny = Math.min(Math.max(ny, b.top - baseT - 20), b.bottom - baseT - r.height + 20);
      }
      moved = true;
      gsap.set(el, { x: nx, y: ny, rotation: gsap.utils.clamp(-14, 14, (e.clientX - sx) * 0.05) });
    });
    const end = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId);
      el.classList.remove('is-dragging');
      gsap.to(el, { scale: 1, rotation: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
      if (!moved) gsap.fromTo(el, { rotation: -10 }, { rotation: 0, duration: 0.8, ease: 'elastic.out(1, 0.3)' });
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });
}

/* =========================================================
   Motion
   ========================================================= */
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
      lenis?.scrollTo(target, { offset: id === '#top' ? 0 : -10, duration: 1.2 });
      history.replaceState(null, '', id);
    }),
  );
}

function intro(): Promise<void> {
  return new Promise((resolve) => {
    const pre = $('.preloader');
    const counter = $('[data-preloader-count]');
    const bar = $('[data-preloader-bar]');
    const play = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: resolve });
      tl.from('[data-hero-line]', { yPercent: 115, rotate: 4, duration: 1, stagger: 0.12, ease: 'power4.out' })
        .from('[data-hero-fade]', { y: 26, opacity: 0, duration: 0.7, stagger: 0.07 }, '-=0.6')
        .from('.hero__arch', { scaleY: 0, transformOrigin: '50% 100%', duration: 1, ease: 'power4.out' }, 0.1)
        .from('.hero__media img', { y: 60, opacity: 0, duration: 1.1 }, 0.3)
        .from('[data-sticker]', { scale: 0, rotation: () => gsap.utils.random(-40, 40), duration: 0.7, stagger: 0.06, ease: 'back.out(2)' }, 0.6);
    };
    if (!pre || !counter) return play();
    const n = { v: 0 };
    gsap.to(n, {
      v: 100, duration: 1.4, ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(n.v));
        if (bar) bar.style.transform = `scaleX(${n.v / 100})`;
      },
      onComplete: () => {
        gsap.to(pre, { yPercent: -100, borderBottomLeftRadius: '50% 16vh', borderBottomRightRadius: '50% 16vh', duration: 0.9, delay: 0.1, ease: 'power4.inOut', onComplete: () => { pre.remove(); } });
        play();
      },
    });
  });
}

function initRoles() {
  const items = $$('.role-item');
  if (items.length < 2) return;
  gsap.set(items, { opacity: 0, yPercent: 80 });
  gsap.set(items[0], { opacity: 1, yPercent: 0 });
  let i = 0;
  const swap = () => {
    const cur = items[i];
    i = (i + 1) % items.length;
    const next = items[i];
    gsap.timeline()
      .to(cur, { opacity: 0, yPercent: -80, duration: 0.4, ease: 'power2.in' })
      .set(cur, { yPercent: 80 })
      .to(next, { opacity: 1, yPercent: 0, duration: 0.5, ease: 'back.out(1.6)' }, '<0.1')
      .add(() => { items.forEach((el, k) => el.setAttribute('aria-hidden', k === i ? 'false' : 'true')); }, '<');
  };
  gsap.to({}, { duration: 2.6, repeat: -1, onRepeat: swap });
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

function initReveals() {
  // Word-by-word heading reveals
  $$('.section h2').forEach((h) => {
    const words = splitWords(h);
    gsap.from(words, { yPercent: 120, rotate: 6, duration: 1, stagger: 0.05, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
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
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US'); }, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  $$('.bar__fill').forEach((bar) => {
    gsap.from(bar, { scaleX: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: bar, start: 'top 94%', once: true } });
  });
  const ribbon = $('[data-ribbon]');
  if (ribbon) {
    gsap.to(ribbon, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  }
}

function initHeroMotion() {
  const hero = $('.hero');
  if (!hero) return;
  // Stickers bob gently (yPercent, so dragging x/y never fights it)
  $$('[data-sticker]').forEach((s, i) => {
    gsap.to(s, { yPercent: i % 2 ? -22 : 22, duration: 2.2 + (i % 4) * 0.45, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.15 });
  });
  gsap.matchMedia().add('(min-width: 1100px)', () => {
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('.hero__media', { yPercent: -8, ease: 'none', scrollTrigger: st });
    gsap.to('.stickers', { yPercent: -18, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__title .line-mask:first-child .line', { xPercent: -8, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__title .line-mask:nth-child(2) .line', { xPercent: 6, ease: 'none', scrollTrigger: st });
    gsap.to('.blob', { yPercent: (i) => (i % 2 ? 30 : -30), ease: 'none', scrollTrigger: st });
    // Mouse parallax on the photo + stickers
    if (finePointer) {
      const mx = gsap.quickTo('.hero__media', 'x', { duration: 1, ease: 'power3' });
      const sx = gsap.quickTo('.stickers', 'x', { duration: 1.2, ease: 'power3' });
      const onMove = (e: MouseEvent) => { const d = e.clientX / innerWidth - 0.5; mx(d * -18); sx(d * 26); };
      hero.addEventListener('mousemove', onMove);
      return () => hero.removeEventListener('mousemove', onMove);
    }
  });
}

function initAbout() {
  const sheet = $('.file__sheet');
  if (sheet) gsap.from(sheet, { y: 80, rotate: -3, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: sheet, start: 'top 85%', once: true } });
  const pol = $('[data-polaroid]');
  if (pol) gsap.from(pol, { y: -120, rotate: 30, opacity: 0, duration: 1.2, ease: 'back.out(1.4)', scrollTrigger: { trigger: pol, start: 'top 90%', once: true } });
  const stamp = $('[data-stamp]');
  if (stamp) gsap.from(stamp, { scale: 2.6, opacity: 0, duration: 0.5, ease: 'power4.in', scrollTrigger: { trigger: stamp, start: 'top 85%', once: true } });
  $$('.about__bubbles .sticker').forEach((b, i) => {
    gsap.from(b, { scale: 0, rotation: i % 2 ? 30 : -30, duration: 0.7, ease: 'back.out(2.2)', delay: i * 0.08, scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
    gsap.to(b, { y: i % 2 ? -7 : 7, duration: 2 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
}

function initServices() {
  const cards = $$('[data-svc]');
  gsap.matchMedia().add('(min-width: 1000px)', () => {
    cards.forEach((li, i) => {
      const next = cards[i + 1];
      const card = $('.svc__card', li);
      if (!card || !next) return;
      gsap.to(card, { scale: 0.92, rotate: i % 2 ? 1.5 : -1.5, filter: 'brightness(.9)', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true } });
    });
  });
  gsap.matchMedia().add('(max-width: 999px)', () => {
    cards.forEach((li) => gsap.from(li, { y: 60, opacity: 0, rotate: -2, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%', once: true } }));
  });
}

function initBoard() {
  const tools = $$('[data-drag]');
  if (!tools.length) return;
  gsap.from(tools, { y: -160, opacity: 0, rotation: () => gsap.utils.random(-50, 50), duration: 1, ease: 'bounce.out', stagger: 0.06, scrollTrigger: { trigger: '[data-board]', start: 'top 75%', once: true } });
}

function initRoad() {
  const road = $('[data-road]');
  const fill = $('[data-road-fill]');
  const dot = $('[data-road-dot]');
  if (!road || !fill) return;
  gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: road, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } });
  if (dot) gsap.fromTo(dot, { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { trigger: road, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } });
  $$('[data-stop]').forEach((stop) => {
    const card = $('.stop__card', stop);
    const right = stop.classList.contains('stop--right');
    ScrollTrigger.create({ trigger: stop, start: 'top 60%', onEnter: () => stop.classList.add('is-reached'), onLeaveBack: () => stop.classList.remove('is-reached') });
    if (card) gsap.from(card, { x: right ? 80 : -80, opacity: 0, rotate: right ? 4 : -4, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: stop, start: 'top 85%', once: true } });
  });
}

function initWork() {
  const work = $('[data-work]');
  const pin = $('[data-work-pin]');
  const track = $('[data-work-track]');
  const viewport = $('[data-work-viewport]');
  const bar = $('[data-work-bar]');
  if (!work || !pin || !track || !viewport) return;
  gsap.matchMedia().add('(min-width: 900px)', () => {
    work.classList.add('is-pinned');
    const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; } },
    });
    // Cards swing in as they enter the viewport horizontally
    $$('.proj__card', track).forEach((c) => {
      gsap.from(c, { y: 70, rotation: 7, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left right', end: 'left 55%', scrub: true } });
    });
    return () => work.classList.remove('is-pinned');
  });
  gsap.matchMedia().add('(max-width: 899px)', () => {
    const onScroll = () => { if (bar) { const m = viewport.scrollWidth - viewport.clientWidth; bar.style.transform = `scaleX(${m > 0 ? viewport.scrollLeft / m : 0})`; } };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    return () => viewport.removeEventListener('scroll', onScroll);
  });
}

function initNumbers() {
  const nums = $$('[data-num]');
  if (!nums.length) return;
  gsap.from(nums, { y: 120, rotate: (i) => (i % 2 ? 10 : -10), opacity: 0, duration: 1, ease: 'back.out(1.4)', stagger: 0.12, scrollTrigger: { trigger: '.numbers__grid', start: 'top 85%', once: true } });
}

function initContact() {
  const path = $<SVGPathElement>('.contact__swash [data-draw]');
  if (path) {
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', scrollTrigger: { trigger: path, start: 'top 90%', once: true } });
  }
  const form = $('.form');
  if (form) gsap.from(form, { y: 80, rotate: 3, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: form, start: 'top 88%', once: true } });
  const word = $$('[data-footer-word] span');
  if (word.length === 2) {
    gsap.fromTo(word[0], { xPercent: -6 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
    gsap.fromTo(word[1], { xPercent: 6 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
  }
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

function initPointer() {
  if (!finePointer) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.25);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
  // 3D tilt on project + service cards
  $$('.proj__card, .meter').forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 7);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 7);
    });
    el.addEventListener('mouseleave', () => { rx(0); ry(0); });
  });
  const cursor = $('.cursor');
  const label = $('[data-cursor-label]');
  if (!cursor) return;
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.2, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.2, ease: 'power3' });
  addEventListener('mousemove', (e) => { gsap.set(cursor, { opacity: 1 }); cx(e.clientX); cy(e.clientY); }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const t = e.target as Element;
    const labelled = t.closest<HTMLElement>('[data-cursor]');
    const drag = t.closest('[data-sticker], [data-drag]');
    const hot = t.closest('a, button, input, textarea, label');
    const text = labelled?.dataset.cursor ?? (drag ? 'Drag' : '');
    if (label) label.textContent = text;
    cursor.classList.toggle('has-label', Boolean(text));
    cursor.classList.toggle('is-hot', !text && Boolean(hot));
  });
  document.addEventListener('mouseleave', () => gsap.set(cursor, { opacity: 0 }));
}

/* =========================================================
   Boot
   ========================================================= */
initMenu();
initForm();
initTags();
initNav();

if (!reduce) {
  initSmoothScroll();
  const ctx = gsap.context(() => {
    initReveals();
    initAbout();
    initServices();
    initBoard();
    initRoad();
    initWork();
    initNumbers();
    initContact();
    initPointer();
    initRoles();
  });
  initDrag('[data-sticker]', '.hero__visual');
  initDrag('[data-drag]', '[data-board]');
  intro().then(() => { ctx.add(initHeroMotion); ScrollTrigger.refresh(); });
  addEventListener('load', () => ScrollTrigger.refresh());
  addEventListener('pagehide', () => { ctx.revert(); lenis?.destroy(); });
}
