import {
  benefits,
  btn,
  calendarBlock,
  card,
  col,
  collectionBlock,
  contact,
  ctaBand,
  faq,
  formBlock,
  h,
  heroCenter,
  heroSplit,
  legalPages,
  p,
  productBlock,
  row,
  section,
  stats,
  steps,
  testimonials,
  twoCols,
  type SiteTemplate,
  type TemplatePage,
} from './site-templates-kit.js';

/**
 * Template gallery, part 2: funnels and campaign pages – lead magnet, webinar, course sales page, event, link in bio, newsletter,
 * podcast, product launch, video sales letter, application and call booking. Funnels have no navigation (nothing leads away from the
 * goal), only the legal links in the footer. After the form the visitor goes to the "Danke" page (set when the template is applied).
 */

const thanks = (title: string, text: string, extra: ReturnType<typeof p>[] = []): TemplatePage => ({
  name: 'Thank you',
  slug: 'danke',
  seo: { title: `${title} – {{firma}}`, noindex: true },
  blocks: [heroCenter({ title, lead: text, pad: 96, bg: 'token:surface' }), ...(extra.length ? [section(row([col(12, extra)]), { width: 'narrow', pad_y: 32 })] : [])],
});
const footer = { text: '© {{firma}}' };

export const FUNNEL_TEMPLATES: SiteTemplate[] = [
  // ------------------------------------------------------------------------------------------------------------ Lead-Magnet
  {
    id: 'leadmagnet',
    name: 'Lead magnet (checklist / e-book)',
    category: 'Lead funnel',
    kind: 'funnel',
    description: 'Opt-in page with a value proposition and a form – followed by the thank-you page. For a PDF, checklist, template or mini course.',
    tags: ['Opt-in', 'Checklist', 'Email list'],
    tokens: { colors: { brand: '#2563eb', accent: '#f59e0b', surface: '#eff6ff' }, fonts: { heading: 'modern', body: 'modern' }, radius: { sm: 8, md: 14, lg: 24 } },
    footer,
    needs: ['form'],
    form: 'optin',
    thanks: 'danke',
    legal: ['impressum', 'datenschutz'],
    pages: [
      {
        name: 'Opt-in',
        slug: 'start',
        seo: { title: 'Free: the checklist for {{firma}}', description: 'Sign up and get the checklist instantly by email.' },
        blocks: [
          heroSplit({ eyebrow: 'Free download', title: 'The 10-point checklist for getting started', lead: 'Everything on one page: what you really need, in what order, and which mistakes you can avoid.', aside: [formBlock('Get it free now', {})], bg: 'token:surface', note: 'No spam. You can unsubscribe at any time.' }),
          benefits('What you\'ll get', [['✅', 'A clear roadmap', 'Ten steps that build on each other.'], ['⏱️', 'Time saved', 'No more searching for what comes first.'], ['🎯', 'Typical mistakes', 'I\'ll show you where most people trip up.']]),
          testimonials('What others say', [['Finally a roadmap that isn\'t overwhelming.', 'Sabine K.'], ['Short, concrete, immediately actionable.', 'Markus T.']], { bg: 'token:surface' }),
        ],
      },
      thanks('Thank you – check your inbox!', 'The checklist is on its way. If nothing arrives within a few minutes, take a look in your spam folder.', [p('**Tip:** Add our sender address to your contacts so you don\'t miss anything.', { align: 'center' })]),
      ...legalPages(),
    ],
  },

  // --------------------------------------------------------------------------------------------------------------- Webinar
  {
    id: 'webinar',
    name: 'Webinar funnel',
    category: 'Events & webinars',
    kind: 'funnel',
    description: 'Registration with a countdown, confirmation page and a replay with an offer – for live and evergreen webinars.',
    tags: ['Webinar', 'Registration', 'Countdown', 'Replay'],
    tokens: { colors: { brand: '#6d28d9', accent: '#f59e0b', surface: '#f5f3ff' }, fonts: { heading: 'geometric', body: 'modern' }, radius: { sm: 8, md: 14, lg: 24 } },
    footer,
    needs: ['form', 'product'],
    form: 'registration',
    thanks: 'bestaetigung',
    legal: ['impressum', 'datenschutz', 'widerruf'],
    pages: [
      {
        name: 'Registration',
        slug: 'anmeldung',
        seo: { title: 'Free live webinar – {{firma}}', description: 'In 60 minutes we\'ll show you step by step how it works. Register for free now.' },
        blocks: [
          heroSplit({ eyebrow: 'Live webinar · free', title: 'Your first result in 60 minutes', lead: 'We\'ll show you live how to get started in three steps – with Q&A at the end. You\'ll get the recording by email.', aside: [card([{ type: 'countdown', until: '{{in7days}}', align: 'center', padding: 0 }, p('**Next session:** in 7 days, 7:00 pm', { align: 'center' }), formBlock('Save your seat', {})], { bg: 'token:bg', shadow: 'lg' })], bg: 'token:surface' }),
          benefits('What you\'ll learn in the webinar', [['1️⃣', 'The foundation', 'What really matters – and what you can leave out.'], ['2️⃣', 'The plan', 'A step-by-step guide you can put into practice right away.'], ['3️⃣', 'The mistakes', 'Typical pitfalls and how to avoid them.']]),
          section(row([col(12, [h('Your host', 2), p('For years I\'ve been helping people do exactly this. In the webinar I share my best methods and answer your questions live.')])]), { width: 'narrow', bg: 'token:surface' }),
          ctaBand('Your seat is waiting', 'Places are limited – register now.', ['Register now', 'page:anmeldung']),
        ],
      },
      {
        name: 'Confirmation',
        slug: 'bestaetigung',
        seo: { title: 'You\'re in – {{firma}}', noindex: true },
        blocks: [heroCenter({ title: 'You\'re in! 🎉', lead: 'We\'ve sent you an email with the link to the webinar. It\'s best to add the date to your calendar right away.', bg: 'token:surface', pad: 80 }), section(row([col(12, [{ type: 'countdown', until: '{{in7days}}', align: 'center', padding: 0 }, p('**How to prepare:** Write down two questions that matter to you and keep a pen handy.', { align: 'center' })])]), { width: 'narrow', pad_y: 40 })],
      },
      {
        name: 'Replay & offer',
        slug: 'replay',
        seo: { title: 'Webinar recording – {{firma}}', noindex: true },
        blocks: [
          heroCenter({ title: 'The recording', lead: 'Here you can watch the webinar again at your own pace.', pad: 56 }),
          section(row([col(12, [{ type: 'video', url: '', title: 'Webinar recording' }])]), { width: 'normal', pad_y: 8 }),
          section(row([col(12, [h('Your next step', 2, { align: 'center' }), productBlock({ heading: '', badge: 'Only until the end of the week' })])]), { width: 'narrow', bg: 'token:surface' }),
        ],
      },
      ...legalPages(true),
    ],
  },

  // ------------------------------------------------------------------------------------------------------------ Kurs-Verkauf
  {
    id: 'kurs-verkauf',
    name: 'Course sales',
    category: 'Sales & courses',
    kind: 'funnel',
    description: 'Long sales page for online courses and programmes with contents, testimonials, price, guarantee, FAQ – and a thank-you page.',
    tags: ['Online course', 'Sales page', 'Checkout', 'Cancellation'],
    tokens: { colors: { brand: '#1d4ed8', accent: '#f59e0b', surface: '#eff6ff' }, fonts: { heading: 'modern', body: 'modern' }, radius: { sm: 8, md: 14, lg: 24 } },
    footer,
    needs: ['product'],
    legal: ['impressum', 'datenschutz', 'widerruf'],
    pages: [
      {
        name: 'Sales page',
        slug: 'kurs',
        seo: { title: '{{firma}} – The online course that actually gets you there', description: 'Step by step to results: video lessons, templates and a community. 30-day money-back guarantee.' },
        blocks: [
          heroCenter({ eyebrow: 'Online course', title: 'Your first result in 6 weeks', lead: 'Video lessons, templates and a community that supports you – for everyone who no longer wants to figure it out alone.', primary: ['Start now', '#angebot'], secondary: ['See the contents', '#inhalt'], bg: 'token:surface', pad: 104, width: 'normal', note: '✔ Instant access   ✔ 30-day money-back   ✔ Lifetime access' }),
          benefits('Sound familiar?', [['😵', 'Too much information', 'You\'ve already looked at a lot – but there\'s no common thread.'], ['⏳', 'No time', 'You need an approach that fits your everyday life.'], ['🤷', 'Unsure', 'You don\'t know whether you\'re doing it right.']], { bg: 'token:bg' }),
          section(row([col(12, [{ type: 'steps', heading: 'What to expect in the course', anchor: 'inhalt', padding: 0, align: 'center', items: [{ title: 'Week 1: Foundation', text: 'Goal, audience, offer – clearly defined.' }, { title: 'Weeks 2–3: Building', text: 'Implement every building block step by step.' }, { title: 'Weeks 4–5: Fine-tuning', text: 'Test, improve, avoid mistakes.' }, { title: 'Week 6: Launch', text: 'Launch plan and your first customers.' }] }])]), { bg: 'token:surface' }),
          stats([['350+', 'Participants'], ['4,8/5', 'Review'], ['6 weeks', 'to results']]),
          testimonials('What participants say', [['I achieved more in two weeks than in the whole year before.', 'Sabine K.'], ['Clearly structured and immediately actionable.', 'Markus T.'], ['The community motivated me to keep going.', 'Julia R.']], { bg: 'token:surface' }),
          section(row([col(12, [h('Your offer', 2, { align: 'center' }), productBlock({ highlight: true, badge: 'Popular', button_text: 'Go to order' })])]), { width: 'narrow', anchor: 'angebot' }),
          section(row([col(12, [h('30-day money-back guarantee', 2, { align: 'center' }), p('You can try the course for 30 days with no pressure. If it isn\'t right for you, write to us – we\'ll refund the price. Your statutory right of withdrawal is unaffected.', { align: 'center' })])]), { width: 'narrow', bg: 'token:surface' }),
          faq([['Who is the course for?', 'For everyone who wants a structured start – no prior knowledge required.'], ['How long do I have access?', 'Unlimited. You get new content for free.'], ['How much time do I need?', 'Plan on 2–3 hours per week.'], ['Is there an invoice and can I pay in instalments?', 'Yes, you\'ll receive an invoice showing VAT; pay by card or SEPA direct debit.']]),
        ],
      },
      thanks('Thank you for your order!', 'Your payment has been received. Your login details and your invoice will arrive by email in a few minutes.', [p('**Next steps**\n\n1. Open the email and confirm your access\n\n2. Start with lesson 1\n\n3. Introduce yourself in the community', { align: 'center' })]),
      ...legalPages(true),
    ],
  },

  // ---------------------------------------------------------------------------------------------------------------- Event
  {
    id: 'event',
    name: 'Event & conference',
    category: 'Events & webinars',
    kind: 'funnel',
    description: 'Landing page for conferences, workshops and meetups with programme, speakers, tickets and FAQ.',
    tags: ['Event', 'Tickets', 'Programme', 'Countdown'],
    tokens: { colors: { brand: '#c2410c', accent: '#0f172a', surface: '#fff7ed' }, fonts: { heading: 'geometric', body: 'modern' }, radius: { sm: 8, md: 14, lg: 24 }, scale: { base: 17, ratio: 1.32 } },
    footer,
    needs: ['product'],
    legal: ['impressum', 'datenschutz', 'widerruf'],
    pages: [
      {
        name: 'Event',
        slug: 'event',
        seo: { title: '{{firma}} – The event of the year', description: 'A day full of inspiration, practice and exchange. Get your ticket now.' },
        blocks: [
          heroCenter({ eyebrow: 'Conference · on site & online', title: 'One day. Lots of inspiration. Real connections.', lead: 'Practical talks, workshops and time to network – for everyone who wants to move their topic forward.', primary: ['Get your ticket', '#tickets'], secondary: ['See the programme', '#programm'], bg: '#0f172a', pad: 120, width: 'normal' }),
          section(row([col(12, [{ type: 'countdown', until: '{{in30days}}', align: 'center', padding: 0 }])]), { pad_y: 32 }),
          stats([['12', 'Speakers'], ['300', 'Participants'], ['6', 'Workshops'], ['1', 'A day full of exchange']], { bg: 'token:surface' }),
          section(row([col(12, [{ type: 'steps', heading: 'The programme', anchor: 'programm', align: 'center', padding: 0, items: [{ title: '09:00 · Arrival', text: 'Coffee, registration, first conversations.' }, { title: '10:00 · Keynote', text: 'The big look ahead.' }, { title: '11:30 · Workshops', text: 'A choice of six hands-on sessions.' }, { title: '14:00 · Panel & discussion', text: 'Discussion with the audience.' }] }])]), { pad_y: 72 }),
          benefits('What you can look forward to', [['🎤', 'Great talks', 'From practice, without the sales pitch.'], ['🛠️', 'Workshops', 'Small groups, directly applicable.'], ['🤝', 'Networking', 'Meet people who share your interests.']], { bg: 'token:surface' }),
          section(row([col(12, [h('Tickets', 2, { align: 'center' }), productBlock({ highlight: true, badge: 'Early Bird' })])]), { width: 'narrow', anchor: 'tickets' }),
          faq([['Where does the event take place?', 'The exact address and directions are in your ticket email.'], ['Can I transfer my ticket?', 'Yes, free of charge up to 7 days before the event – just write to us.'], ['Is there a recording?', 'Yes, all participants receive the recordings of the talks.']], 'Questions and answers', { bg: 'token:surface' }),
        ],
      },
      thanks('Your ticket is confirmed!', 'We\'ve emailed you the confirmation and your ticket. See you soon!'),
      ...legalPages(true),
    ],
  },

  // ---------------------------------------------------------------------------------------------------------- Link in Bio
  {
    id: 'link-in-bio',
    name: 'Link in bio',
    category: 'Personal',
    kind: 'funnel',
    description: 'One page for Instagram, TikTok and YouTube: photo, short bio and your most important links as big buttons.',
    tags: ['Social media', 'Links', 'Creator'],
    tokens: { colors: { brand: '#111827', accent: '#ec4899', bg: '#f8fafc', surface: '#e2e8f0' }, fonts: { heading: 'rounded', body: 'rounded' }, radius: { sm: 12, md: 999, lg: 28 } },
    footer,
    needs: [],
    legal: ['impressum', 'datenschutz'],
    pages: [
      {
        name: 'Links',
        slug: 'links',
        seo: { title: '{{firma}} – all links', description: 'Everything at a glance.' },
        layout: {},
        blocks: [
          section(
            row([
              col(12, [
                h('{{firma}}', 1, { align: 'center' }),
                p('In short: I help you get more out of your everyday life. Here are my most important links.', { align: 'center', color: 'token:muted' }),
                btn('📘 Get the free guide', '#', { align: 'center' }),
                btn('🎥 Watch the new video', '#', { align: 'center' }),
                btn('📅 Book a free call', '#', { align: 'center' }),
                btn('🛒 Visit the shop', '#', { align: 'center' }),
                btn('✉️ Subscribe to the newsletter', '#', { align: 'center' }),
              ]),
            ]),
            { width: 'narrow', pad_y: 56 },
          ),
        ],
      },
      ...legalPages(),
    ],
  },

  // ----------------------------------------------------------------------------------------------------------- Newsletter
  {
    id: 'newsletter',
    name: 'Newsletter sign-up',
    category: 'Lead funnel',
    kind: 'funnel',
    description: 'Sign-up page for your newsletter with benefits, example topics and confirmation (double opt-in).',
    tags: ['Newsletter', 'Opt-in', 'Creator'],
    tokens: { colors: { brand: '#0f766e', accent: '#f59e0b', surface: '#f0fdfa' }, fonts: { heading: 'serif', body: 'humanist' }, radius: { sm: 8, md: 14, lg: 24 } },
    footer,
    needs: ['form'],
    form: 'optin',
    thanks: 'danke',
    legal: ['impressum', 'datenschutz'],
    pages: [
      {
        name: 'Registration',
        slug: 'newsletter',
        seo: { title: 'Newsletter – {{firma}}', description: 'Once a week: ideas, practical tips and links that move you forward.' },
        blocks: [
          heroSplit({ eyebrow: 'Every Thursday', title: 'A newsletter you\'ll enjoy opening', lead: 'Once a week: one idea, one practical tip and three links that are really worth it. Read in five minutes.', aside: [formBlock('Subscribe for free', {})], bg: 'token:surface', note: 'Unsubscribe with one click. Your data stays with us.' }),
          benefits('What to expect', [['💡', 'One idea', 'A thought that broadens your thinking.'], ['🛠️', 'One tip', 'Directly actionable – no prior knowledge needed.'], ['🔗', 'Three links', 'The best of the web, hand-picked.']]),
          testimonials('What readers say', [['The only newsletter I never delete unread.', 'Sabine K.'], ['Short, smart, useful.', 'Markus T.']], { bg: 'token:surface' }),
        ],
      },
      thanks('Almost done!', 'We\'ve sent you an email. Click the confirmation link so you don\'t miss a thing from now on.'),
      ...legalPages(),
    ],
  },

  // ----------------------------------------------------------------------------------------------------------------- Podcast
  {
    id: 'podcast',
    name: 'Podcast',
    category: 'Personal',
    kind: 'website',
    description: 'Page for your podcast: episode list, subscribe buttons, about the podcast and guest requests.',
    tags: ['Podcast', 'Episodes', 'Subscribe'],
    tokens: { colors: { brand: '#9333ea', accent: '#f97316', surface: '#faf5ff' }, fonts: { heading: 'rounded', body: 'modern' }, radius: { sm: 10, md: 16, lg: 28 } },
    header: { cta_text: 'Subscribe to the podcast', cta_url: 'home', sticky: true },
    menu: [['Episodes', 'home'], ['About the podcast', 'ueber'], ['Be a guest', 'gast']],
    footer: { text: '© {{firma}}' },
    needs: ['form'],
    form: 'contact',
    collections: [{ preset: 'projects', name: 'Episodes', slug: 'folgen', singular: 'Episode', samples: true }],
    legal: ['impressum', 'datenschutz'],
    search: true,
    pages: [
      {
        name: 'Episodes',
        slug: 'home',
        seo: { title: '{{firma}} – Der Podcast', description: 'Conversations that stick: new episodes every two weeks.' },
        blocks: [
          heroCenter({ eyebrow: 'New episode every 2 weeks', title: 'Conversations that stick', lead: 'We talk to people who make a difference – honest, concrete and without clichés.', primary: ['Listen on Spotify', '#'], secondary: ['On Apple Podcasts', '#'], bg: 'token:surface', pad: 96 }),
          section(row([col(12, [h('The latest episodes', 2, { align: 'center' }), collectionBlock('projects', { limit: 6, layout: 'list', columns: 1 })])]), { width: 'wide' }),
          ctaBand('Never miss an episode again', 'Subscribe to the podcast in your favourite app.', ['Subscribe now', '#'], { style: 'dark' }),
        ],
      },
      { name: 'About the podcast', slug: 'ueber', seo: { title: 'About the podcast – {{firma}}' }, blocks: [twoCols([h('What it\'s about', 1), p('We feature people who go their own way and ask about the decisions behind it.\n\nEach episode lasts about 40 minutes – ideal for your commute.')], [card([h('Your host', 3), p('A short introduction of the host goes here.')], { shadow: 'md' })], { pad_y: 80 }, [7, 5])] },
      { name: 'Be a guest', slug: 'gast', seo: { title: 'Be a guest – {{firma}}' }, blocks: [contact('Do you have a story?', 'Write to us about what you\'d like to talk about. We\'ll get back to you within a week.', formBlock('Your suggestion'))] },
      ...legalPages(),
    ],
  },

  // -------------------------------------------------------------------------------------------------------- Produkt-Launch
  {
    id: 'produkt-launch',
    name: 'Product launch',
    category: 'Sales & courses',
    kind: 'funnel',
    description: 'Landing page for a product launch with countdown, benefits, price, FAQ and thank-you page.',
    tags: ['Launch', 'Countdown', 'Product', 'Checkout'],
    tokens: { colors: { brand: '#047857', accent: '#f59e0b', surface: '#ecfdf5' }, fonts: { heading: 'modern', body: 'modern' }, radius: { sm: 8, md: 14, lg: 24 } },
    footer,
    needs: ['product'],
    legal: ['impressum', 'datenschutz', 'widerruf'],
    pages: [
      {
        name: 'Landing page',
        slug: 'launch',
        seo: { title: '{{firma}} – New: the product you\'ve been waiting for', description: 'Launch price for a limited time only.' },
        blocks: [
          heroSplit({ eyebrow: 'New', title: 'The product you\'ve been waiting for', lead: 'Simple, well thought out and ready to use. Secure the launch price – for a limited time only.', primary: ['Get it now', '#angebot'], secondary: ['See the benefits', '#vorteile'], bg: 'token:surface', aside: [card([{ type: 'countdown', until: '{{in7days}}', align: 'center', padding: 0 }, p('Launch price ends in …', { align: 'center' })], { bg: 'token:bg', shadow: 'lg' })] }),
          section(row([col(12, [{ type: 'features', heading: 'Why it\'s worth it', anchor: 'vorteile', align: 'center', padding: 0, items: [{ icon: '⚡', title: 'Ready to go instantly', text: 'Unpack, connect, go.' }, { icon: '🧠', title: 'Well thought out', text: 'Developed with feedback from over 200 tests.' }, { icon: '🌱', title: 'Sustainable', text: 'Durable, repairable and fairly produced.' }] }])]), {}),
          testimonials('First reviews', [['I wish I\'d had this sooner.', 'Sabine K.'], ['It just works.', 'Markus T.'], ['Great value for money.', 'Julia R.']], { bg: 'token:surface' }),
          section(row([col(12, [h('Your offer', 2, { align: 'center' }), productBlock({ highlight: true, badge: 'Launch price' })])]), { width: 'narrow', anchor: 'angebot' }),
          faq([['When will it be delivered or activated?', 'Digital products immediately after payment, physical ones within 3–5 working days.'], ['Can I return it?', 'Yes, you have a 14-day right of withdrawal. You\'ll find details in the cancellation policy.'], ['Which payment methods are available?', 'Card, SEPA direct debit, Apple Pay and Google Pay.']], 'Frequently asked questions', { bg: 'token:surface' }),
        ],
      },
      thanks('Thank you for your order!', 'We\'ve sent you the confirmation by email. You\'ll find everything else there.'),
      ...legalPages(true),
    ],
  },

  // ------------------------------------------------------------------------------------------------------------------- VSL
  {
    id: 'vsl',
    name: 'Video sales letter',
    category: 'Sales & courses',
    kind: 'funnel',
    description: 'One page, one video, one offer: headline, video, button – ideal for consulting, coaching and digital products.',
    tags: ['Video', 'Sales', 'Coaching'],
    tokens: { colors: { brand: '#ef4444', accent: '#facc15', bg: '#0b1020', text: '#f8fafc', muted: '#cbd5e1', surface: '#151b32', line: '#2a3358', success: '#34d399', danger: '#f87171' }, fonts: { heading: 'geometric', body: 'modern' }, radius: { sm: 8, md: 14, lg: 22 } },
    footer,
    needs: ['product'],
    legal: ['impressum', 'datenschutz', 'widerruf'],
    pages: [
      {
        name: 'Video',
        slug: 'video',
        seo: { title: 'Watch the video first – {{firma}}' },
        blocks: [
          heroCenter({ eyebrow: 'Important: watch the video', title: 'How to get your first result in 30 days', lead: 'Watch the short video – afterwards you\'ll know whether my offer is right for you.', pad: 56, width: 'narrow' }),
          section(row([col(12, [{ type: 'video', url: '', title: 'Video: how it works' }])]), { width: 'normal', pad_y: 8 }),
          section(row([col(12, [{ type: 'button', text: 'Yes, I want to start', url: '#angebot', align: 'center' }, p('Less than 3 minutes to decide.', { align: 'center', color: 'token:muted' })])]), { pad_y: 24 }),
          testimonials('Results', [['After four weeks I had my first three clients.', 'Sabine K.'], ['The instructions were clearer than ever.', 'Markus T.'], ['I wish I\'d started sooner.', 'Julia R.']]),
          section(row([col(12, [productBlock({ highlight: true })])]), { width: 'narrow', anchor: 'angebot' }),
        ],
      },
      thanks('Welcome aboard!', 'Your order has been received. You\'ll get all the details by email.'),
      ...legalPages(true),
    ],
  },

  // -------------------------------------------------------------------------------------------------------- Termin-Funnel
  {
    id: 'termin-funnel',
    name: 'Application & booking funnel',
    category: 'Lead funnel',
    kind: 'funnel',
    description: 'For higher-priced consulting and coaching: prospects apply, book a call and land on the confirmation page.',
    tags: ['Application', 'Consultation', 'Appointment booking', 'High-ticket'],
    tokens: { colors: { brand: '#0f172a', accent: '#d97706', surface: '#f1f5f9' }, fonts: { heading: 'serif', body: 'modern' }, radius: { sm: 6, md: 10, lg: 18 } },
    footer,
    needs: ['form', 'calendar'],
    form: 'application',
    thanks: 'termin',
    legal: ['impressum', 'datenschutz'],
    pages: [
      {
        name: 'Application',
        slug: 'bewerbung',
        seo: { title: 'Apply for a strategy call – {{firma}}' },
        blocks: [
          heroSplit({ eyebrow: 'Personal support · limited places', title: 'Your path to the next level', lead: 'I work intensively with a small number of clients. Apply for a free strategy call – if it\'s a fit, we\'ll discuss working together.', aside: [formBlock('Apply now', {})], bg: 'token:surface', note: 'We\'ll only get in touch if it\'s a real fit. We treat your details confidentially.' }),
          steps('How it works', [['Apply', 'You answer a few questions about your plans.'], ['Choose a time', 'Right after that you pick a time for a call.'], ['Strategy call', '45 minutes: where you stand and next steps.']], { bg: 'token:bg' }),
          testimonials('Our clients\' results', [['In 45 minutes the call gave me more clarity than a year of going it alone.', 'Sabine K.'], ['Direct, appreciative, concrete.', 'Markus T.']], { bg: 'token:surface' }),
        ],
      },
      { name: 'Appointment', slug: 'termin', seo: { title: 'Choose your time – {{firma}}', noindex: true }, blocks: [heroCenter({ title: 'Thank you for your application!', lead: 'Choose a time for your strategy call now.', bg: 'token:surface', pad: 56 }), section(row([col(12, [calendarBlock({ title: 'Strategy call booking' })])]), { pad_y: 16, width: 'wide' })] },
      thanks('Your appointment is booked', 'You\'ll receive a confirmation with all the details by email. See you soon!'),
      ...legalPages(),
    ],
  },
];
