/* ==========================================================================
   Portfolio Content Data — Warm, Clear, Realistic Voice
   ========================================================================== */

window.PORTFOLIO_DATA = {
  profile: {
    name: 'Shayan Mirzaie',
    email: 'shayan.mirzaie1998@gmail.com',
    devtoUsername: 'leopold2',
    links: {
      github: 'https://github.com/shayan1998',
      linkedin: 'https://www.linkedin.com/in/shayan-mirzaie-268508154/',
      devto: 'https://dev.to/leopold2',
      medium: 'https://medium.com/@shayan.mirzaie1998',
      virgool: 'https://virgool.ir/@shayan-mirzaie',
    },
  },

  lensCopy: {
    overview: {
      headline: 'Hi, I’m Shayan — I build fast web products and lead the teams behind them.',
      lead:
        'I’ve spent the past 7+ years working on high-traffic frontend apps, currently leading the Discovery frontend team at SnappFood. I care a lot about clean architecture, helping engineers grow, and building practical AI tools that make daily work smoother.',
      glance: {
        badge: 'Overview',
        title: 'Right now',
        rows: [
          { label: 'Role', value: 'Frontend Lead @ SnappFood' },
          { label: 'Scale', value: '20M+ MAU · 500K+ daily orders' },
          { label: 'Focus', value: 'Architecture & AI-native tooling' },
          { label: 'Availability', value: 'Open to remote & relocation' },
        ],
        pills: ['Next.js', 'TypeScript', 'Node.js', 'AI SDLC'],
      },
    },
    lead: {
      headline: 'Helping teams ship calmly and grow their careers.',
      lead:
        'I lead 6 frontend engineers at SnappFood, focusing on clear technical direction, honest feedback, and transparent growth paths. Over the past few years I’ve helped 5 teammates get promoted, reshaped how we hire, and built habits that keep multiple squads moving smoothly.',
      glance: {
        badge: 'Leadership',
        title: 'How I lead',
        rows: [
          { label: 'Team', value: '6 frontend engineers (Discovery)' },
          { label: 'Growth', value: '5 engineers promoted via mentorship' },
          { label: 'Hiring', value: '20+ interviews · calibrated loop' },
          { label: 'Strategy', value: '6-month Frontend Plan & role template' },
        ],
        pills: ['Mentoring', 'Hiring', 'Roadmaps', 'ADRs'],
      },
    },
    architect: {
      headline: 'Still close to the code — architecture, speed, and developer tools.',
      lead:
        'Even as a lead, I stay hands-on with React, Next.js, TypeScript, and Node.js. Most of my technical work goes into untangling large codebases, making heavy pages noticeably faster, speeding up releases, and building practical AI tools like Ariadne.',
      glance: {
        badge: 'Architecture',
        title: 'Under the hood',
        rows: [
          { label: 'Platform', value: 'Clean Architecture + DDD · Turborepo' },
          { label: 'Speed', value: '-40% JS bundle · ~40% CWV lift' },
          { label: 'Delivery', value: 'On-demand daily deploys · -50% CI' },
          { label: 'Tools', value: 'Ariadne · namespaced-storage' },
        ],
        pills: ['React', 'Next.js', 'Turborepo', 'Node.js BFF'],
      },
    },
  },

  archLayers: [
    {
      id: 'domains',
      icon: 'layers',
      title: 'Clean Architecture + DDD',
      sub: '5+ product teams · 12 engineers',
      badge: 'Core Architecture',
      detailTitle: 'Giving teams room to ship without stepping on each other',
      detailDesc:
        'When 5+ squads work in the same Next.js app, tight coupling slows everyone down. I’m restructuring the customer app around clear domain boundaries so each team owns its piece.',
      bullets: [
        'Clear domain ownership across squads, with a realistic path toward Module Federation.',
        'Shared packages live in a Turborepo monorepo and ship through our private Nexus registry.',
      ],
    },
    {
      id: 'bff',
      icon: 'server',
      title: 'Vendor & Layout Services',
      sub: 'Node.js · TypeScript service layer',
      badge: 'Service Layer',
      detailTitle: 'Keeping backend changes from breaking the UI',
      detailDesc:
        'During our monorepo migration, I designed the Vendor and Layout services in Node.js and TypeScript so frontend code talks to clean, predictable contracts instead of raw backend APIs.',
      bullets: [
        'Turned messy upstream responses into simple, typed contracts the UI can rely on.',
        'Made it much easier to roll out our customer-app redesign step by step (~50% live).',
      ],
    },
    {
      id: 'perf',
      icon: 'gauge',
      title: 'Performance & Web Vitals',
      sub: '-40% JS bundle · ~40% CWV lift',
      badge: 'Performance',
      detailTitle: 'Making heavy pages feel fast for 20M+ users',
      detailDesc:
        'Homepage and search are where most SnappFood orders start, so sluggish JavaScript shows up directly in how the app feels.',
      bullets: [
        'Trimmed the Discovery JS bundle by 40% and improved Core Web Vitals by ~40% on homepage and search.',
        'Earlier at Podro (25K+ shops), refactored the storefront to bring key pages into Google’s "Good" CWV range.',
      ],
    },
    {
      id: 'delivery',
      icon: 'rocket',
      title: 'Release & Observability',
      sub: 'Bi-weekly → On-demand daily',
      badge: 'Delivery',
      detailTitle: 'Shipping smaller, safer, and way more often',
      detailDesc:
        'I took ownership of releases across our customer, vendor, and back-office apps so deploying stopped being a stressful bi-weekly event.',
      bullets: [
        'Built a reliable release & rollback flow that moved us to on-demand daily deploys and cut CI time ~50%.',
        'Improved production visibility with Sentry, Elastic, RudderStack, and GrowthBook feature flags.',
      ],
    },
  ],

  ariadneShells: {
    plugin: {
      label: 'Agent Plugin',
      pipeline: ['BRD / PRD', 'Ariadne Core', 'Agent Skill', 'Jira Tree'],
      summary:
        'Lives right inside coding agents like Claude Code, so engineers can turn a product doc into scoped Jira tasks without switching tabs.',
    },
    sdk: {
      label: 'AI SDK',
      pipeline: ['Product Spec', 'Ariadne Core', 'Typed SDK', 'Automation'],
      summary:
        'Wraps the exact same analysis core as a clean TypeScript SDK that plugs into internal scripts and planning workflows.',
    },
    web: {
      label: 'Web UI',
      pipeline: ['Uploaded Doc', 'Ariadne Core', 'Review UI', '1-Click Sync'],
      summary:
        'A simple web workspace where PMs and leads can review the generated epics and stories, tweak them, and push to Jira in one click.',
    },
  },

  storageTabs: {
    api: {
      label: 'Type-Safe API',
      code: `import { createNamespace } from 'namespaced-storage';

const discovery = createNamespace('discovery', {
  recentSearches: [] as string[],
  cityId: null as number | null,
});

discovery.set('cityId', 104);`,
    },
    eslint: {
      label: 'ESLint Rule',
      code: `// Keeps raw localStorage out of app code
rules: {
  'namespaced-storage/no-raw-storage': 'error'
}`,
    },
    cli: {
      label: 'CLI Audit',
      code: `$ npx namespaced-storage audit ./apps/customer

  Namespace    Keys   Owner Squad
  ─────────────────────────────────
  discovery      6    Discovery
  checkout       4    Checkout`,
    },
  },

  jobs: [
    {
      period: 'Nov 2025 — Present',
      company: 'SnappFood',
      scale: '20M+ MAU · 500K+ daily orders',
      role: 'Frontend Lead',
      summary:
        'I lead a team of 6 frontend engineers on Discovery, handle technical scoping, and help bring practical AI workflows into how our teams build software.',
      highlights: [
        'Worked with our CTO and directors to write the Frontend Lead role definition — now used as the template for leads in other teams.',
        'Run the six-month Frontend Plan cycle to keep roadmaps and career paths transparent; mentored 5 teammates to promotion and sat on 3 promotion panels.',
        'Interviewed 20+ candidates and reshaped our hiring loop around clear level expectations and realistic technical challenges.',
        'Architecting the restructuring of our customer web app (Next.js, Turborepo) on Clean Architecture + DDD for 5+ squads, with a clean path to Module Federation.',
        'Built Ariadne (turning product docs into Jira work), contributed plugins and skills to our internal coding agent, and wrote a Sentry plugin for Claude Code.',
      ],
      tags: ['Leadership', 'Next.js', 'Clean Architecture', 'AI Tooling'],
    },
    {
      period: 'Oct 2022 — Nov 2025',
      company: 'SnappFood',
      scale: '5+ product teams',
      role: 'Senior Frontend Engineer',
      summary:
        'Spent three years untangling legacy frontend code, speeding up the app and CI pipelines, and building key product features.',
      highlights: [
        'Led our move to a Turborepo monorepo and designed the Vendor & Layout services in Node.js/TypeScript, publishing shared packages through a private Nexus registry.',
        'Cut the Discovery JS bundle by 40% and lifted Core Web Vitals by ~40% on SnappFood’s homepage and search pages.',
        'Owned releases across customer, vendor, and back-office apps — moved from bi-weekly to daily on-demand deploys and cut CI time by ~50%.',
        'Handled on-call with release-freeze authority, resolved critical incidents, wrote postmortems, and improved observability (Sentry, Elastic, RudderStack, GrowthBook).',
        'Led frontend work for Gem, Offbox, and Meal-for-One — core revenue funnels — and drove the phased customer-app redesign (~50% shipped).',
      ],
      tags: ['TypeScript', 'Turborepo', 'Node.js BFF', 'Observability'],
    },
    {
      period: 'Mar 2022 — Oct 2022',
      company: 'Podro',
      scale: '25K+ active shops',
      role: 'Frontend Engineer',
      summary:
        'Worked on the storefront powering 25,000+ social-commerce shops — cleaned up old bugs, improved caching, and got Core Web Vitals into the "Good" range.',
      highlights: [],
      tags: ['React', 'Next.js', 'Core Web Vitals', 'Mentorship'],
    },
    {
      period: 'Sep 2021 — Feb 2022',
      company: 'Hamrah Machine',
      scale: '150+ screens',
      role: 'Frontend Engineer',
      summary:
        'Built 15+ multi-step automotive services across Vue and React Native, and added CodePush so we could ship urgent mobile fixes without waiting on app stores.',
      highlights: [],
      tags: ['Vue', 'React Native', 'CodePush'],
    },
    {
      period: '2019 — 2022',
      company: 'Digital Menu Startup · Beautiverse · Asenadev',
      scale: 'Co-founder & Web/Mobile',
      role: 'Co-founder, Full-Stack & Frontend Engineer',
      summary:
        'Co-founded an online restaurant menu product end-to-end, built Beautiverse (a barber booking app for Canada), and shipped 4 web & mobile client apps at Asenadev.',
      highlights: [],
      tags: ['Full-Stack', 'React', 'Vue', 'React Native'],
    },
  ],

  education: [
    {
      degree: 'M.Sc. in Computer Engineering',
      school: 'Ahrar Institute of Technology and Higher Education',
      period: '2021 — 2024',
      level: 'Master’s Degree',
    },
    {
      degree: 'B.Sc. in Computer Science',
      school: 'University of Guilan',
      period: '2016 — 2021',
      level: 'Bachelor’s Degree',
    },
  ],

  thoughts: [
    {
      category: 'ai',
      label: 'AI',
      quote: 'The model forgets. The system remembers.',
      body: 'Good AI engineering isn’t clever prompting — it’s designing clean context, caching, and memory that agents can reliably work with.',
      context: 'From AI Memory in a Nutshell',
    },
    {
      category: 'ai',
      label: 'AI',
      quote: 'AI didn’t kill code review — it killed syntax review.',
      body: 'When agents write clean syntax in seconds, our real job in review is checking boundaries, failure modes, and whether we’ll still like this code in a year.',
      context: 'From Code Review in the AI Era',
    },
    {
      category: 'leadership',
      label: 'Leadership',
      quote: 'Senior engineers need sponsorship, not just advice.',
      body: 'Mentoring helps someone solve today’s problem. Sponsorship puts their name forward when career-shaping scope is on the table.',
      context: 'From Beyond Mentorship',
    },
    {
      category: 'leadership',
      label: 'Leadership',
      quote: 'Leadership starts long before the title.',
      body: 'Clearing up ambiguity, writing the doc nobody wanted to write, and unblocking nearby teams is what builds trust — the title comes later.',
      context: 'From Leadership Before the Title',
    },
    {
      category: 'architecture',
      label: 'Architecture',
      quote: 'Architecture is really about helping people work together.',
      body: 'Clean Architecture and BFFs aren’t about textbook perfection — they exist so 5 teams can deploy on Tuesday without breaking each other.',
      context: 'Notes from SnappFood',
    },
    {
      category: 'architecture',
      label: 'Architecture',
      quote: 'Conventions without tooling slowly fade away.',
      body: 'A guideline in a wiki gets forgotten in two sprints. An ESLint rule and a 5-second CLI check keep standards alive.',
      context: 'Why I built namespaced-storage',
    },
  ],

  /* Any Dev.to URL/slug substrings listed here are automatically hidden */
  excludedArticles: [
    'have-you-ever-wondered-how-an-ai-knows-what-you-told-it-in-another-chat-how-it-picks-up-an-old-309n',
  ],

  /* Instant offline fallback articles. Live Dev.to API automatically hydrates
     titles, cover images, reading times, and reactions on load. */
  fallbackArticles: [
    {
      title: 'AI Memory in a Nutshell: The Model Forgets, the System Remembers',
      description: 'A plain-English look at how LLM context windows, caching, and system memory actually work.',
      url: 'https://dev.to/leopold2',
      coverImage: '',
      publishedAt: 'Oct 2026',
      readingTime: 7,
      tags: ['ai', 'architecture'],
      category: 'ai',
    },
    {
      title: 'Code Review in the AI Era',
      description: 'Why code reviews matter even more when AI writes code — and what to focus on instead of syntax.',
      url: 'https://medium.com/@shayan.mirzaie1998',
      coverImage: '',
      publishedAt: 'Sep 2026',
      readingTime: 6,
      tags: ['ai', 'leadership'],
      category: 'ai',
    },
    {
      title: 'Stateful vs. Stateless Frontends: Designing a Food Delivery App',
      description: 'Thinking through where state actually belongs in a busy frontend app without overcomplicating it.',
      url: 'https://dev.to/leopold2',
      coverImage: '',
      publishedAt: '2026',
      readingTime: 8,
      tags: ['architecture', 'frontend'],
      category: 'architecture',
    },
    {
      title: 'What Comes After Senior? When the Career Path Is No Longer Linear',
      description: 'Honest thoughts on navigating Staff IC vs. Engineering Lead once the standard ladder ends.',
      url: 'https://dev.to/leopold2',
      coverImage: '',
      publishedAt: '2026',
      readingTime: 6,
      tags: ['leadership', 'career'],
      category: 'leadership',
    },
  ],
};
