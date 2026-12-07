# Sahana Kaushar - Portfolio

Astro (static) + GSAP/ScrollTrigger + Lenis. Plain CSS with variables, no UI framework.

## Setup
```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs ./dist
npm run preview
```

## Edit content
Everything (copy, stats, skills, experience, case studies, testimonials, contact links) is in **`src/data/site.ts`**.
Items marked `TODO` are placeholders (stats, case-study metrics, employers, testimonials) - replace them with real, verifiable facts.

- Hero photo: use a PNG/WebP with a transparent background (a cut-out of you). Replace `src/assets/profile.svg` and update the import in `src/components/Hero.astro`.
- Career dates: `startYear` and `csmSince` at the top of `src/data/site.ts` drive the years-of-experience number.
- Social image: replace `public/og.png` (1200x630).
- Domain: set it in `astro.config.mjs`, `src/data/site.ts` (`url`) and `public/robots.txt`.

## Change the accent colour
Edit `--accent`, `--accent-strong` and `--accent-text` at the top of `src/styles/global.css`
(keep white-on-accent contrast >= 4.5:1; `--accent-text` is the lighter tone used for text on dark).

## Contact form
In `site.ts` set `form.action` to your Formspree endpoint, or to `https://api.web3forms.com/submit` and fill `form.accessKey`.
With both empty, the form opens the visitor's email app.

## Deploy
Static output: connect the repo to Netlify, Vercel or Cloudflare Pages.
Build command `npm run build`, output directory `dist`.

## Motion
`src/scripts/main.ts`. All heavy animation, smooth scrolling and the custom cursor are disabled under `prefers-reduced-motion`.
