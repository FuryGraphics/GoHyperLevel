import { action, bullets, brand, cards, copy, couponBlock, facts, figureBlock, foot, hero, letter, panel, social, stats, steps, tpl, type GalleryTemplate } from './mk-gallery-kit.js';

/** Template gallery, part 2: Event, Webinar, Kurs, Rechnung & Zahlung, Feiertage. */

export const EVENT: GalleryTemplate[] = [
  tpl(
    { key: 'event-einladung', name: 'Invitation to an event', category: 'event', description: 'When, where and a registration button in two columns – for parties, fairs, workshops', subject: 'Invitation: {{location.name}} invites you', preheader: 'Join us – we look forward to seeing you.', theme: 'gold', tags: 'invitation event party fair workshop registration' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'You\'re invited', title: 'Our summer party', text: 'Hi {{contact.first_name|there}}, we\'re celebrating – and you\'re part of it. Good conversation, music and something tasty to eat.', padY: 48 }),
      facts(t, [['When', 'Saturday, 12 July\n4:00 – 10:00 pm'], ['Where', '{{location.name}}\n{{location.address|Adresse folgt}}']], { tone: 'soft' }),
      action(t, 'Register now', 'https://example.com/anmeldung', { note: 'Please let us know by 1 July.' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'event-erinnerung', name: 'Reminder: it\'s tomorrow', category: 'event', description: 'Short reminder the day before with time, place and directions', subject: 'It starts tomorrow – all the info at a glance', preheader: 'Time, place and what you should bring.', theme: 'ocean', tags: 'reminder day before appointment tomorrow reminder' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Tomorrow', title: 'See you there!', text: 'Hi {{contact.first_name|there}}, just one more sleep. Here\'s everything you need to know.', padY: 34 }),
      facts(t, [['Start', 'Tomorrow, 10:00 am\nDoors open from 9:30 am'], ['Place', '{{location.name}}\n{{location.address|Adresse folgt}}']], { tone: 'plain' }),
      bullets(t, ['Please bring ID', 'Parking is available right outside', 'If you have questions, you can reach us by phone'], { title: 'Good to know', mark: '•' }),
      action(t, 'See directions', 'https://example.com/anfahrt'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'event-danke', name: 'Thanks for coming', category: 'event', description: 'After the event: thanks, documents to download and the next step', subject: 'Thank you for being there', preheader: 'The materials and a few photos to look back on.', theme: 'teal', tags: 'thanks follow-up materials download photos follow up' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', title: 'Thank you for being there', text: 'Hi {{contact.first_name|there}}, it was a great day with you all. Here\'s what you can take away now.', padY: 40 }),
      steps(t, [['Download materials', 'All slides and checklists in one package. [Download](https://example.com/unterlagen)'], ['See photos', 'The best moments of the day. [See the gallery](https://example.com/fotos)'], ['Give feedback', 'Two minutes help us get better. [Take the survey](https://example.com/umfrage)']], { title: 'What you can do now' }),
      letter(t, 'Until next time\n{{location.name}}'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'event-offene-tuer', name: 'Open day', category: 'event', description: 'Invitation with a timed programme – for practices, businesses, clubs', subject: 'Open day at {{location.name}}', preheader: 'Tours, conversations and coffee – drop by.', theme: 'forest', tags: 'open day programme tour club practice business' },
    (t) => [
      brand(t),
      hero(t, { tone: 'accent', kicker: 'Saturday, 21 September', title: 'Open day', text: 'See how we work and talk directly to our team.', padY: 40 }),
      steps(t, [['10:00 am · Welcome', 'Coffee, tea and a first tour.'], ['11:30 am · Guided tour', 'Behind the scenes – with time for questions.'], ['2:00 pm · Hands-on', 'Hands-on for young and old.']], { title: 'The programme' }),
      facts(t, [['Admission', 'Free'], ['Registration', 'Not necessary']], { tone: 'soft' }),
      action(t, 'How to find us', 'https://example.com/anfahrt'),
      foot(t),
    ],
  ),
];

export const WEBINAR: GalleryTemplate[] = [
  tpl(
    { key: 'webinar-einladung', name: 'Webinar invitation', category: 'webinar', description: 'Topic, date and three learning points – with a registration button', subject: 'Free webinar: {{location.name}} shows you how', preheader: 'Live on Thursday at 6 pm – including Q&A.', theme: 'violet', tags: 'webinar invitation online live registration seminar' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Free live webinar', title: 'Your first result in 60 minutes', text: 'Hi {{contact.first_name|there}}, we\'ll show you step by step how to get started – with time for your questions.', button: ['Save your seat', 'https://example.com/webinar'], padY: 48 }),
      facts(t, [['When', 'Thursday, 6:00 pm'], ['Where', 'Online – the link arrives by email']], { tone: 'soft' }),
      bullets(t, ['The three most common mistakes – and how to avoid them', 'A template you can use right away', 'Your questions answered live'], { title: 'What you\'ll get', mark: '✓' }),
      action(t, 'Register for free now', 'https://example.com/webinar', { note: 'You\'ll also get the recording if you can\'t attend live.' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'webinar-erinnerung', name: 'Webinar starting soon', category: 'webinar', description: 'One hour before: access link first, plus a mini checklist', subject: 'It starts in one hour – here\'s your link', preheader: 'Your personal access to the webinar.', theme: 'ocean', tags: 'webinar reminder link access start one hour' },
    (t) => [
      brand(t),
      hero(t, { tone: 'accent', kicker: 'Starting soon', title: 'Your webinar starts in one hour', text: 'Hi {{contact.first_name|there}}, just click the button when it\'s time.', button: ['Go to the webinar room', 'https://example.com/webinar/raum'], padY: 44 }),
      bullets(t, ['Have your headphones ready', 'Pen and paper for notes', 'Send questions in advance by replying to this email'], { title: 'Quick preparation', mark: '☐' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'webinar-aufzeichnung', name: 'Recording available', category: 'webinar', description: 'For everyone who couldn\'t attend live – link to the recording and slides', subject: 'The recording is here', preheader: 'Watch whenever it suits you.', theme: 'teal', tags: 'webinar recording replay video slides follow-up' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', title: 'The recording is here', text: 'Hi {{contact.first_name|there}}, thank you for your interest. You can now watch the webinar at your own pace – as often as you like.', button: ['Watch the recording', 'https://example.com/aufzeichnung'], padY: 40 }),
      steps(t, [['Watch the recording', 'Around 55 minutes – with chapters to jump between.'], ['Download slides', 'All content as a PDF to read later. [Download](https://example.com/folien)'], ['Ask questions', 'Just reply to this email.']], { title: 'What\'s next' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'webinar-nachfass', name: 'After the webinar: your offer', category: 'webinar', description: 'Follow-up email with a limited-time offer for attendees', subject: 'Thanks for watching – your offer', preheader: 'Only for webinar attendees, only until Sunday.', theme: 'ember', tags: 'webinar follow-up offer attendees sales special price' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Attendees only', title: 'Your next step', text: 'Hi {{contact.first_name|there}}, in the webinar you saw how it\'s done. If you\'d like to put it into practice together with us, there\'s a special offer until Sunday.', button: ['See the offer', 'https://example.com/angebot'], padY: 44 }),
      panel(t, [figureBlock(t, 'soft', 'Webinar price', '−25 %', 'Valid until Sunday, 11:59 pm')], 'soft', 22),
      copy(t, 'Not sure whether it\'s right for you? Write to us – we\'ll tell you honestly what we recommend.', { align: 'center' }),
      foot(t),
    ],
  ),
];

export const KURS: GalleryTemplate[] = [
  tpl(
    { key: 'kurs-launch', name: 'New course starting', category: 'kurs', description: 'Course launch announcement with contents, date and registration', subject: 'New: our course starts on 1 October', preheader: 'All the contents, all the dates – register now.', theme: 'violet', tags: 'course launch start online course training registration' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Starts on 1 October', title: 'The course you\'ve been waiting for', text: 'Hi {{contact.first_name|there}}, in six weeks from wish to finished result – with clear guidance and personal support.', button: ['Register now', 'https://example.com/kurs'], padY: 48 }),
      steps(t, [['Weeks 1–2: Basics', 'You lay the foundation and learn the most important tools.'], ['Weeks 3–4: Implementation', 'With templates and examples you create your first result.'], ['Weeks 5–6: Fine-tuning', 'Feedback, improvements and the path into practice.']], { title: 'What to expect' }),
      stats(t, [['6', 'Weeks'], ['24', 'Lessons'], ['1×', 'Live Q&A every week']]),
      action(t, 'Save your place on the course', 'https://example.com/kurs', { note: 'Limited number of participants.' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'kurs-willkommen', name: 'Welcome to the course', category: 'kurs', description: 'Login details, first lesson and help – for course participants after purchase', subject: 'Welcome to the course, {{contact.first_name|great to have you here}}', preheader: 'Here\'s your access and the first lesson.', theme: 'teal', tags: 'course welcome access online course members area', service: true },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Your access is now active', title: 'Welcome to the course', text: 'Hi {{contact.first_name|there}}, you can get started now – at your own pace, whenever you have time.', button: ['Go to the course area', 'https://example.com/kurs/start'], padY: 38 }),
      steps(t, [['Register', 'Use the email address you ordered with.'], ['Watch the first lesson', 'It only takes ten minutes.'], ['Ask questions', 'In the course area or by replying to this email.']], { title: 'How to get started' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'kurs-weitermachen', name: 'Keep going: the next lesson is waiting', category: 'kurs', description: 'Gentle reminder for everyone who hasn\'t been in the course for a while', subject: 'You\'d already come so far', preheader: 'The next lesson only takes ten minutes.', theme: 'ocean', tags: 'course reminder continue lesson drop-off motivation' },
    (t) => [
      brand(t),
      copy(t, 'Hi {{contact.first_name|there}},\n\nsome things get left behind in everyday life – that\'s completely normal. Your course is waiting exactly where you left off, and the next lesson only takes about ten minutes.', { title: 'It\'s worth carrying on', level: 1 }),
      action(t, 'Continue where I left off', 'https://example.com/kurs/weiter'),
      copy(t, 'If you\'re stuck right now: just reply to this email. We\'ll find a way together.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'kurs-zertifikat', name: 'Congratulations on finishing', category: 'kurs', description: 'Congratulations with a certificate link and an invitation to the follow-up course', subject: 'Done! Your certificate is here', preheader: 'Congratulations on completing the course.', theme: 'gold', tags: 'course completion certificate congratulations follow-up course', service: true },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Course completed', title: 'Congratulations, {{contact.first_name|friend}}!', text: 'You\'ve completed all the lessons. Your certificate is waiting for you.', button: ['Download certificate', 'https://example.com/zertifikat'], padY: 48 }),
      copy(t, 'We\'re proud of you. If you\'d like to keep going: in the advanced course we go deeper into the topic.', { title: 'What now?', align: 'center' }),
      action(t, 'See the advanced course', 'https://example.com/aufbaukurs'),
      foot(t),
    ],
  ),
];

export const RECHNUNG: GalleryTemplate[] = [
  tpl(
    { key: 'rechnung-neu', name: 'Your invoice', category: 'rechnung', description: 'Professional invoice email with a button to view it online (formal)', subject: 'Your invoice {{event.invoice.number|}}', preheader: 'The invoice is ready for you.', theme: 'slate', formal: 'sie', service: true, tags: 'invoice sending invoice payment billing' },
    (t) => [
      brand(t, 'plain', 'left'),
      copy(t, 'Dear {{contact.name|Sir or Madam}},\n\nthank you for your order. Your invoice {{event.invoice.number|}} is ready for you. You can view it there, download it as a PDF and – if set up – pay directly online.', { title: 'Your invoice is here', level: 1 }),
      action(t, 'View invoice', 'https://example.com/rechnung', { align: 'left' }),
      copy(t, 'If you have any questions about the invoice, simply reply to this email.\n\nKind regards\n{{location.name}}'),
      foot(t, 'This email concerns your order with us.'),
    ],
  ),
  tpl(
    { key: 'rechnung-erinnerung', name: 'Friendly payment reminder', category: 'rechnung', description: 'Polite note about an unpaid invoice – without reproach, with a button (formal)', subject: 'Friendly reminder: invoice {{event.invoice.number|}}', preheader: 'Perhaps it slipped through – no problem.', theme: 'ocean', formal: 'sie', service: true, tags: 'payment reminder reminder unpaid invoice overdue friendly' },
    (t) => [
      brand(t, 'plain', 'left'),
      copy(t, 'Dear {{contact.name|Sir or Madam}},\n\nwhile reviewing our accounts we noticed that invoice {{event.invoice.number|}} is still unpaid. That can easily happen – perhaps it slipped through in the day-to-day.\n\nIf you have already paid, please disregard this message. Otherwise we would appreciate your payment within the next few days.', { title: 'A quick reminder', level: 1 }),
      action(t, 'View and pay invoice', 'https://example.com/rechnung', { align: 'left' }),
      copy(t, 'If anything is unclear, please feel free to contact us directly.\n\nKind regards\n{{location.name}}'),
      foot(t, 'This email concerns an unpaid invoice with us.'),
    ],
  ),
  tpl(
    { key: 'rechnung-mahnung', name: '1st overdue notice', category: 'rechnung', description: 'Clear, factual dunning letter with a deadline and a note on queries (formal)', subject: 'Overdue notice: invoice {{event.invoice.number|}} is overdue', preheader: 'Please settle the outstanding amount by the stated deadline.', theme: 'ember', formal: 'sie', service: true, tags: 'dunning overdue deadline collections late payment' },
    (t) => [
      brand(t, 'plain', 'left'),
      copy(t, 'Dear {{contact.name|Sir or Madam}},\n\nour payment reminder for invoice {{event.invoice.number|}} has so far gone unanswered; the amount is still outstanding. We kindly ask you to pay it **within seven days**.\n\nIf your payment has crossed with this letter, thank you – please consider the matter closed.', { title: 'Overdue notice', level: 1 }),
      action(t, 'View invoice', 'https://example.com/rechnung', { align: 'left' }),
      copy(t, 'If you have any questions or would like to arrange payment in instalments, please reply to this email.\n\nYours sincerely\n{{location.name}}'),
      foot(t, 'This email concerns an unpaid invoice with us.'),
    ],
  ),
  tpl(
    { key: 'rechnung-bezahlt', name: 'Payment received', category: 'rechnung', description: 'Confirmation of payment received with a short thank-you (formal)', subject: 'Payment received – thank you very much', preheader: 'Your payment has reached us.', theme: 'forest', formal: 'sie', service: true, tags: 'payment received confirmation paid thank you receipt' },
    (t) => [
      brand(t, 'plain', 'left'),
      hero(t, { tone: 'soft', kicker: 'Payment received', title: 'Thank you very much!', text: 'Dear {{contact.name|Sir or Madam}}, your payment for invoice {{event.invoice.number|}} has been received. There is nothing further you need to do.', align: 'left', padY: 32 }),
      copy(t, 'We look forward to continuing to work with you.\n\nKind regards\n{{location.name}}'),
      foot(t, 'This email concerns your payment to us.'),
    ],
  ),
];

export const FEIERTAGE: GalleryTemplate[] = [
  tpl(
    { key: 'feiertag-weihnachten', name: 'Merry Christmas', category: 'feiertage', description: 'Festive greeting with thanks and a note about the holiday closure', subject: 'Merry Christmas from {{location.name}}', preheader: 'Thank you for a special year.', theme: 'festive', tags: 'christmas christmas greeting advent year end holiday closure thanks' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Merry Christmas', title: 'Thank you for a special year', text: 'Hi {{contact.first_name|there}}, we wish you peaceful days, good food and time for the people who matter to you.', padY: 52 }),
      copy(t, 'Our team is closed for the holidays from 24 December to 1 January. We\'ll be back for you from 2 January.', { align: 'center' }),
      letter(t, 'Happy holidays and a great start to the new year\n{{location.name}}'),
      social(t),
      foot(t),
    ],
  ),
  tpl(
    { key: 'feiertag-neujahr', name: 'Happy New Year', category: 'feiertage', description: 'New Year greeting with a look back and anticipation for the coming year', subject: 'Here\'s to a happy new year', preheader: 'Thank you for your trust – and here\'s to everything that\'s coming.', theme: 'night', tags: 'new year new year\'s eve turn of the year outlook review' },
    (t) => [
      brand(t, 'plain'),
      hero(t, { tone: 'deep', kicker: 'Happy New Year', title: 'Here\'s to everything that\'s coming', text: 'Hi {{contact.first_name|there}}, thank you for your trust over the past year. We\'re looking forward to the next twelve months with you.', padY: 52 }),
      cards(t, [{ title: 'What we\'re planning', text: 'New offers, shorter routes and a few surprises. You\'ll be the first to know.', link: ['Learn more', 'https://example.com/ausblick'] }], { tone: 'soft', cols: 2 }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'feiertag-ostern', name: 'Happy Easter', category: 'feiertage', description: 'Cheerful spring greeting with a small Easter offer', subject: 'Happy Easter!', preheader: 'A little holiday greeting.', theme: 'teal', tags: 'easter spring greeting easter offer holiday' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Happy Easter', title: 'Happy holidays, {{contact.first_name|friend}}', text: 'We wish you a few relaxing days with sunshine, family and the odd surprise in your Easter basket.', padY: 44 }),
      panel(t, [couponBlock(t, 'plain', 'OSTERN10', 'A small thank-you: 10% off until Easter Monday.')], 'plain', 14),
      action(t, 'To the Easter offer', 'https://example.com/ostern'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'feiertag-sommerpause', name: 'Summer break', category: 'feiertage', description: 'Note about holidays and availability – friendly and clear', subject: 'We\'re taking a summer break', preheader: 'We\'re on holiday from 4 to 22 August.', theme: 'ember', tags: 'summer break holiday closure availability vacation' },
    (t) => [
      brand(t),
      hero(t, { tone: 'accent', kicker: 'Summer break', title: 'We\'re off for a while', text: 'Hi {{contact.first_name|there}}, from 4 to 22 August we\'re soaking up the sun. We\'ll be back for you from 25 August.', padY: 44 }),
      facts(t, [['Holiday', '4 – 22 August'], ['Back on', 'Monday, 25 August']], { tone: 'soft' }),
      copy(t, 'Urgent matter? Write to us – we\'ll get back to you as soon as possible, at the latest after the break.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'feiertag-blackfriday', name: 'Black Friday', category: 'feiertage', description: 'Dark promotional design for Black Friday and Cyber Monday', subject: 'Black Friday: only until Monday', preheader: 'Our best prices of the year.', theme: 'night', tags: 'black friday cyber monday deals november sale' },
    (t) => [
      brand(t, 'plain'),
      hero(t, { tone: 'deep', kicker: 'Black Friday', title: 'The best prices of the year', text: 'Until Monday, 11:59 pm – on many of our bestsellers.', button: ['See the deals', 'https://example.com/blackfriday'], padY: 56 }),
      stats(t, [['−30 %', 'on bestsellers'], ['−20 %', 'on everything else'], ['4 days', 'Time to grab a deal']]),
      copy(t, 'Hi {{contact.first_name|there}}, don\'t wait too long – in our experience the most popular items sell out first.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'feiertag-oeffnungszeiten', name: 'Holiday opening hours', category: 'feiertage', description: 'Overview of changed opening hours – ideal for shops, practices, restaurants', subject: 'Our opening hours over the holidays', preheader: 'So you don\'t find the door closed.', theme: 'slate', tags: 'opening hours holidays closed shop practice restaurant' },
    (t) => [
      brand(t),
      copy(t, 'Hi {{contact.first_name|there}}, special hours apply around the holidays. Here\'s the overview.', { title: 'Changed opening hours', level: 1 }),
      facts(t, [['24 December', '9:00 am – 1:00 pm'], ['25 + 26 December', 'Closed'], ['27 – 30 December', '10:00 am – 4:00 pm'], ['31 December', '9:00 am – 1:00 pm']], { tone: 'soft' }),
      copy(t, 'From 2 January we\'ll be back for you at our usual times.', { align: 'center' }),
      foot(t),
    ],
  ),
];

