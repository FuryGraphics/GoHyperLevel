import { action, bullets, brand, cards, copy, couponBlock, figureBlock, foot, hero, letter, line, panel, social, stats, steps, tpl, type GalleryTemplate } from './mk-gallery-kit.js';

/** Template gallery, part 1: Newsletter, Angebot & Rabatt, Willkommen. Copy in German, links are placeholders to replace in the designer. */

export const NEWSLETTER: GalleryTemplate[] = [
  tpl(
    { key: 'newsletter-klassisch', name: 'Classic newsletter', category: 'newsletter', description: 'Lead story, two articles side by side and a read-more button', subject: 'News from {{location.name}}', preheader: 'The highlights of the last few weeks – short and sweet.', theme: 'ocean', tags: 'monthly news articles blog' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Newsletter', title: 'What\'s new at {{location.name}}', text: 'Hi {{contact.first_name|there}}, here\'s the most important news from the last few weeks – short and sweet.', button: ['Read all articles', 'https://example.com/blog'], padY: 36 }),
      cards(t, [
        { title: 'Article one', text: 'Two or three sentences about what it\'s about and why it\'s worth your while.', link: ['Read more', 'https://example.com/beitrag-1'] },
        { title: 'Article two', text: 'Another topic from our everyday work – honest, practical and jargon-free.', link: ['Read more', 'https://example.com/beitrag-2'] },
      ]),
      letter(t, 'Until next time\n{{location.name}}'),
      social(t),
      foot(t),
    ],
  ),
  tpl(
    { key: 'newsletter-magazin', name: 'Magazine newsletter', category: 'newsletter', description: 'Big lead story and three short articles in columns – for blogs and editorial teams', subject: 'New in the magazine: {{location.name}}', preheader: 'Three stories you shouldn\'t miss.', theme: 'gold', tags: 'magazine editorial blog article editorial' },
    (t) => [
      brand(t, 'plain'),
      hero(t, { tone: 'deep', kicker: 'Issue of the month', title: 'A story that stayed with us', text: 'How a small beginning became a big topic – and what we learned along the way.', button: ['Read the story', 'https://example.com/magazin/aufmacher'], align: 'left', padY: 48 }),
      cards(t, [
        { title: 'Behind the scenes', text: 'A look at our team\'s everyday work.', link: ['Read', 'https://example.com/magazin/1'] },
        { title: 'Practical tip', text: 'Done in five minutes, useful for a long time.', link: ['Read', 'https://example.com/magazin/2'] },
        { title: 'From the community', text: 'What readers have written to us.', link: ['Read', 'https://example.com/magazin/3'] },
      ], { cols: 3, title: 'Also in this issue' }),
      line(t),
      copy(t, 'Is there a topic you\'d like us to write about? Just reply to this email.', { align: 'center' }),
      social(t),
      foot(t),
    ],
  ),
  tpl(
    { key: 'newsletter-kompakt', name: 'Compact: the essentials in three points', category: 'newsletter', description: 'Short newsletter with three numbered points – read in a minute', subject: 'Three things that matter this week', preheader: 'Read in a minute.', theme: 'teal', tags: 'short weekly overview list' },
    (t) => [
      brand(t, 'plain', 'left'),
      copy(t, 'Hi {{contact.first_name|there}}, the most important things this week at a glance:', { title: 'Short & sweet', level: 1 }),
      steps(t, [
        ['New in our range', 'One sentence that sparks curiosity – and a link that takes you straight there. [Learn more](https://example.com/neu)'],
        ['Save the date', 'On Thursday at 6 pm: our open office hours. [Save your seat](https://example.com/termin)'],
        ['Tip of the week', 'A small practical trick that saves time. [See the tip](https://example.com/tipp)'],
      ], { tone: 'soft', title: 'The three points' }),
      letter(t, 'Until next week\n{{location.name}}'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'newsletter-rueckblick', name: 'Monthly review with numbers', category: 'newsletter', description: 'Three key figures, a highlight and an outlook – builds trust', subject: 'Our {{location.name}} month in numbers', preheader: 'What we\'ve achieved – and what comes next.', theme: 'violet', tags: 'review numbers year in review results transparency' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Review', title: 'That was our month', text: 'Hi {{contact.first_name|there}}, thank you for being part of it. Here\'s what we\'ve achieved.', align: 'center', padY: 40 }),
      stats(t, [['128', 'new customers'], ['4,9', 'Stars in reviews'], ['36', 'projects completed']]),
      copy(t, 'Our highlight was the move to our new premises. More space, more light – and finally a meeting table everyone can sit at.', { title: 'Highlight of the month' }),
      cards(t, [{ title: 'What comes next', text: 'Next month we\'re launching a new offer. You\'ll be the first to know.', link: ['Join the waiting list', 'https://example.com/warteliste'] }], { tone: 'soft', cols: 2 }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'newsletter-tipp', name: 'Tip of the week (personal)', category: 'newsletter', description: 'Like a personal letter: one tip, one story, one link', subject: 'A tip I often pass on', preheader: 'Short, practical, no sales pressure.', theme: 'slate', tags: 'letter personal advice weekly simple' },
    (t) => [
      copy(t, 'Hi {{contact.first_name|there}},\n\nin conversations with our customers one question keeps coming up: “Where do I start?” My answer is almost always the same.\n\n**Start with what costs you the most time.** Not with what sounds most exciting. For one week, write down what takes up most of your time – and tackle exactly that first.\n\nIf you like, see here how others have solved it: [See examples](https://example.com/beispiele)\n\nBest regards\n{{location.name}}', { padY: 28 }),
      foot(t, 'You\'re receiving this email because you signed up for our newsletter.'),
    ],
  ),
  tpl(
    { key: 'newsletter-neuheiten', name: 'New products', category: 'newsletter', description: 'Two new products or services with a button and an availability note', subject: 'New at {{location.name}}: here\'s what we have for you', preheader: 'Two new arrivals you\'ll see first.', theme: 'ember', tags: 'new arrivals products launch new introduction' },
    (t) => [
      brand(t),
      hero(t, { tone: 'accent', kicker: 'Just arrived', title: 'Fresh for you', text: 'Two new arrivals we\'d love to show you first.', padY: 36 }),
      cards(t, [
        { title: 'New arrival one', text: 'What it is, what you need it for and what makes it special – in two sentences.', link: ['View', 'https://example.com/neu-1'] },
        { title: 'New arrival two', text: 'A second idea that goes well with it. Available now.', link: ['View', 'https://example.com/neu-2'] },
      ]),
      action(t, 'Discover all new arrivals', 'https://example.com/neu', { note: 'While stocks last.' }),
      letter(t, 'Enjoy\n{{location.name}}'),
      foot(t),
    ],
  ),
];

export const ANGEBOT: GalleryTemplate[] = [
  tpl(
    { key: 'angebot-rabatt', name: 'Discount promotion', category: 'angebot', description: 'Big discount line, code and button – for limited-time promotions', subject: '{{contact.first_name|Hi}}, 20% off only until Sunday', preheader: 'With the code AUTUMN20 in your basket.', theme: 'ember', tags: 'discount sale promotion percent voucher autumn' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Only until Sunday', title: '20% off everything', text: 'As a thank-you for your loyalty: save on our entire range this week.', button: ['Save now', 'https://example.com/shop'], padY: 44 }),
      panel(t, [couponBlock(t, 'soft', 'AUTUMN20', 'Enter it in your basket – valid until Sunday, 11:59 pm.')], 'soft', 18),
      bullets(t, ['Free shipping over €50', '30-day right of return', 'Personal advice by phone'], { title: 'Your benefit', mark: '✓' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'angebot-flash', name: 'Flash sale (24 hours)', category: 'angebot', description: 'Dark, urgent design for short promotions with a big number', subject: '24 hours only: up to 40% off', preheader: 'This time tomorrow it\'s over.', theme: 'night', tags: 'flash sale 24 hours urgent countdown lightning' },
    (t) => [
      brand(t, 'plain'),
      hero(t, { tone: 'deep', kicker: 'Today only', title: 'Up to 40% off', text: 'Our most popular products – at a special price for 24 hours.', button: ['To the sale', 'https://example.com/flash'], padY: 48 }),
      panel(t, [figureBlock(t, 'soft', 'Sale ends', 'tomorrow, 10:00 am', 'After that, normal prices apply again.')], 'soft', 22),
      copy(t, 'Hi {{contact.first_name|there}}, be quick to grab the favourites. Once they\'re gone, they\'re gone.', { align: 'center' }),
      action(t, 'Grab it now', 'https://example.com/flash'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'angebot-paket', name: 'Package prices compared', category: 'angebot', description: 'Three packages side by side – Basic, Plus and Premium with prices', subject: 'Which package suits you?', preheader: 'Three packages, one clear price.', theme: 'violet', tags: 'packages prices comparison plans subscription price list' },
    (t) => [
      brand(t),
      copy(t, 'Hi {{contact.first_name|there}}, we\'ve bundled our services into three packages – so you get exactly what you need.', { title: 'Three packages. One clear price.', level: 1, align: 'center' }),
      stats(t, [['49 €', 'Basic – the quick start'], ['99 €', 'Plus – for everyone who wants more'], ['199 €', 'Premium – full service']], { tone: 'soft' }),
      bullets(t, ['All packages can be cancelled monthly', 'Setup is always included', 'Switch between packages at any time'], { title: 'Applies to all packages', mark: '✓' }),
      action(t, 'Compare packages', 'https://example.com/pakete'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'angebot-vip', name: 'Exclusive for regular customers', category: 'angebot', description: 'Personal thank-you with early access and an extra discount', subject: 'Early for you: our regular-customer offer', preheader: 'You\'ll see it before everyone else.', theme: 'gold', tags: 'vip regular customers loyalty exclusive early thank you' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'For regular customers only', title: 'You matter to us, {{contact.first_name|dear customer}}', text: 'That\'s why you get our new offer 48 hours early – plus an extra 15% off.', button: ['Take an early look', 'https://example.com/vip'], padY: 48 }),
      panel(t, [couponBlock(t, 'soft', 'THANKS15', 'Valid for your next purchase, once per customer.')], 'soft', 18),
      copy(t, 'Thank you for your trust. Without customers like you, {{location.name}} wouldn\'t exist.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'angebot-gutschein', name: 'Gift voucher', category: 'angebot', description: 'Voucher box with code and redemption note – also as a birthday greeting', subject: 'A little gift for you', preheader: 'Your personal voucher is waiting.', theme: 'berry', tags: 'voucher gift birthday code voucher' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'A gift', title: 'For you, {{contact.first_name|from us}}', text: 'Because you matter to us, we\'re giving you €10 off your next purchase.', padY: 36 }),
      panel(t, [couponBlock(t, 'plain', 'GIFT10', 'Redeemable until the end of the month.')], 'plain', 16),
      steps(t, [['Copy code', 'Select the code above and copy it.'], ['Shop', 'Pick whatever you like.'], ['Enter code', 'Enter it at the checkout or in your basket.']], { title: 'How to redeem it' }),
      action(t, 'Redeem now', 'https://example.com/shop'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'angebot-letzte-chance', name: 'Last chance', category: 'angebot', description: 'Reminder on the last day of a promotion – short, clear, with one button', subject: 'Today is the last day', preheader: 'After that, the normal price applies again.', theme: 'ember', tags: 'last chance ends today reminder deadline' },
    (t) => [
      brand(t),
      hero(t, { tone: 'accent', kicker: 'Our promotion ends today', title: 'Last chance', text: 'Hi {{contact.first_name|there}}, your offer is only valid until midnight.', button: ['Grab it while you can', 'https://example.com/angebot'], padY: 44 }),
      copy(t, 'Still thinking about it? Now\'s the right moment. If you have any questions, just reply to this email – we\'re happy to help.', { align: 'center' }),
      foot(t),
    ],
  ),
];

export const WILLKOMMEN: GalleryTemplate[] = [
  tpl(
    { key: 'willkommen-klassisch', name: 'Welcome with three steps', category: 'willkommen', description: 'A warm welcome that leads to the start in three steps', subject: 'Welcome to {{location.name}}, {{contact.first_name|great to have you here}}!', preheader: 'Here\'s what happens next.', theme: 'ocean', tags: 'welcome start sign-up new customer onboarding' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Great to have you here', title: 'Welcome, {{contact.first_name|friend}}!', text: 'We look forward to working with you. Here\'s how to get off to a good start:', padY: 44 }),
      steps(t, [['Complete your profile', 'Two minutes so we can get to know you better.'], ['Book an introductory call', 'We take time for your questions.'], ['Read the newsletter', 'Practical tips, once a month.']], { title: 'Your start in three steps' }),
      action(t, 'Book an appointment', 'https://example.com/termin'),
      letter(t, 'Questions? Just reply to this email.\n\nBest regards\n{{location.name}}'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'willkommen-tag1', name: 'Onboarding day 1: first things first', category: 'willkommen', description: 'Checklist for the first day with a clear next step', subject: 'Your first day: three things and you\'re ready to go', preheader: 'A short checklist to get started.', theme: 'teal', tags: 'onboarding checklist first day set up software' },
    (t) => [
      brand(t, 'plain', 'left'),
      copy(t, 'Hi {{contact.first_name|there}}, great that you\'ve started. To see results quickly, three steps are enough today.', { title: 'Your first day', level: 1 }),
      bullets(t, ['Open your access and set a password', 'Enter your company details (two minutes)', 'Upload your first contact list'], { tone: 'soft', title: 'Checklist for today', mark: '☐' }),
      action(t, 'Get started now', 'https://example.com/start', { align: 'left' }),
      copy(t, 'Stuck? Just reply to this email – a real person reads it.'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'willkommen-geschenk', name: 'Welcome gift', category: 'willkommen', description: 'Discount code for the first order after newsletter sign-up', subject: 'Welcome! Your welcome gift', preheader: '10% off your first order.', theme: 'forest', tags: 'welcome discount first order newsletter sign-up code' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Thank you for signing up', title: 'Welcome to {{location.name}}', text: 'As a thank-you you get 10% off your first order.', padY: 36 }),
      panel(t, [couponBlock(t, 'plain', 'WELCOME10', 'Valid for your first order.')], 'plain', 14),
      action(t, 'Browse now', 'https://example.com/shop'),
      copy(t, 'You\'ll hear from us about twice a month – with news, tips and the occasional offer. You can unsubscribe at any time with one click.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'willkommen-brief', name: 'Personal letter from the founder', category: 'willkommen', description: 'Simple, personal welcome without images – feels handwritten', subject: 'Great to have you here', preheader: 'A few personal words to get started.', theme: 'slate', tags: 'letter personal founder owner honest simple' },
    (t) => [
      copy(t, 'Hi {{contact.first_name|there}},\n\nI\'m really pleased that you\'ve chosen {{location.name}}. I founded this company because I was often frustrated by complicated solutions myself – and I want things to be simpler with us.\n\nSo one request: if there\'s anything you don\'t like, that\'s unclear or missing, write to me directly. I read every reply myself.\n\nWarm regards\n{{location.name}}', { padY: 32 }),
      foot(t, 'You\'re receiving this email because you signed up with us.'),
    ],
  ),
  tpl(
    { key: 'willkommen-erwartung', name: 'Subscription confirmed: here\'s what to expect', category: 'willkommen', description: 'After the newsletter sign-up: what, how often and how to unsubscribe', subject: 'You\'re in – here\'s what you\'ll get from us', preheader: 'In brief: content, frequency, unsubscribing.', theme: 'berry', tags: 'sign-up newsletter confirmation expectations frequency' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', title: 'Thank you for signing up', text: 'Hi {{contact.first_name|there}}, you\'re now on our newsletter. Here\'s what you can expect:', padY: 32 }),
      cards(t, [
        { title: 'What', text: 'Practical tips, news and the occasional offer.' },
        { title: 'How often', text: 'About twice a month – never more than is worthwhile.' },
        { title: 'Unsubscribe', text: 'At any time with one click at the end of every email.' },
      ], { cols: 3 }),
      action(t, 'Browse the website', 'https://example.com'),
      foot(t),
    ],
  ),
];

