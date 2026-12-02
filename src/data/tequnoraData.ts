export interface LiveUITech {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  capabilities: string[];
  demoMode:
    | 'dynamic'
    | 'animated'
    | 'interactive'
    | 'immersive'
    | 'motion'
    | 'ambient'
    | 'reactive'
    | 'fluid'
    | 'vfx'
    | 'realtime'
    | 'generative'
    | 'micro';
}

export interface ServiceCategory {
  code: string;
  title: string;
  summary: string;
  items: string[];
}

export interface ClientGuidelineStep {
  step: number;
  title: string;
  description: string;
  deliverable: string;
  points?: string[];
}

export interface ServiceHub {
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  slug: string;
  title: string;
  tagline: string;
  description: string;
  mappedServiceCodes: string[];
  servicesOffered: string[];
  clientBenefits: string[];
  portfolioCategories: PortfolioCategory[];
  featuredPortfolioIds: string[];
}

export type PortfolioCategory =
  | 'Video production'
  | 'Photography'
  | 'Cinematography'
  | 'Film making'
  | 'Web development'
  | 'Application development'
  | 'Software engineering'
  | 'Graphic design'
  | 'UI/UX';

export interface PortfolioItem {
  id: string;
  title: string;
  series: string;
  categories: PortfolioCategory[];
  primaryCategory: PortfolioCategory;
  mediaType: 'youtube' | 'video' | 'image' | 'portal';
  duration: string;
  year: string;
  src: string;
  youtubeId?: string;
  externalUrl?: string;
  summary: string;
  details: string;
  highlights: string[];
  featured?: boolean;
}

export interface ProjectEvidenceVideo {
  id: string;
  title: string;
  series: string;
  category: 'Cinematic Series' | 'Future Cities & AI' | 'Youth & Economy' | 'Teasers & Briefings';
  duration: string;
  year: string;
  src: string;
  youtubeId?: string;
  externalUrl?: string;
  summary: string;
  highlights: string[];
  featured?: boolean;
}

export interface SocialPlatform {
  id: string;
  name: string;
  url: string;
  label: string;
  description: string;
}

export type FaqCategory =
  | 'Timelines'
  | 'Pricing Models'
  | 'Engagement Process'
  | 'Scope & Support';

export interface FaqItem {
  id: string;
  code: string;
  category: FaqCategory;
  scopeNote: string;
  question: string;
  answer: string[];
  highlights?: string[];
  action?: {
    label: string;
    target: 'prefill-quote' | 'guidelines' | 'workspace';
    prefillNote?: string;
  };
}

export const TEQUNORA_IDENTITY = {
  name: 'TEQUNORA',
  companyName: 'TEQUNORA MEDIA',
  officialEmail: 'tequnoramedisa@gmail.com',
  whatsappNumber: '+254748052060',
  whatsappDigits: '254748052060',
  tagline: 'ONE GLOBAL PLATFORM. COUNTLESS POSSIBILITIES.',
  creativeMantra: 'CODE. CREATE. CAPTURE. BUILD. INNOVATE. INSPIRE.',
  creativeJourneyTitle: 'Where Creativity Meets Technology, Software, and Storytelling.',
  creativeJourneyIntro:
    'Documenting our journey of learning, creating, building, experimenting, and turning ideas into reality through software engineering and creative media.',
  creativeJourneyDetail:
    'From writing code to creating applications, designing websites, capturing photos and videos, producing films, and telling meaningful stories — this is where technology and creativity come together.',
  vision:
    'To build a globally accessible digital ecosystem that brings countless possibilities, services, technologies and opportunities together under one platform.',
  philosophy:
    'A static interface presents information. A live interface creates an experience.',
  philosophyDetail:
    'We believe a modern digital platform should not merely display information. It should communicate, respond, guide, engage and create a memorable experience. Every animation, visual effect, transition and interaction should serve the platform’s identity, usability, communication or user engagement.',
  overviewParagraphs: [
    'TEQUNORA is an integrated, intelligent, multi-service digital platform designed to connect people, businesses, professionals, creators and service providers through one centralized digital ecosystem.',
    'The platform enables users to create free accounts, access personalized dashboards, explore our 13 dedicated creative and technology services organized across 8 full-service hubs, manage projects, and connect with opportunities.',
    'From writing code to creating applications, designing websites, capturing photos and videos, producing films, and telling meaningful stories — TEQUNORA MEDIA brings software engineering and creative media together.',
    'Through automated workflows, interactive Live UI experiences, and centralized management systems, TEQUNORA simplifies operations, encourages innovation, and turns ideas into reality.',
    'The platform is accessible globally through smartphones, tablets and computers using modern web browsers.',
  ],
  mediaLogoSrc: '/assets/aistudio/Tequnora_Channel_Media_Production_Logo_86c6725f.png',
  creativeJourneyBannerSrc: '/assets/aistudio/Creative___Tech_Journey_53c5dd6f.png',
  existingReferenceLinks: [
    {
      label: 'TEQUNORA Project Gallery',
      url: 'https://tequnora-project-gallery.lovable.app',
    },
    {
      label: 'TEQUNORA Platform Portal',
      url: 'https://tequnora-platform-in-0su7.bolt.host',
    },
  ],
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${TEQUNORA_IDENTITY.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${TEQUNORA_IDENTITY.officialEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function safeHttpUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const LIVE_UI_TECHNOLOGIES: LiveUITech[] = [
  {
    id: 'dynamic-ui',
    code: '01',
    name: 'Dynamic UI',
    subtitle: 'Dynamic User Interface',
    description:
      'Interface that changes, adapts or updates according to user interactions, data, system events, preferences and application states.',
    capabilities: [
      'Dynamic content presentation',
      'Adaptive components',
      'Animated content updates',
      'Context-sensitive interfaces',
      'Dynamic navigation and dashboards',
      'Personalized visual experiences',
    ],
    demoMode: 'dynamic',
  },
  {
    id: 'animated-ui',
    code: '02',
    name: 'Animated UI',
    subtitle: 'Animated User Interface',
    description:
      'Interface elements featuring motion, transitions, visual effects and animation engineered for GPU-smooth clarity.',
    capabilities: [
      'Animated buttons and cards',
      'Floating interface elements',
      'Animated headings',
      'Fade, slide, scale and reveal effects',
      'Moving objects',
      'Animated icons and smooth transitions',
    ],
    demoMode: 'animated',
  },
  {
    id: 'interactive-ui',
    code: '03',
    name: 'Interactive UI',
    subtitle: 'Interactive User Interface',
    description:
      'Interface elements that respond meaningfully to user actions across desktop and touch environments.',
    capabilities: [
      'Click and hover interactions',
      'Interactive navigation & expandable sections',
      'Interactive cards and dropdowns',
      'Media galleries & interactive search',
      'Smart responsive forms',
      'Scroll-triggered effects',
    ],
    demoMode: 'interactive',
  },
  {
    id: 'immersive-ui',
    code: '04',
    name: 'Immersive UI',
    subtitle: 'Immersive User Interface',
    description:
      'Visually rich experiences that engage visitors through layered environments, motion, depth, lighting and visual storytelling.',
    capabilities: [
      'Immersive hero sections',
      'Layered backgrounds',
      'Three-dimensional visual depth',
      'Cinematic introductions',
      'Full-screen experiences',
      'Interactive storytelling & immersive scrolling',
    ],
    demoMode: 'immersive',
  },
  {
    id: 'motion-ui',
    code: '05',
    name: 'Motion UI',
    subtitle: 'Motion User Interface',
    description:
      'Movement and transitions integrated directly into interface navigation, hierarchy, and spatial continuity.',
    capabilities: [
      'Fluid page transitions',
      'Animated navigation',
      'Smooth scrolling',
      'Motion-based reveals',
      'Scroll-linked animations',
      'Moving backgrounds & animated content transitions',
    ],
    demoMode: 'motion',
  },
  {
    id: 'ambient-ui',
    code: '06',
    name: 'Ambient UI',
    subtitle: 'Ambient User Interface',
    description:
      'Subtle atmospheric motion that enriches the digital environment while preserving reading clarity and battery efficiency.',
    capabilities: [
      'Floating luminous dots & stars',
      'Particles & digital dust',
      'Glowing lights & light pulses',
      'Animated gradients & moving waves',
      'Floating abstract shapes',
      'Network connections',
    ],
    demoMode: 'ambient',
  },
  {
    id: 'reactive-ui',
    code: '07',
    name: 'Reactive UI',
    subtitle: 'Reactive User Interface',
    description:
      'Interface that responds immediately to interactions, system conditions, live validation, data updates and events.',
    capabilities: [
      'Reactive buttons',
      'Live input feedback',
      'Visual responses & notifications',
      'State-responsive animations',
      'Dynamic updates',
      'Progress indicators',
    ],
    demoMode: 'reactive',
  },
  {
    id: 'fluid-ui',
    code: '08',
    name: 'Fluid UI',
    subtitle: 'Fluid User Interface',
    description:
      'Smooth, natural and seamless interface movement across layout states, menus, and responsive viewports.',
    capabilities: [
      'Fluid page transitions',
      'Smooth expansion and resizing',
      'Seamless scrolling',
      'Natural state transitions',
      'Smooth menu interactions',
      'Continuous visual flow & adaptive layout transitions',
    ],
    demoMode: 'fluid',
  },
  {
    id: 'vfx-ui',
    code: '09',
    name: 'Visual UI Effects (VFX)',
    subtitle: 'Visual Effects Integration',
    description:
      'Precision lighting, depth, illumination and surface treatments balanced for high contrast and zero visual clutter.',
    capabilities: [
      'Glow, shine & animated reflections',
      'Light trails, sparks & particle effects',
      'Blur and depth layering',
      'Neon illumination & gradient lighting',
      'Pulsating & digital energy effects',
      'Interactive lighting responses',
    ],
    demoMode: 'vfx',
  },
  {
    id: 'realtime-ui',
    code: '10',
    name: 'Real-Time UI',
    subtitle: 'Real-Time User Interface',
    description:
      'Interfaces that display information updated continuously or instantly where supported by connected backend services.',
    capabilities: [
      'Live dashboards & activity feeds',
      'Instant notifications',
      'Dynamic statistics & data visualizations',
      'Live status indicators',
      'Progress tracking',
      'System monitoring',
    ],
    demoMode: 'realtime',
  },
  {
    id: 'generative-ui',
    code: '11',
    name: 'Generative UI',
    subtitle: 'Generative User Interface',
    description:
      'Interfaces and components that adapt or compose layouts dynamically based on user input, data or AI intelligence.',
    capabilities: [
      'AI-generated content blocks',
      'Dynamic component creation',
      'Data-driven layouts',
      'Adaptive content & contextual info',
      'Intelligent recommendations',
      'Personalized dashboards & dynamic visualizations',
    ],
    demoMode: 'generative',
  },
  {
    id: 'micro-interactions',
    code: '12',
    name: 'Micro-interactions',
    subtitle: 'Micro-interaction Design',
    description:
      'Small, responsive feedback animations settling within 200ms that elevate precision across every user control.',
    capabilities: [
      'Button feedback & hover transformations',
      'Animated icons & toggle animations',
      'Form validation responses',
      'Loading & progress indicators',
      'Notification & selection indicators',
      'Focus effects & tooltips',
    ],
    demoMode: 'micro',
  },
];

export const SERVICE_CATALOGUE: ServiceCategory[] = [
  {
    code: '01',
    title: 'Videography & Cinematography',
    summary:
      'Cinematic visual capture, camera direction, framing, and motion storytelling for brands, events, and series.',
    items: [
      'Commercial & narrative cinematography',
      'Multi-angle camera direction & framing',
      'Color grading & cinematic visual finishing',
      'Promotional & documentary video capture',
    ],
  },
  {
    code: '02',
    title: 'Photography & Video Production',
    summary:
      'End-to-end photo shoots, studio & location video production, editing, and broadcast-ready media delivery.',
    items: [
      'Editorial, product & brand photography',
      'Full-cycle video editing & post-production',
      'Audio mastering & sound synchronization',
      'Multi-format web & social media deliverables',
    ],
  },
  {
    code: '03',
    title: 'Film Making & Storytelling',
    summary:
      'Concept scripting, narrative structure, directing, and visual storytelling that brings meaningful ideas to screen.',
    items: [
      'Scriptwriting & storyboarding',
      'Short films, trailers & documentary series',
      'Narrative pacing & directorial supervision',
      'Voiceover integration & thematic scoring',
    ],
  },
  {
    code: '04',
    title: 'Web Design & Web Development',
    summary:
      'Modern, responsive websites and web platforms engineered for speed, accessibility, and clear visual communication.',
    items: [
      'Business, portfolio & showcase websites',
      'Responsive desktop, tablet & mobile layouts',
      'Existing website redesign & modification',
      'Performance optimization & live deployment',
    ],
  },
  {
    code: '05',
    title: 'Application Development',
    summary:
      'Interactive web and cross-platform applications tailored to real workflows, client portals, and creator tools.',
    items: [
      'Custom interactive web applications',
      'Client & administrator dashboards',
      'Registration, authentication & user portals',
      'Feature expansion & application upgrades',
    ],
  },
  {
    code: '06',
    title: 'Software Engineering & Programming',
    summary:
      'Clean, maintainable full-stack engineering in TypeScript, JavaScript, modern frameworks, and server runtimes.',
    items: [
      'Full-stack frontend & backend programming',
      'Modular component & API architecture',
      'Code refactoring & technical debt resolution',
      'Version control & repository integration',
    ],
  },
  {
    code: '07',
    title: 'Software Design & System Development',
    summary:
      'Structured system architecture, data modeling, and end-to-end platform integration designed to scale cleanly.',
    items: [
      'End-to-end system architecture planning',
      'Workflow automation & business logic design',
      'Scalable multi-module platform structure',
      'Technical documentation & integration blueprints',
    ],
  },
  {
    code: '08',
    title: 'Databases & Backend Development',
    summary:
      'Reliable server APIs, structured data persistence, authentication security, and third-party service integrations.',
    items: [
      'REST API & server endpoint engineering',
      'Database schema & persistent data storage',
      'Secure authentication & session management',
      'File handling & data synchronization',
    ],
  },
  {
    code: '09',
    title: 'Software Testing & Debugging',
    summary:
      'Systematic error correction, cross-browser verification, link/form repair, and security & quality assurance.',
    items: [
      'Bug fixing & broken flow diagnostics',
      'Cross-browser & mobile responsiveness QA',
      'Form, API & authentication verification',
      'Accessibility & performance auditing',
    ],
  },
  {
    code: '10',
    title: 'UI/UX & Digital Experiences',
    summary:
      'Live UI, motion design, micro-interactions, dark/light themes, and intuitive interfaces that feel alive.',
    items: [
      'Dynamic, Animated & Interactive Live UI',
      'Motion UI, Ambient UI & visual depth effects',
      'Dark & light theme architecture',
      'Reduced-motion & WCAG accessibility compliance',
    ],
  },
  {
    code: '11',
    title: 'Graphic & Creative Digital Projects',
    summary:
      'Brand visual systems, logos, promotional posters, digital assets, and multimedia presentation design.',
    items: [
      'Logos, channel branding & visual identities',
      'Promotional posters & social media graphics',
      'Multimedia asset packs & digital presentations',
      'Custom visual elements for web & film',
    ],
  },
  {
    code: '12',
    title: 'Technology, Innovation & Problem Solving',
    summary:
      'Practical technical problem solving, creative R&D, automation workflows, and tailored digital solutions.',
    items: [
      'Technical troubleshooting & system rescue',
      'Workflow automation & smart search tools',
      'Rapid prototyping & concept validation',
      'Strategic technology consulting',
    ],
  },
  {
    code: '13',
    title: 'Behind-the-Scenes & Production Work',
    summary:
      'Production documentation, making-of reels, workflow breakdowns, and transparent creative-tech process coverage.',
    items: [
      'Behind-the-scenes production reels',
      'Development & filmmaking process logs',
      'On-set & studio workflow documentation',
      'Creator breakdown & showcase content',
    ],
  },
];

export const SERVICE_HUBS: ServiceHub[] = [
  {
    code: 'A',
    slug: 'video-production-cinematography',
    title: 'Video Production & Cinematography',
    tagline: 'Commercial, Corporate, Documentary & Event Visual Production',
    description:
      'TEQUNORA MEDIA delivers end-to-end video production and cinematography engineered for brands, institutions, events, and multi-episode digital series. From pre-production storyboarding and multi-camera direction to color grading, sound design, and behind-the-scenes documentation, every frame is built to communicate clearly and command viewer attention.',
    mappedServiceCodes: ['01', '02', '13'],
    servicesOffered: [
      'Professional video production',
      'Cinematography',
      'Commercial and promotional videos',
      'Corporate video production',
      'Documentary production',
      'Event coverage',
      'Video editing and post-production',
      'Behind-the-scenes production',
    ],
    clientBenefits: [
      'Cinema-grade visual storytelling tailored for broadcast, web platforms, and social channels.',
      'Unified pre-production, filming, editing, and audio synchronization handled by one production team.',
      'Multi-format deliverables ready for vertical reels, widescreen showcases, and executive presentations.',
      'Transparent behind-the-scenes coverage available alongside your primary campaign shoot.',
    ],
    portfolioCategories: ['Video production', 'Cinematography'],
    featuredPortfolioIds: ['vid-youtube-featured', 'vid-master-trailer', 'vid-08', 'vid-21'],
  },
  {
    code: 'B',
    slug: 'photography',
    title: 'Photography',
    tagline: 'Commercial, Corporate, Product, Event & Editorial Still Imagery',
    description:
      'High-resolution still photography capturing people, products, spaces, and corporate milestones with intentional lighting and crisp post-production finishing. Every shoot produces consistent brand assets ready for websites, e-commerce listings, print campaigns, and social media distribution.',
    mappedServiceCodes: ['02', '13'],
    servicesOffered: [
      'Professional photography',
      'Corporate photography',
      'Product photography',
      'Event photography',
      'Portrait photography',
      'Creative photography',
      'Photo editing and enhancement',
    ],
    clientBenefits: [
      'Cohesive visual tone matched seamlessly to your brand identity and digital website layout.',
      'Color-calibrated retouching and export sizing optimized for both web speed and high-resolution print.',
      'Efficient on-location or studio coordination for executive portraits, product launches, and events.',
      'Dedicated digital asset handoff organized for immediate marketing and web deployment.',
    ],
    portfolioCategories: ['Photography'],
    featuredPortfolioIds: [],
  },
  {
    code: 'C',
    slug: 'film-making-storytelling',
    title: 'Film Making & Storytelling',
    tagline: 'Narrative Direction, Script Development & Short Film Production',
    description:
      'Creative filmmaking that transforms ambitious ideas and societal visions into cohesive narrative cinema. Combining scriptwriting, structural pacing, directorial supervision, and precision film editing, TEQUNORA produces compelling short films, docu-series, and concept trailers.',
    mappedServiceCodes: ['03', '01', '13'],
    servicesOffered: [
      'Film production',
      'Short films',
      'Creative storytelling',
      'Script development',
      'Directing and production',
      'Film editing',
    ],
    clientBenefits: [
      'Strong narrative structure that builds emotional connection and audience retention from opening frame to credits.',
      'Full creative direction linking script concepts directly to camera framing and post-production rhythm.',
      'Ideal for flagship brand anthems, vision series, educational films, and launch premieres.',
      'Cohesive sound scoring, narration timing, and title sequences crafted under one creative lead.',
    ],
    portfolioCategories: ['Film making', 'Cinematography'],
    featuredPortfolioIds: ['vid-08', 'vid-12', 'vid-09', 'vid-20'],
  },
  {
    code: 'D',
    slug: 'web-design-web-development',
    title: 'Web Design & Web Development',
    tagline: 'Responsive Corporate, Portfolio & E-Commerce Web Platforms',
    description:
      'Modern, search-ready websites built for speed, responsiveness, and measurable conversion across desktop computers, tablets, and mobile phones. Whether launching a new corporate presence, portfolio, or online storefront, TEQUNORA unites clean interface architecture with technical SEO implementation and dependable maintenance.',
    mappedServiceCodes: ['04', '10', '12'],
    servicesOffered: [
      'Business websites',
      'Corporate websites',
      'Portfolio websites',
      'E-commerce platforms',
      'Responsive website development',
      'Website maintenance',
      'Search engine optimization implementation',
    ],
    clientBenefits: [
      'Fast page loads and cross-device layouts verified across smartphones, tablets, and wide monitors.',
      'Built-in SEO structure including semantic headings, sitemaps, OpenGraph sharing cards, and metadata.',
      'Clean contact funnels, inquiry capture, and direct WhatsApp and email pathways for incoming leads.',
      'Long-term maintenance options for content updates, performance monitoring, and Live UI enhancements.',
    ],
    portfolioCategories: ['Web development'],
    featuredPortfolioIds: ['portal-project-gallery', 'portal-platform-hub'],
  },
  {
    code: 'E',
    slug: 'software-engineering-programming',
    title: 'Software Engineering & Programming',
    tagline: 'Full-Stack Systems, Databases, Debugging & Custom Integrations',
    description:
      'Disciplined full-stack software engineering covering custom application logic, backend APIs, database architecture, and systematic debugging. TEQUNORA helps businesses build resilient platforms from the ground up or rescue and integrate existing systems into clean, maintainable production codebases.',
    mappedServiceCodes: ['06', '07', '08', '09', '12'],
    servicesOffered: [
      'Software development',
      'Custom software solutions',
      'Frontend development',
      'Backend development',
      'Programming',
      'Database development',
      'Software testing and debugging',
      'System development and integration',
    ],
    clientBenefits: [
      'Modular TypeScript and Node/React architecture built for clarity, reliability, and team handover.',
      'Validated backend endpoints and structured database persistence preventing duplicate or corrupted records.',
      'Dedicated debugging and QA testing to fix broken workflows, form errors, and integration bottlenecks.',
      'Clean API connections linking dashboards, notifications, email relays, and operational tools.',
    ],
    portfolioCategories: ['Software engineering'],
    featuredPortfolioIds: ['portal-platform-hub', 'portal-project-gallery'],
  },
  {
    code: 'F',
    slug: 'application-development',
    title: 'Application Development',
    tagline: 'Interactive Web Apps, Mobile Solutions & Business Portals',
    description:
      'Purpose-built web and mobile applications designed around real customer and team workflows. From multi-role client portals and executive dashboards to cross-platform mobile apps, TEQUNORA engineers responsive application interfaces backed by continuous testing and maintenance.',
    mappedServiceCodes: ['05', '07', '08', '09'],
    servicesOffered: [
      'Web applications',
      'Mobile application development',
      'Business applications',
      'Application interfaces',
      'Application testing and maintenance',
    ],
    clientBenefits: [
      'Centralized dashboards where clients and administrators can manage requests, files, and milestones.',
      'Touch-friendly mobile responsiveness ensuring effortless navigation on Android and iOS devices.',
      'Predictable authentication, role permissions, and notification workflows built directly into the platform.',
      'Continuous post-launch maintenance and regression testing as user needs scale.',
    ],
    portfolioCategories: ['Application development'],
    featuredPortfolioIds: ['portal-platform-hub', 'portal-project-gallery'],
  },
  {
    code: 'G',
    slug: 'graphic-design-creative-digital-projects',
    title: 'Graphic Design & Creative Digital Projects',
    tagline: 'Logos, Brand Systems, Campaign Posters & Visual Communication',
    description:
      'Distinctive visual identities and digital marketing graphics built to differentiate brands across digital platforms, channels, and print campaigns. TEQUNORA pairs brand mark design with promotional posters, channel media packages, and cohesive typography systems.',
    mappedServiceCodes: ['11', '13'],
    servicesOffered: [
      'Logo design',
      'Brand identity',
      'Posters and promotional graphics',
      'Digital marketing graphics',
      'Creative visual communication',
    ],
    clientBenefits: [
      'Memorable logos and brand emblems engineered to stay crisp at favicon, social avatar, and banner scale.',
      'Campaign-ready promotional posters and social graphics aligned across all digital channels.',
      'Visual assets prepared seamlessly for both web development teams and video motion graphics.',
      'Consistent color palettes and brand rules delivered for effortless ongoing content creation.',
    ],
    portfolioCategories: ['Graphic design'],
    featuredPortfolioIds: ['asset-channel-logo', 'asset-creative-journey-poster'],
  },
  {
    code: 'H',
    slug: 'ui-ux-digital-experiences',
    title: 'UI/UX & Digital Experiences',
    tagline: 'Live UI, Interactive Interfaces & Conversion-Focused UX Audits',
    description:
      'Transforming static interfaces into clear, engaging, and responsive digital experiences. TEQUNORA crafts intuitive information architecture, micro-interactions, dark/light theme systems, and accessible Live UI motion that elevate existing websites and newly engineered software alike.',
    mappedServiceCodes: ['10', '04', '12'],
    servicesOffered: [
      'User interface design',
      'User experience design',
      'Interactive digital experiences',
      'Website and application interface improvement',
    ],
    clientBenefits: [
      'Clear navigation paths and zero-friction forms that guide visitors smoothly toward inquiry and action.',
      'GPU-smooth motion design engineered with full reduced-motion accessibility and WCAG contrast compliance.',
      'Upgrade existing live websites with modern Live UI interaction without requiring a costly full rebuild.',
      'Cohesive dark and light visual systems tailored for readability across mobile and desktop displays.',
    ],
    portfolioCategories: ['UI/UX'],
    featuredPortfolioIds: ['portal-project-gallery', 'portal-platform-hub'],
  },
];

export const CLIENT_GUIDELINE_STEPS: ClientGuidelineStep[] = [
  {
    step: 1,
    title: 'Initial Client Inquiry',
    description:
      'Clients discover our services and submit project inquiries through the website, email, or WhatsApp. We collect the client’s requirements, contact information, and project objectives.',
    deliverable: 'Captured Contact Details, Requirements & Project Objectives',
    points: [
      'Submit via website 10-field inquiry form, email (tequnoramedisa@gmail.com), or WhatsApp (+254748052060).',
      'Automatic reference tracking code and backend record created immediately.',
    ],
  },
  {
    step: 2,
    title: 'Project Discovery & Consultation',
    description:
      'Understand the client’s vision, expectations, target audience, technical requirements, and desired outcomes. Arrange consultations where necessary.',
    deliverable: 'Discovery Summary & Technical/Creative Alignment',
    points: [
      'Clarify brand vision, audience persona, and key operational goals.',
      'Schedule direct email, WhatsApp, or video consultation when deep scoping is helpful.',
    ],
  },
  {
    step: 3,
    title: 'Project Analysis & Scope Definition',
    description:
      'Evaluate the project requirements thoroughly before production or engineering begins.',
    deliverable: 'Approved Project Scope & Resource Plan',
    points: [
      'Project objectives and required services (mapped across Services A–H and 01–13).',
      'Technical requirements, project deliverables, estimated timeline, and resources required.',
    ],
  },
  {
    step: 4,
    title: 'Proposal & Quotation',
    description:
      'Prepare a professional project proposal outlining the proposed solution, deliverables, estimated costs, and timeline, then share it with the client for review and approval.',
    deliverable: 'Itemized Proposal, Milestone Schedule & Cost Quotation',
    points: [
      'Clear custom quote, milestone billing tiers, or ongoing retainer options.',
      'Transparent breakdown of delivery windows before commitment.',
    ],
  },
  {
    step: 5,
    title: 'Project Confirmation & Planning',
    description:
      'Once the client approves the proposal, confirm the project and establish the implementation plan. Organize the production or development schedule and allocate the necessary resources.',
    deliverable: 'Confirmed Implementation Plan & Production Schedule',
    points: [
      'Lock in production dates, engineering milestones, and asset checklist.',
      'Assign creative media and software engineering leads to your project.',
    ],
  },
  {
    step: 6,
    title: 'Production, Design & Development',
    description:
      'Execute the project according to the approved scope across creative media and software systems.',
    deliverable: 'Active Media Production & Staging Software Builds',
    points: [
      'Photography, video production, cinematography, and film editing.',
      'Graphic design, website development, software programming, database development, application development, and system implementation.',
    ],
  },
  {
    step: 7,
    title: 'Quality Assurance, Review & Revisions',
    description:
      'Review the completed work to ensure it meets the agreed requirements. Test functionality, inspect quality, address identified errors, and collect client feedback before final approval.',
    deliverable: 'QA-Verified Release Candidate & Approved Revisions',
    points: [
      'Cross-device responsiveness, link, form, API, and playback checks.',
      'Apply agreed client revisions cleanly prior to final handoff.',
    ],
  },
  {
    step: 8,
    title: 'Final Delivery & Client Support',
    description:
      'Deliver the approved final project to the client and ensure your team understands the solution and knows how to request further assistance.',
    deliverable: 'Production Handoff, Documentation & Ongoing Support',
    points: [
      'Final media files, completed websites, software applications, project documentation, and agreed source files.',
      'Deployment assistance plus ongoing maintenance and technical support where agreed.',
    ],
  },
];

export const PORTFOLIO_CATEGORIES: Array<'All Projects' | PortfolioCategory> = [
  'All Projects',
  'Video production',
  'Photography',
  'Cinematography',
  'Film making',
  'Web development',
  'Application development',
  'Software engineering',
  'Graphic design',
  'UI/UX',
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'vid-youtube-featured',
    title: 'TEQUNORA Channel Showcase — Featured YouTube Project',
    series: 'Tequnora Channel · YouTube Production',
    primaryCategory: 'Video production',
    categories: ['Video production', 'Cinematography', 'Film making'],
    mediaType: 'youtube',
    duration: 'YouTube',
    year: '2026',
    src: 'https://www.youtube.com/embed/3C2N5W9Scjw?rel=0',
    youtubeId: '3C2N5W9Scjw',
    externalUrl: 'https://youtu.be/3C2N5W9Scjw?si=P9A_D6gQG-GUz0n4',
    summary:
      'Official TEQUNORA Channel YouTube production attached directly as verified project evidence—watch inline while exploring our videography, cinema direction, and storytelling.',
    details:
      'Embedded real-time showcase streaming directly from TEQUNORA Channel on YouTube as core evidence of production direction, editing rhythm, and visual presentation.',
    highlights: ['YouTube Embed', 'Videography & Cinema', 'Storytelling'],
    featured: true,
  },
  {
    id: 'vid-master-trailer',
    title: 'The Vision 2030 — Master Cinematic Production',
    series: 'Tequnora Channel · Flagship Feature',
    primaryCategory: 'Cinematography',
    categories: ['Cinematography', 'Video production', 'Film making'],
    mediaType: 'video',
    duration: '01:02',
    year: '2026',
    src: '/assets/aistudio/videoplayback__7__-_Copy_31ef37d8.mp4',
    summary:
      'Flagship Tequnora Channel media production showcasing futuristic Nairobi architecture, AI 2030 workspaces, Project Kifaru intelligence rooms, smart agriculture, and high-speed transit.',
    details:
      'Multi-scene cinematic production demonstrating dramatic architectural framing, holographic VFX compositing, and broadcast-grade color finishing.',
    highlights: ['AI Cinema Direction', 'Holographic VFX', '4K Broadcast Grading'],
    featured: true,
  },
  {
    id: 'portal-project-gallery',
    title: 'TEQUNORA Project Gallery & Interactive Web Showcase',
    series: 'TEQUNORA Digital Platform',
    primaryCategory: 'Web development',
    categories: ['Web development', 'UI/UX', 'Application development'],
    mediaType: 'portal',
    duration: 'Live Web App',
    year: '2026',
    src: '/assets/aistudio/Creative___Tech_Journey_53c5dd6f.png',
    externalUrl: 'https://tequnora-project-gallery.lovable.app',
    summary:
      'Published TEQUNORA interactive web showcase presenting platform capabilities, visual hierarchy, responsive design, and digital project architecture.',
    details:
      'Live web application referenced as an operational web development and UI/UX artifact showcasing responsive layout systems and direct digital project navigation.',
    highlights: ['Responsive Web Design', 'Interactive Gallery', 'Live URL'],
    featured: true,
  },
  {
    id: 'portal-platform-hub',
    title: 'TEQUNORA Platform Portal — Client & Service Ecosystem',
    series: 'TEQUNORA Systems Engineering',
    primaryCategory: 'Software engineering',
    categories: ['Software engineering', 'Application development', 'Web development', 'UI/UX'],
    mediaType: 'portal',
    duration: 'Live Portal',
    year: '2026',
    src: '/assets/aistudio/Tequnora_Channel_Media_Production_Logo_86c6725f.png',
    externalUrl: 'https://tequnora-platform-in-0su7.bolt.host',
    summary:
      'Integrated digital service application demonstrating structured portal architecture, interactive client navigation, and scalable platform design.',
    details:
      'Deployed reference portal demonstrating multi-service software architecture, structured UI components, and cross-device web application accessibility.',
    highlights: ['Full-Stack Architecture', 'Application Portal', 'UI/UX Systems'],
  },
  {
    id: 'asset-channel-logo',
    title: 'Tequnora Channel Media Production — Brand Identity Emblem',
    series: 'TEQUNORA Brand & Visual Identity',
    primaryCategory: 'Graphic design',
    categories: ['Graphic design'],
    mediaType: 'image',
    duration: 'Brand System',
    year: '2026',
    src: '/assets/aistudio/Tequnora_Channel_Media_Production_Logo_86c6725f.png',
    summary:
      'Official Tequnora Channel Media Production emblem uniting cinema camera, studio microphone, film strip, and typography lockups for video, cinema, image, and music divisions.',
    details:
      'Designed as the central visual mark for TEQUNORA MEDIA across YouTube thumbnails, video intros, social profiles, and digital web headers.',
    highlights: ['Logo Design', 'Brand Identity', 'Media Lockup'],
  },
  {
    id: 'asset-creative-journey-poster',
    title: 'Creative & Tech Journey — Promotional Key Visual',
    series: 'TEQUNORA Campaign Graphics',
    primaryCategory: 'Graphic design',
    categories: ['Graphic design', 'UI/UX'],
    mediaType: 'image',
    duration: 'Campaign Poster',
    year: '2026',
    src: '/assets/aistudio/Creative___Tech_Journey_53c5dd6f.png',
    summary:
      'High-impact promotional campaign graphic presenting TEQUNORA’s combined software engineering and creative media services under the "Code. Create. Capture. Build. Innovate. Inspire." banner.',
    details:
      'Promotional key visual uniting photography, filmmaking, coding, UI/UX, and studio production icons into a broadcast-ready channel banner.',
    highlights: ['Promotional Poster', 'Digital Marketing Graphic', 'Visual Communication'],
  },
  {
    id: 'vid-08',
    title: 'Kenya 2030 — Youth Builders of Tomorrow',
    series: 'The Vision 2030 · Full Narration Cut',
    primaryCategory: 'Film making',
    categories: ['Film making', 'Video production', 'Cinematography'],
    mediaType: 'video',
    duration: '07:24',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__8__2c12daa4.mp4',
    summary:
      'Comprehensive narrative documentary highlighting software engineering, AI, cybersecurity, robotics, renewable energy, modern agriculture, and financial stewardship across all 47 counties.',
    details:
      'Full 7-minute documentary cut blending scripted narration, multi-scene storytelling, motion lower-thirds, and spatial audio mastering.',
    highlights: ['Multi-Scene Narrative', 'Motion Graphics', 'Documentary Sound Design'],
  },
  {
    id: 'vid-12',
    title: 'A New Generation Rising — Skills & Wealth',
    series: 'The Vision 2030 · Youth Documentary',
    primaryCategory: 'Film making',
    categories: ['Film making', 'Video production'],
    mediaType: 'video',
    duration: '02:56',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__12__-_Copy_ce4f2f1e.mp4',
    summary:
      'In-depth editorial cut emphasizing real-world engineering, robotics, digital finance, and community entrepreneurship as engines of growth.',
    details:
      'Narrative documentary film highlighting youth innovators, engineering workspaces, and visual data presentations.',
    highlights: ['Editorial Storytelling', 'Broadcast Voiceover', 'Data Tablet UI'],
  },
  {
    id: 'vid-09',
    title: 'Episode Teaser — Next Generation Action',
    series: 'The Vision 2030 · Series Teaser',
    primaryCategory: 'Video production',
    categories: ['Video production', 'Film making'],
    mediaType: 'video',
    duration: '00:10',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__9__-_Copy_3f464a8e.mp4',
    summary:
      'Tactical command room briefing and countdown HUD sequence introducing the next chapter of The Vision 2030 Movie Series.',
    details:
      'Short promotional teaser spot using kinetic countdown titles and dramatic lighting cuts.',
    highlights: ['HUD Interface VFX', 'Countdown Motion', 'Series Bumper'],
  },
  {
    id: 'vid-10',
    title: 'Clean Energy & Smart Urban Corridors',
    series: 'Kenya Vision 2030 · Infrastructure',
    primaryCategory: 'Cinematography',
    categories: ['Cinematography', 'Video production'],
    mediaType: 'video',
    duration: '00:15',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__10__f0d5d2bb.mp4',
    summary:
      'Visualizing solar micro-grids, high-speed rail corridors, Silicon Savannah collaborative hubs, and green residential districts.',
    details:
      'Aerial-style motion choreography and architectural visual framing for sustainable urban infrastructure concepts.',
    highlights: ['Smart Grid Visualization', 'Urban Architectural Render', 'Aerial Transitions'],
  },
  {
    id: 'vid-13',
    title: 'High-Tech Agriculture & Renewable Ecosystems',
    series: 'Kenya Vision 2030 · Sustainability',
    primaryCategory: 'Video production',
    categories: ['Video production', 'Cinematography'],
    mediaType: 'video',
    duration: '00:26',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__13__d4d789a2.mp4',
    summary:
      'Drone-assisted precision farming, automated hydroponic systems, wind turbines, and AI-enabled economic collaboration.',
    details:
      'Commercial showcase video blending sustainability footage with rhythmic post-production cuts.',
    highlights: ['AgriTech Drones', 'Clean Energy Integration', 'Digital Finance'],
  },
  {
    id: 'vid-20',
    title: 'Cyber Command — Next Episode Preview',
    series: 'The Vision 2030 · Thriller Sequence',
    primaryCategory: 'Cinematography',
    categories: ['Cinematography', 'Film making'],
    mediaType: 'video',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__20__-_Copy_ecababe8.mp4',
    summary:
      'High-tension futuristic operations center clip featuring holographic telemetry sweeps and dramatic character framing.',
    details:
      'Tension-driven cinematography reel combining atmospheric lighting and UI hologram overlays.',
    highlights: ['Holographic Console', 'Cinematic Tension', 'Teaser Transition'],
  },
  {
    id: 'vid-21',
    title: 'The Future Is Now — Action Sequence',
    series: 'The Vision 2030 · Movie Series',
    primaryCategory: 'Film making',
    categories: ['Film making', 'Cinematography'],
    mediaType: 'video',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__21__c5f18cf8.mp4',
    summary:
      'Global telemetry globe, tactical leadership dialogue, and futuristic aerial fleet sequence leading into the Vision 2030 title card.',
    details:
      'Dramatic short film sequence combining dialogue direction, orchestral sound sting, and CGI fleet compositing.',
    highlights: ['Global Hologram UI', 'Aerial Fleet VFX', 'Orchestral Sting'],
  },
  {
    id: 'vid-14',
    title: 'Prepare Today, Prosper Tomorrow',
    series: 'Kenya 2030 · Core Anthem',
    primaryCategory: 'Video production',
    categories: ['Video production'],
    mediaType: 'video',
    duration: '00:09',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__14__-_Copy_2c12daa4.mp4',
    summary:
      'Concise anthem spot spotlighting robotics labs, precision soil telemetry, financial education, and collaborative project modeling.',
    details: 'Fast-cut promotional spot engineered for social and web hero playback.',
    highlights: ['Fast-Cut Montage', 'Title Typography', '47 Counties Motif'],
  },
  {
    id: 'vid-15',
    title: 'Opportunity Across Every Corner',
    series: 'Kenya 2030 · Communities',
    primaryCategory: 'Video production',
    categories: ['Video production'],
    mediaType: 'video',
    duration: '00:09',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__15__20684ff5.mp4',
    summary:
      'Showcasing modern commuter rail, solar-powered neighborhoods, and connected local enterprises thriving across every region.',
    details: 'Promotional commercial spot focusing on connected regional commerce.',
    highlights: ['Community Focus', 'Kinetic Lower-Thirds', 'Clean Lighting'],
  },
  {
    id: 'vid-17',
    title: 'Development Measured in Human Impact',
    series: 'Nairobi 2030 · Civic Spot',
    primaryCategory: 'Video production',
    categories: ['Video production'],
    mediaType: 'video',
    duration: '00:09',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__17__a0462086.mp4',
    summary:
      'Connecting modern scientific research, sustainable farming, and urban renewal directly to everyday family prosperity.',
    details: 'Warm civic storytelling spot balanced with crisp typography lockups.',
    highlights: ['Human-Centered Cut', 'Nairobi Skyline', 'Color Grading'],
  },
  {
    id: 'vid-18',
    title: 'Every Transformation Begins With a Vision',
    series: 'Vision 2030 · Architectural Prelude',
    primaryCategory: 'Cinematography',
    categories: ['Cinematography'],
    mediaType: 'video',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__18__240367b5.mp4',
    summary:
      'Elevated monorail networks, vertical forest towers, and interactive tablet inspection scenes set at golden hour.',
    details: 'Architectural visual study highlighting golden-hour color grading and tablet compositing.',
    highlights: ['Vertical Forest Towers', 'Golden Hour Lighting', 'AR Glass Inspection'],
  },
  {
    id: 'vid-19',
    title: 'Cities Built for Better Living',
    series: 'Vision 2030 · Smart Urbanism',
    primaryCategory: 'Cinematography',
    categories: ['Cinematography'],
    mediaType: 'video',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__19__b23ce23b.mp4',
    summary:
      'Architectural visualization of multi-tier transit, green waterways, and augmented engineering blueprints.',
    details: 'Short visual showcase pairing transit architecture with AR blueprint overlays.',
    highlights: ['AR Blueprint Overlay', 'Transit Engineering', 'Title Lockup'],
  },
  {
    id: 'vid-22',
    title: 'Your Time Is Now — Youth Call to Action',
    series: 'The Vision 2030 · Leadership Spot',
    primaryCategory: 'Video production',
    categories: ['Video production', 'Film making'],
    mediaType: 'video',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__22__ce33bf84.mp4',
    summary:
      'Direct-to-camera motivational message calling on young builders and innovators to prepare for the opportunities of tomorrow.',
    details: 'Direct studio address cut combining crisp key lighting and clean lower-third motion.',
    highlights: ['Studio Lighting', 'Lower-Third Motion', 'Direct Address'],
  },
];

export const PROJECT_EVIDENCE_VIDEOS: ProjectEvidenceVideo[] = [
  {
    id: 'vid-youtube-featured',
    title: 'TEQUNORA Channel Showcase — Featured YouTube Project',
    series: 'Tequnora Channel · YouTube Production',
    category: 'Cinematic Series',
    duration: 'YouTube',
    year: '2026',
    src: 'https://www.youtube.com/embed/3C2N5W9Scjw?rel=0',
    youtubeId: '3C2N5W9Scjw',
    externalUrl: 'https://youtu.be/3C2N5W9Scjw?si=P9A_D6gQG-GUz0n4',
    summary:
      'Official TEQUNORA Channel YouTube production attached directly as verified project evidence—watch inline while exploring our creative media and engineering work.',
    highlights: ['YouTube Embed', 'Videography & Cinema', 'Storytelling'],
    featured: true,
  },
  {
    id: 'vid-master-trailer',
    title: 'The Vision 2030 — Master Cinematic Production',
    series: 'Tequnora Channel · Flagship Feature',
    category: 'Cinematic Series',
    duration: '01:02',
    year: '2026',
    src: '/assets/aistudio/videoplayback__7__-_Copy_31ef37d8.mp4',
    summary:
      'Flagship Tequnora Channel media production showcasing futuristic Nairobi architecture, AI 2030 workspaces, Project Kifaru intelligence rooms, smart agriculture, and high-speed transit.',
    highlights: ['AI Cinema Direction', 'Holographic VFX', '4K Broadcast Grading'],
    featured: true,
  },
  {
    id: 'vid-08',
    title: 'Kenya 2030 — Youth Builders of Tomorrow',
    series: 'The Vision 2030 · Full Narration Cut',
    category: 'Youth & Economy',
    duration: '07:24',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__8__2c12daa4.mp4',
    summary:
      'Comprehensive narrative documentary highlighting software engineering, AI, cybersecurity, robotics, renewable energy, modern agriculture, and financial stewardship across all 47 counties.',
    highlights: ['Multi-Scene Narrative', 'Motion Graphics', 'Documentary Sound Design'],
    featured: true,
  },
  {
    id: 'vid-09',
    title: 'Episode Teaser — Next Generation Action',
    series: 'The Vision 2030 · Series Teaser',
    category: 'Teasers & Briefings',
    duration: '00:10',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__9__-_Copy_3f464a8e.mp4',
    summary:
      'Tactical command room briefing and countdown HUD sequence introducing the next chapter of The Vision 2030 Movie Series.',
    highlights: ['HUD Interface VFX', 'Countdown Motion', 'Series Bumper'],
  },
  {
    id: 'vid-10',
    title: 'Clean Energy & Smart Urban Corridors',
    series: 'Kenya Vision 2030 · Infrastructure',
    category: 'Future Cities & AI',
    duration: '00:15',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__10__f0d5d2bb.mp4',
    summary:
      'Visualizing solar micro-grids, high-speed rail corridors, Silicon Savannah collaborative hubs, and green residential districts.',
    highlights: ['Smart Grid Visualization', 'Urban Architectural Render', 'Aerial Transitions'],
  },
  {
    id: 'vid-12',
    title: 'A New Generation Rising — Skills & Wealth',
    series: 'The Vision 2030 · Youth Documentary',
    category: 'Youth & Economy',
    duration: '02:56',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__12__-_Copy_ce4f2f1e.mp4',
    summary:
      'In-depth editorial cut emphasizing real-world engineering, robotics, digital finance, and community entrepreneurship as engines of national growth.',
    highlights: ['Editorial Storytelling', 'Broadcast Voiceover', 'Data Tablet UI'],
  },
  {
    id: 'vid-13',
    title: 'High-Tech Agriculture & Renewable Ecosystems',
    series: 'Kenya Vision 2030 · Sustainability',
    category: 'Future Cities & AI',
    duration: '00:26',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__13__d4d789a2.mp4',
    summary:
      'Drone-assisted precision farming, automated hydroponic systems, wind turbines, and AI-enabled economic collaboration.',
    highlights: ['AgriTech Drones', 'Clean Energy Integration', 'Digital Finance'],
  },
  {
    id: 'vid-14',
    title: 'Prepare Today, Prosper Tomorrow',
    series: 'Kenya 2030 · Core Anthem',
    category: 'Youth & Economy',
    duration: '00:09',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__14__-_Copy_2c12daa4.mp4',
    summary:
      'Concise anthem spot spotlighting robotics labs, precision soil telemetry, financial education, and collaborative project modeling.',
    highlights: ['Fast-Cut Montage', 'Title Typography', '47 Counties Motif'],
  },
  {
    id: 'vid-15',
    title: 'Opportunity Across Every Corner',
    series: 'Kenya 2030 · Communities',
    category: 'Youth & Economy',
    duration: '00:09',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__15__20684ff5.mp4',
    summary:
      'Showcasing modern commuter rail, solar-powered neighborhoods, and connected local enterprises thriving across every region.',
    highlights: ['Community Focus', 'Kinetic Lower-Thirds', 'Clean Lighting'],
  },
  {
    id: 'vid-17',
    title: 'Development Measured in Human Impact',
    series: 'Nairobi 2030 · Civic Spot',
    category: 'Youth & Economy',
    duration: '00:09',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__17__a0462086.mp4',
    summary:
      'Connecting modern scientific research, sustainable farming, and urban renewal directly to everyday family prosperity.',
    highlights: ['Human-Centered Cut', 'Nairobi Skyline', 'Color Grading'],
  },
  {
    id: 'vid-18',
    title: 'Every Transformation Begins With a Vision',
    series: 'Vision 2030 · Architectural Prelude',
    category: 'Future Cities & AI',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__18__240367b5.mp4',
    summary:
      'Elevated monorail networks, vertical forest towers, and interactive tablet inspection scenes set at golden hour.',
    highlights: ['Vertical Forest Towers', 'Golden Hour Lighting', 'AR Glass Inspection'],
  },
  {
    id: 'vid-19',
    title: 'Cities Built for Better Living',
    series: 'Vision 2030 · Smart Urbanism',
    category: 'Future Cities & AI',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__19__b23ce23b.mp4',
    summary:
      'Architectural visualization of multi-tier transit, green waterways, and augmented engineering blueprints.',
    highlights: ['AR Blueprint Overlay', 'Transit Engineering', 'Title Lockup'],
  },
  {
    id: 'vid-20',
    title: 'Cyber Command — Next Episode Preview',
    series: 'The Vision 2030 · Thriller Sequence',
    category: 'Teasers & Briefings',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__20__-_Copy_ecababe8.mp4',
    summary:
      'High-tension futuristic operations center clip featuring holographic telemetry sweeps and dramatic character framing.',
    highlights: ['Holographic Console', 'Cinematic Tension', 'Teaser Transition'],
  },
  {
    id: 'vid-21',
    title: 'The Future Is Now — Action Sequence',
    series: 'The Vision 2030 · Movie Series',
    category: 'Cinematic Series',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__21__c5f18cf8.mp4',
    summary:
      'Global telemetry globe, tactical leadership dialogue, and futuristic aerial fleet sequence leading into the Vision 2030 title card.',
    highlights: ['Global Hologram UI', 'Aerial Fleet VFX', 'Orchestral Sting'],
  },
  {
    id: 'vid-22',
    title: 'Your Time Is Now — Youth Call to Action',
    series: 'The Vision 2030 · Leadership Spot',
    category: 'Youth & Economy',
    duration: '00:07',
    year: '2026',
    src: '/assets/aistudio/WhatsApp_Video_2026-11-30_at_07.51.38__22__ce33bf84.mp4',
    summary:
      'Direct-to-camera motivational message calling on young builders and innovators to prepare for the opportunities of tomorrow.',
    highlights: ['Studio Lighting', 'Lower-Third Motion', 'Direct Address'],
  },
];

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/search/results/companies/?keywords=TEQUNORA%20MEDIA',
    label: 'Explore TEQUNORA Media on LinkedIn',
    description: 'Corporate updates, technology partnerships, and digital ecosystem announcements.',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com/results?search_query=TEQUNORA+MEDIA',
    label: 'Watch TEQUNORA Media on YouTube',
    description: 'The Vision 2030 Movie Series, Live UI showreels, and media productions.',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    url: 'https://www.instagram.com/',
    label: 'Connect on Instagram',
    description: 'Visual identity highlights, motion reels, and creative design snapshots.',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    url: 'https://www.tiktok.com/search?q=TEQUNORA%20MEDIA',
    label: 'Discover TEQUNORA Media on TikTok',
    description: 'Short-form visual trailers, UI motion clips, and behind-the-scenes edits.',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    url: 'https://x.com/search?q=TEQUNORA%20MEDIA',
    label: 'Search TEQUNORA Media on X',
    description: 'Platform releases, real-time insights, and global tech community conversations.',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    url: 'https://www.facebook.com/search/pages/?q=TEQUNORA%20MEDIA',
    label: 'Find TEQUNORA Media on Facebook',
    description: 'Community updates, regional project showcases, and digital service announcements.',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    url: 'https://www.pinterest.com/search/users/?q=TEQUNORA%20MEDIA',
    label: 'Explore TEQUNORA Media on Pinterest',
    description: 'Visual moodboards, UI architecture inspirations, and brand production boards.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-pricing-models',
    code: '01',
    category: 'Pricing Models',
    scopeNote: 'Custom Quotes · Milestone Tiers · Retainers',
    question: 'How does TEQUNORA structure pricing across software, Live UI, and media projects?',
    answer: [
      'TEQUNORA offers three flexible engagement models so organizations and creators only pay for the exact scope and cadence they require: custom scope-based quotes, milestone-gated project tiers, and ongoing monthly retainers.',
      'After you submit your brief through the 8-Step Client Guidelines form, our team evaluates service complexity, integrations, Live UI modules, and production requirements before issuing an itemized proposal with clear deliverables.',
    ],
    highlights: [
      'Custom Quotes: Tailored fixed-scope proposals for standalone websites, bespoke software, or single-shoot film and photography campaigns.',
      'Milestone Tiers: Phased billing split across Planning & Architecture, Active Build or Production, QA & Revisions, and Final Deployment.',
      'Monthly Retainers: Dedicated capacity for ongoing feature engineering, backend maintenance, Live UI iterations, and recurring media output.',
    ],
    action: {
      label: 'Request a Custom Quote',
      target: 'prefill-quote',
      prefillNote: 'Custom Quote & Milestone Tier Proposal Request',
    },
  },
  {
    id: 'faq-typical-timelines',
    code: '02',
    category: 'Timelines',
    scopeNote: 'Delivery Windows · Sprint Cadence',
    question: 'What are the typical turnaround timelines for websites, apps, and video productions?',
    answer: [
      'Delivery schedules depend on scope, number of selected services, and asset readiness. Most projects follow predictable sprint windows with weekly checkpoints inside your Client Dashboard.',
      'When you select Priority or Enterprise urgency during intake, we align parallel engineering and creative production tracks to shorten critical-path delivery.',
    ],
    highlights: [
      'Creative Media, Photography & Short-Form Video Production: 5 to 14 business days from shoot or raw footage handoff.',
      'Web Design, Landing Platforms & Live UI Enhancements: 2 to 5 weeks including responsive QA and reduced-motion verification.',
      'Full-Stack Applications, Custom Systems & Databases: 4 to 10+ weeks structured in reviewed two-week milestones.',
    ],
  },
  {
    id: 'faq-engagement-steps',
    code: '03',
    category: 'Engagement Process',
    scopeNote: 'Steps 1–8 · Guided Intake',
    question: 'How does the 8-Step Service Engagement Process work from first inquiry to launch?',
    answer: [
      'Every project moves through our structured 8-Step Client Guidelines pipeline: from capturing client contact details and project objectives (Steps 1–2) to defining visual branding, core features, reference materials, and Live UI preferences (Steps 3–8).',
      'Once submitted, your brief generates a unique reference code (such as TEQ-2030-...) and immediately enters review in the TEQUNORA Workspace Portal so you can monitor status transitions from Submitted through Assessment, In Development, Preview & Refinement, and Deployed.',
    ],
    highlights: [
      'Discovery & Brief Alignment (Steps 1–4): Scope confirmation, target users, visual language, and technical architecture.',
      'Execution & Review (Steps 5–7): Reference alignment, live staging previews, testing, debugging, and iterative feedback.',
      'Handoff & Launch (Step 8): Final approval, asset/code delivery, documentation, and post-launch support.',
    ],
    action: {
      label: 'Start Step 1 Project Intake',
      target: 'guidelines',
    },
  },
  {
    id: 'faq-milestone-payments',
    code: '04',
    category: 'Pricing Models',
    scopeNote: 'Billing Schedule · Transparency',
    question: 'How do milestone-gated payment tiers protect both quality and budget?',
    answer: [
      'Rather than requiring 100% upfront payment for multi-week builds, milestone tiers tie every invoice directly to verified, reviewable progress.',
      'Clients inspect interactive staging deployments, design prototypes, or rough video cuts at each checkpoint before authorizing the next phase, keeping budget predictability and delivery accountability aligned.',
    ],
    highlights: [
      'Phase 1 — Discovery & Kickoff Deposit: Secures project allocation, architecture blueprint, and production schedule.',
      'Phase 2 — Mid-Build / Production Cut Milestone: Triggered upon delivery of interactive frontend/backend builds or draft edits.',
      'Phase 3 — Final QA & Launch Sign-Off: Released once testing, performance checks, and final approvals are complete.',
    ],
  },
  {
    id: 'faq-retainer-plans',
    code: '05',
    category: 'Pricing Models',
    scopeNote: 'Continuous Support · Growth',
    question: 'When should a client choose an ongoing retainer instead of a one-time project quote?',
    answer: [
      'A retainer fits best when your organization needs continuous engineering velocity, regular UI/UX enhancements, database administration, software debugging, or recurring media campaigns after initial launch.',
      'Retainer partners receive priority turnaround queues, scheduled monthly strategy check-ins, and flexible hours that can shift between software development and creative media production as priorities evolve.',
    ],
  },
  {
    id: 'faq-combine-services',
    code: '06',
    category: 'Scope & Support',
    scopeNote: '13 Core Services · Unified Team',
    question: 'Can we bundle software engineering with videography, photography, or branding in one engagement?',
    answer: [
      'Yes. Combining creative media with software engineering is one of TEQUNORA’s core strengths. You can toggle any combination of our 13 dedicated services—such as pairing Web Design & Development (04) and UI/UX (10) with Videography & Cinematography (01) and Graphic Projects (11)—in a single unified brief.',
      'Having one multidisciplinary team direct both the visual storytelling and the technical build eliminates handoff delays and keeps messaging consistent across web platforms, apps, and video reels.',
    ],
  },
  {
    id: 'faq-live-ui-upgrade',
    code: '07',
    category: 'Scope & Support',
    scopeNote: 'Live UI Lab · Existing Sites',
    question: 'Can TEQUNORA upgrade an existing website with Live UI motion without rebuilding everything?',
    answer: [
      'Yes. Our Live UI & Immersive Experience Development modules can be integrated directly into an existing web application, portfolio, landing page, or dashboard—just share your live URL in Step 5 of the intake form.',
      'Every motion enhancement is built using compositor-friendly transforms, accessible focus controls, and automatic Reduced Motion support so performance stays crisp across mobile and desktop browsers.',
    ],
  },
  {
    id: 'faq-client-preparation',
    code: '08',
    category: 'Engagement Process',
    scopeNote: 'Onboarding · Asset Checklist',
    question: 'What information or materials should we prepare before submitting a project enquiry?',
    answer: [
      'You do not need complete technical specifications to start—a clear description of your goal and intended audience is enough to begin consultation.',
      'If you already have brand guidelines, logos, existing URLs, reference screenshots, or sample media files, you can attach filenames and links directly inside Step 5 and Step 6 of the intake form.',
    ],
    highlights: [
      'Primary project goal and target audience overview.',
      'Preferred timeline window or upcoming launch date.',
      'Selected services (01–13) and desired Live UI interaction feel.',
      'Any existing links, brand colors, or reference media assets.',
    ],
  },
  {
    id: 'faq-tracking-and-revisions',
    code: '09',
    category: 'Engagement Process',
    scopeNote: 'Workspace Portal · Revisions',
    question: 'How do clients review work in progress, request revisions, and track project status?',
    answer: [
      'Registered clients can sign into the Client & Admin Workspace Portal anytime using a free account to inspect submitted enquiries, review attached deliverables, and follow live stage updates from Submitted through Assessment, In Development, Preview & Refinement, and Deployed.',
      'Structured feedback windows are built into every milestone tier so visual edits, UI refinements, and software adjustments are captured cleanly before final launch.',
    ],
    action: {
      label: 'Open Client Workspace Portal',
      target: 'workspace',
    },
  },
  {
    id: 'faq-ownership-and-timeline-changes',
    code: '10',
    category: 'Timelines',
    scopeNote: 'IP Ownership · Scope Changes',
    question: 'Who owns the final source code, databases, and media files—and how are scope changes handled?',
    answer: [
      'Upon completion of the agreed milestone payments, clients receive full ownership and production access to bespoke source codebases, configured backend schemas, and finalized photography or video deliverables created specifically for their engagement.',
      'If new features or extra shoot days emerge mid-project, we issue a clear addendum outlining timeline impact and optional milestone adjustments before any additional work begins.',
    ],
  },
];
