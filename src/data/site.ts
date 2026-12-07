/**
 * ALL EDITABLE CONTENT LIVES HERE.
 * Items marked TODO are placeholders - replace them with your real numbers/copy.
 */

export const site = {
  url: 'https://sahanakaushar.com', // TODO: your real domain (also in astro.config.mjs + public/robots.txt)
  name: 'Sahana Kaushar',
  title: 'Sahana Kaushar | Customer Success Manager & SEO Specialist',
  description:
    'Sahana Kaushar is a Customer Success Manager and SEO specialist from Assam, India, with 6 years of WordPress development experience. Technical SEO, client success and support.',
  tagline:
    'I turn six years of WordPress engineering into calm, data-led customer success and search growth.',
  location: 'Assam, India',
  timezone: 'IST (UTC+05:30)',
  email: 'sahanakaushar221@gmail.com',
  phone: '+91 6000367228',
  phoneHref: '+916000367228',
  whatsapp: 'https://wa.me/916000367228',
  linkedin: 'https://www.linkedin.com/in/sahana-kaushar-097190175',
  github: 'https://github.com/sahana-max',
  cvFile: '/Sahana-Kaushar-CV.pdf', // TODO: drop your CV PDF into /public with this name
  ogImage: '/og.png',
  // Contact form: paste a Formspree endpoint (https://formspree.io/f/xxxx) or
  // Web3Forms (https://api.web3forms.com/submit + accessKey). Empty = opens your email app.
  form: { action: '', accessKey: '' },
};

export const nav = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Work', href: '#work' },
  { label: 'Kind words', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
];

export const hero = {
  eyebrow: 'Hello, I am',
  lineOne: 'Sahana Kaushar',
  lineTwo: 'WordPress Developer turned Customer Success Manager',
  roles: ['Customer Success Manager', 'SEO Specialist', 'WordPress Developer'],
  // TODO: replace placeholder stats with your real numbers
  stats: [
    { value: 6, suffix: '+', label: 'Years of experience' },
    { value: 120, suffix: '+', label: 'Clients supported' },
    { value: 85, suffix: '+', label: 'SEO audits delivered' },
    { value: 2500, suffix: '+', label: 'Tickets resolved' },
  ],
  imageAlt: 'Profile placeholder for Sahana Kaushar, Customer Success Manager and SEO specialist',
};

export const about = {
  heading: 'From shipping code to growing customers',
  paragraphs: [
    'I spent six years as a WordPress developer building themes and plugins, wrangling Elementor, Gutenberg and WooCommerce, fixing the bugs nobody else wanted and squeezing every last point out of page speed.',
    'Along the way I realised the part I loved most was the conversation: understanding what a client really needed, explaining the technical reality in plain language and seeing their site (and business) improve. That pulled me into SEO and, today, into customer success.',
    'As a Customer Success Manager I own all SEO work, the support queue and the client relationship. Because I have built the sites I now optimise, I can diagnose issues faster, speak both developer and client, and fix root causes instead of papering over symptoms.',
  ],
  highlights: [
    'Developer depth, so technical SEO fixes are scoped honestly',
    'Clear, calm client communication, even during escalations',
    'Reporting that connects search data to business outcomes',
  ],
};

export const services = [
  {
    icon: 'search',
    title: 'SEO management',
    text: 'On-page and technical SEO, full audits and clear monthly reporting powered by Google Search Console and GA4.',
  },
  {
    icon: 'inbox',
    title: 'Ticket & email support',
    text: 'Fast, friendly, well-documented responses. Every ticket ends with a fix and the customer knowing what happened.',
  },
  {
    icon: 'users',
    title: 'Client success & retention',
    text: 'Onboarding, check-ins, escalation handling and proactive recommendations that keep clients growing with you.',
  },
  {
    icon: 'code',
    title: 'WordPress development',
    text: 'Themes, plugins, WooCommerce, speed optimisation and ongoing maintenance, built the way a CSM would want it supported.',
  },
];

export const skills = [
  {
    group: 'SEO',
    items: [
      { name: 'On-page SEO', level: 92 },
      { name: 'Technical SEO & audits', level: 90 },
      { name: 'Reporting (GSC + GA4)', level: 88 },
    ],
  },
  {
    group: 'Customer success',
    items: [
      { name: 'Client communication', level: 94 },
      { name: 'Onboarding & retention', level: 88 },
      { name: 'Ticket & escalation handling', level: 90 },
    ],
  },
  {
    group: 'WordPress / Dev',
    items: [
      { name: 'Themes & plugins', level: 92 },
      { name: 'WooCommerce', level: 86 },
      { name: 'Speed optimisation', level: 88 },
    ],
  },
];

export const tools = [
  'Google Search Console',
  'GA4',
  'WordPress',
  'Elementor',
  'Gutenberg',
  'WooCommerce',
  'Yoast SEO',
  'Rank Math',
  'Screaming Frog',
  'Helpdesk tool', // TODO: e.g. Zendesk, Freshdesk, Help Scout
  'CRM', // TODO: e.g. HubSpot, Zoho
];

// TODO: replace placeholder roles, companies and dates with your real history
export const experience = [
  {
    role: 'Customer Success Manager (SEO-focused)',
    company: 'Your current company',
    period: '2024 - Present',
    points: [
      'Own all SEO work: on-page, technical, audits, reporting in Google Search Console and GA4.',
      'Manage support tickets and email, plus day-to-day client communication.',
      'Lead onboarding, retention and escalations for a portfolio of clients.',
    ],
  },
  {
    role: 'Senior WordPress Developer',
    company: 'Previous company',
    period: '2021 - 2024',
    points: [
      'Built custom themes and plugins and WooCommerce stores.',
      'Led speed optimisation work and Core Web Vitals improvements.',
      'Handled bug fixing and client change requests end to end.',
    ],
  },
  {
    role: 'WordPress Developer',
    company: 'Earlier company',
    period: '2018 - 2021',
    points: [
      'Delivered Elementor and Gutenberg sites for small businesses.',
      'Maintained and secured client sites, and supported them after launch.',
    ],
  },
];

// TODO: replace placeholder metrics with your real, verifiable results
export const caseStudies = [
  {
    tag: 'Technical SEO',
    title: 'Technical SEO audit that lifted organic traffic by 38%',
    summary: 'Fixed crawl waste, duplicate content and indexation gaps across a 400-page site.',
    detail: 'Crawled with Screaming Frog, prioritised fixes by impact, tracked recovery in Search Console.',
    metric: '+38% organic traffic',
  },
  {
    tag: 'Support',
    title: 'Cut ticket response time by 45%',
    summary: 'Introduced macros, triage rules and a clear escalation path for the support queue.',
    detail: 'Standardised replies and tagged recurring issues so the same problem was never solved twice.',
    metric: '-45% response time',
  },
  {
    tag: 'Performance',
    title: 'Core Web Vitals turnaround on a WooCommerce store',
    summary: 'Moved key templates from "poor" to "good" for LCP and CLS.',
    detail: 'Image pipeline, script deferral, caching and theme cleanup, with before/after field data.',
    metric: 'LCP 4.8s to 2.1s',
  },
  {
    tag: 'Retention',
    title: 'Onboarding revamp that improved 90-day retention',
    summary: 'Built a structured onboarding path with check-ins and early-win reporting.',
    detail: 'Clients saw their first SEO wins within weeks, which changed renewal conversations.',
    metric: '+22% retention',
  },
];

// TODO: replace with real testimonials (placeholder copy)
export const testimonials = [
  {
    quote: 'Sahana explains technical SEO in a way our whole team understands, and the results speak for themselves.',
    name: 'Client name',
    role: 'Marketing Lead, Company',
  },
  {
    quote: 'Every ticket got a fast, thoughtful reply. It felt like having an in-house expert on call.',
    name: 'Client name',
    role: 'Founder, Company',
  },
  {
    quote: 'Rare mix of developer and communicator. She spots the root cause and tells you what it means for the business.',
    name: 'Colleague name',
    role: 'Engineering Manager, Company',
  },
];

// Floating bubbles beside the About text
export const aboutBubbles = ['Technical SEO', 'Customer Success', 'WordPress', 'Client Comms'];

// TODO: replace with your real certifications (placeholder copy)
export const certifications = [
  { year: '2024', issuer: 'Issuer name', title: 'Certification name', note: 'Add credential details' },
  { year: '2023', issuer: 'Issuer name', title: 'Certification name', note: 'Add credential details' },
  { year: '2022', issuer: 'Issuer name', title: 'Certification name', note: 'Add credential details' },
];

export const resume = {
  heading: 'Want the full picture?',
  text: 'Download my CV for the complete work history, skills and certifications.',
};

export const contact = {
  heading: "Let's work together",
  text: 'Have a project, a role or a question about SEO and customer success? Send a message and I will reply within one working day.',
};
