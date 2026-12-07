/**
 * ALL EDITABLE CONTENT LIVES HERE.
 * Items marked TODO are placeholders - replace them with your real numbers/copy.
 */

export const startYear = 2019; // career start
export const csmSince = 'October 2026';
export const yearsExperience = 6; // shown as "6+ years"

export const site = {
  url: 'https://sahanakaushar.com', // TODO: your real domain (also in astro.config.mjs + public/robots.txt)
  name: 'Sahana Kaushar',
  title: 'Sahana Kaushar | Web Developer & Customer Success Manager',
  description:
    'Sahana Kaushar is a web developer and Customer Success Manager from Assam, India. WordPress developer since 2019, now helping clients succeed through onboarding, support and retention.',
  tagline:
    'I combine hands-on web development with calm, proactive customer success.',
  location: 'Assam, India',
  timezone: 'IST (UTC+05:30)',
  email: 'sahanakaushar221@gmail.com',
  phone: '+91 6000367228',
  phoneHref: '+916000367228',
  whatsapp: 'https://wa.me/916000367228',
  linkedin: 'https://www.linkedin.com/in/sahana-kaushar-097190175',
  github: 'https://github.com/sahana-max',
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
  lineTwo: 'Web Developer & Customer Success Manager',
  roles: ['Customer Success Manager', 'Web Developer', 'WordPress Developer'],
  // TODO: replace placeholder stats with your real numbers
  stats: [
    { value: yearsExperience, suffix: '+', label: 'Years of experience' },
    { value: 120, suffix: '+', label: 'Clients supported' },
    { value: 85, suffix: '+', label: 'Websites built & maintained' },
    { value: 2500, suffix: '+', label: 'Tickets resolved' },
  ],
  imageAlt: 'Sahana Kaushar, web developer and Customer Success Manager, smiling while working on a laptop',
  cards: {
    about: 'Web and WordPress developer since 2019, now helping clients succeed through support and care.',
    focus: 'Client support, onboarding and retention, backed by web development and template design.',
    invite: 'Have a question about your site or a project? Feel free to get in touch.',
  },
};

export const about = {
  heading: 'From building websites to caring for the people behind them',
  paragraphs: [
    'I started my journey in 2019 as a WordPress developer, building and customising WordPress sites, designing page and site templates, wrangling Elementor, Gutenberg and WooCommerce, fixing the bugs nobody else wanted and squeezing every last point out of page speed.',
    'Along the way I realised the part I loved most was the conversation: understanding what a client really needed, explaining the technical reality in plain language and seeing their site (and business) improve. That pulled me towards customer success.',
    'Since October 2026 I have been a Customer Success Manager, handling support tickets and email, day-to-day client communication, onboarding, retention and escalations. Because I have built the sites I now support, I can diagnose issues faster, speak both developer and client, and fix root causes instead of papering over symptoms.',
  ],
  highlights: [
    'Developer depth, so I understand the problem behind the ticket',
    'Clear, calm client communication, even during escalations',
    'Proactive onboarding and retention, not just reactive support',
  ],
};

export const services = [
  {
    icon: 'code',
    title: 'Web development & template design',
    text: 'WordPress sites, reusable template design, Elementor and Gutenberg builds and WooCommerce stores, built to be easy to support.',
  },
  {
    icon: 'search',
    title: 'Maintenance & performance',
    text: 'Bug fixing, updates, security and speed optimisation that keep sites fast, stable and calm.',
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
];

// TODO: adjust the levels to match your real strengths
export const skills = [
  {
    group: 'Web development',
    items: [
      { name: 'WordPress sites & themes', level: 92 },
      { name: 'Template design', level: 90 },
      { name: 'WooCommerce', level: 86 },
      { name: 'Speed optimisation', level: 88 },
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
    group: 'Support & collaboration',
    items: [
      { name: 'Troubleshooting & bug fixing', level: 92 },
      { name: 'Documentation', level: 85 },
      { name: 'Cross-team collaboration', level: 88 },
    ],
  },
];

export const tools = [
  'WordPress',
  'Elementor',
  'Gutenberg',
  'WooCommerce',
  'JavaScript', // TODO: confirm/add your real stack

  'HTML & CSS',
  'Git',
  'Helpdesk tool', // TODO: e.g. Zendesk, Freshdesk, Help Scout
  'CRM', // TODO: e.g. HubSpot, Zoho
];

// TODO: confirm role titles; bullets are placeholders - edit freely
export const experience = [
  {
    role: 'Web Developer',
    company: 'Livasys Private Limited',
    period: '2019 - 2020',
    points: [
      'Started my career building and customising WordPress sites and themes.',
      'Learned the foundations of delivery: requirements, debugging and client feedback.',
    ],
  },
  {
    role: 'Web Developer',
    company: 'Seahawk Media Pvt Ltd',
    period: '2021 - 2024',
    points: [
      'Built WordPress sites with custom themes, Elementor and Gutenberg, and WooCommerce stores.',
      'Designed reusable page and site templates so clients could update content with confidence.',
      'Handled bug fixing, maintenance and client change requests end to end.',
    ],
  },
  {
    role: 'Senior Web Developer',
    company: 'Seahawk Media Pvt Ltd',
    period: '2025 - 2026',
    points: [
      'Led speed optimisation work and Core Web Vitals improvements.',
      'Owned complex builds and technical decisions on client projects.',
    ],
  },
  {
    role: 'SE Customer Success Manager', // TODO: confirm what "SE" stands for
    company: 'Seahawk Media Pvt Ltd',
    period: 'October 2026 - Present',
    points: [
      'Handle support tickets and email, resolving issues end to end.',
      'Run day-to-day client communication, onboarding and retention.',
      'Manage escalations and turn client feedback into improvements.',
    ],
  },
];

// Project screenshots live in src/assets/projects/<image>.jpg
// TODO: add your own role/results to each project's `detail` line
export const caseStudies = [
  {
    image: 'kern',
    tag: 'Savings platform',
    title: 'Kern Value Card',
    url: 'https://kernvaluecard.com/',
    summary: 'A local discount and savings card for Kern County, California, with a searchable directory of 300+ participating merchants.',
    detail: 'Member and merchant areas, merchant search by category and a fundraising programme.',
  },
  {
    image: 'beerline',
    tag: 'Service business',
    title: 'Beer Line Cleaning USA',
    url: 'https://beerlinecleaningusa.com/',
    summary: 'A services website for a draft beer line cleaning company serving restaurants, bars, breweries and stadiums.',
    detail: 'Service pages, FAQs, a blog, quote requests and a booking portal.',
  },
  {
    image: 'coug',
    tag: 'Membership & news',
    title: 'CougConnect',
    url: 'https://cougconnect.com/',
    summary: 'A fan-powered news and membership site for BYU football, with free articles, subscriber access and perks.',
    detail: 'News and free articles, a football explainer section, merch and subscriber perks.',
  },
  {
    image: 'swim',
    tag: 'Lessons & booking',
    title: 'The Swim Pro',
    url: 'https://theswimpro.com/',
    summary: 'A private swim lesson business in the South Bay, with lesson programmes, instructor profiles and online scheduling.',
    detail: 'Lesson programmes, instructor profiles, a last-minute lesson club and a blog.',
  },
];

// TODO: replace with real testimonials (placeholder copy)
export const testimonials = [
  {
    quote: 'Sahana explains technical problems in a way our whole team understands, and fixes land fast.',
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
export const aboutBubbles = ['Web Development', 'Customer Success', 'WordPress', 'Client Support'];

// TODO: replace with your real certifications (placeholder copy)
export const certifications = [
  { year: '2024', issuer: 'Issuer name', title: 'Certification name', note: 'Add credential details' },
  { year: '2023', issuer: 'Issuer name', title: 'Certification name', note: 'Add credential details' },
  { year: '2022', issuer: 'Issuer name', title: 'Certification name', note: 'Add credential details' },
];

export const education = {
  degree: 'B.Tech in Computer Science and Engineering',
  school: 'Central Institute of Technology, Kokrajhar',
  place: 'Assam, India',
  // TODO: add your graduation year
};

export const contact = {
  heading: "Let's work together",
  text: 'Have a project, a role or a question about your website? Send a message and I will reply within one working day.',
};
