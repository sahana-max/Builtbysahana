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
  title: 'Sahana Kaushar | Customer Success Manager, Web Developer & SEO Specialist',
  description:
    'Sahana Kaushar is a Customer Success Manager, Web Developer and SEO Specialist from India, building modern, responsive websites, implementing SEO strategies and managing client relationships.',
  tagline:
    'I combine hands-on web development with calm, proactive customer success.',
  location: 'India',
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
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export const hero = {
  eyebrow: 'Hello, I am',
  lineOne: 'Sahana Kaushar',
  lineTwo: 'Customer Success Manager | Web Developer | SEO Specialist',
  headline: 'Building Digital Experiences. Driving Growth. Creating Impact.',
  roles: ['Customer Success Manager', 'Web Developer', 'SEO Specialist'],
  // TODO: replace placeholder stats with your real numbers
  stats: [
    { value: yearsExperience, suffix: '+', label: 'Years of experience' },
    { value: 120, suffix: '+', label: 'Clients supported' },
    { value: 300, suffix: '+', label: 'Websites built & maintained' },
    { value: 200, suffix: '+', label: 'Tickets resolved' },
  ],
  imageAlt: 'Sahana Kaushar, Customer Success Manager, Web Developer and SEO Specialist, smiling while working on a laptop',
  cards: {
    about: 'Web and WordPress developer since 2019, now helping clients succeed through support and care.',
    focus: 'Client support, onboarding and retention, backed by web development and template design.',
    invite: 'Have a question about your site or a project? Feel free to get in touch.',
  },
};

export const about = {
  heading: 'From building websites to caring for the people behind them',
  paragraphs: [
    'I am a Web Developer and Customer Success Manager with experience in building modern, responsive websites, implementing SEO strategies, and managing client relationships.',
    'My expertise includes website development using WordPress, Elementor, Gutenberg, Astro, and EmDash, along with modern AI-powered development workflows using Claude AI and Claude Code.',
    'Beyond development, I work on technical and on-page SEO implementation, schema markup, website optimization, and managing SEO projects and client communication.',
    'I bring together development, SEO, and customer success to create effective digital experiences and help businesses grow.',
  ],
  highlights: [
    'Developer depth, so I understand the problem behind the ticket',
    'Proactive onboarding and retention, not just reactive support',
  ],
};

// Core expertise
export const services = [
  {
    icon: 'code',
    title: 'Web Development',
    items: [
      'Website Development',
      'WordPress',
      'Elementor & Gutenberg',
      'Astro & EmDash',
      'HTML, CSS & JavaScript',
      'AI-Powered Development with Claude Code',
    ],
  },
  {
    icon: 'search',
    title: 'SEO & Optimization',
    items: [
      'On-Page SEO',
      'Technical SEO',
      'Schema Markup',
      'Meta Title & Description Optimization',
      'Google Analytics 4 & Search Console',
    ],
  },
  {
    icon: 'users',
    title: 'Customer Success & Project Management',
    items: [
      'Client Onboarding',
      'SEO Client Management',
      'Client Communication',
      'SEO Ticket Management',
      'Project Coordination',
      'Client Feedback & Follow-ups',
    ],
  },
];

// TODO: adjust the levels to match your real strengths
export const skills = [
  {
    group: 'Web development',
    items: [
      { name: 'WordPress sites & themes', level: 92 },
      { name: 'Figma to WordPress conversion', level: 90 },
      { name: 'Template design', level: 90 },
      { name: 'WooCommerce', level: 86 },
      { name: 'On-page implementation', level: 88 },
      { name: 'Schema implementation', level: 86 },
    ],
  },
  {
    group: 'Customer success',
    items: [
      { name: 'Client communication', level: 94 },
      { name: 'Onboarding & retention', level: 88 },
      { name: 'Rank Math SEO client handling', level: 88 },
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
  'Figma',
  'Elementor',
  'Gutenberg',
  'Astro',
  'EmDash',
  'Claude Code',
  'Google Analytics 4',
  'Search Console',
  'WooCommerce',
  'Rank Math',
  'JavaScript', // TODO: confirm/add your real stack

  'HTML & CSS',
  'Git',
  'Helpdesk tool', // TODO: e.g. Zendesk, Freshdesk, Help Scout
];

// TODO: confirm role titles; bullets are placeholders - edit freely
export const experience = [
  {
    role: 'Web Developer',
    company: 'Livasys Private Limited',
    location: 'Hyderabad',
    period: '2019 - 2020',
    points: [
      'Started my career building and customising WordPress sites and themes.',
      'Learned the foundations of delivery: requirements, debugging and client feedback.',
    ],
  },
  {
    role: 'Web Developer',
    company: 'Seahawk Media Pvt Ltd',
    location: 'Remote',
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
    location: 'Remote',
    period: '2025 - 2026',
    points: [
      'Converted Figma designs into WordPress sites and implemented on-page changes and schema (structured data) on client sites.',
      'Owned complex builds and technical decisions on client projects.',
    ],
  },
  {
    role: 'Customer Success Manager',
    company: 'Seahawk Media Pvt Ltd',
    location: 'Remote',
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

// Floating stickers around the hero photo (drag them around)
export const heroStickers = [
  { label: 'WordPress', tone: 'blue' },
  { label: 'Customer Success', tone: 'sun' },
  { label: 'Elementor', tone: 'mint' },
  { label: 'Web Development', tone: 'ink' },
  { label: 'Rank Math SEO', tone: 'lilac' },
  { label: 'Figma to WordPress', tone: 'peach' },
  { label: 'WooCommerce', tone: 'sky' },
  { label: 'Claude Code', tone: 'sun' },
];

// Floating bubbles beside the About text
export const aboutBubbles = ['Web Development', 'Customer Success', 'WordPress', 'Client Support'];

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
