import { action, bullets, brand, cards, copy, couponBlock, facts, foot, hero, panel, quoteBlock, scaleBlock, stats, steps, tpl, type GalleryTemplate } from './mk-gallery-kit.js';

/** Template gallery, part 3: B2B & Vertrieb, Coach & Beratung, Handwerk & Dienstleistung, E-Commerce, Feedback & Reaktivierung. */

export const B2B: GalleryTemplate[] = [
  tpl(
    { key: 'b2b-erstkontakt', name: 'First contact (short and personal)', category: 'b2b', description: 'Simple approach without images, one concrete question at the end (formal)', subject: 'Quick question about {{contact.company|your company}}', preheader: 'Is this relevant for you? Two minutes\' reading time.', theme: 'slate', formal: 'sie', tags: 'first contact prospecting cold outreach sales outreach' },
    (t) => [
      copy(t, 'Dear {{contact.name|Sir or Madam}},\n\nI noticed that {{contact.company|your company}} is dealing with a similar issue to one we\'ve helped other companies in your industry with: less effort in day-to-day business, more time for what matters.\n\nIn concrete terms: one customer saved around six hours a week.\n\n**Would a short 15-minute call be of interest to you?** Simply reply with “Yes” – I\'ll then suggest two times.\n\nKind regards\n{{location.name}}', { padY: 30 }),
      foot(t, 'You are receiving this message as a business contact. If you do not wish to receive further messages, unsubscribe here.'),
    ],
  ),
  tpl(
    { key: 'b2b-fallstudie', name: 'Case study with results', category: 'b2b', description: 'A customer success in three numbers, with a quote and a link to the full story (formal)', subject: 'How a company in your industry saved 30% of its time', preheader: 'A case study in three minutes.', theme: 'ocean', formal: 'sie', tags: 'case study case study reference customer success results' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Case study', title: '30% less effort in three months', text: 'Dear {{contact.name|Sir or Madam}}, here\'s how a mid-sized business simplified its processes.', align: 'left', padY: 44 }),
      stats(t, [['−30 %', 'Processing time'], ['+22 %', 'satisfied customers'], ['3 mo.', 'to results']]),
      panel(t, [quoteBlock(t, 'plain', 'We didn\'t think it would be so quick. Today nobody wants to go back to the old way.', 'Managing Director, mechanical engineering company')], 'plain', 16),
      action(t, 'Read the full case study', 'https://example.com/fallstudie', { align: 'left' }),
      foot(t, 'You are receiving this message as a business contact.'),
    ],
  ),
  tpl(
    { key: 'b2b-angebot-nachfassen', name: 'Quote follow-up', category: 'b2b', description: 'Friendly follow-up on a quote – without pressure, with an easy way to reply (formal)', subject: 'Your quote: do you have any questions?', preheader: 'Just checking that everything is clear.', theme: 'teal', formal: 'sie', tags: 'quote follow-up follow-up sales enquiry' },
    (t) => [
      copy(t, 'Dear {{contact.name|Sir or Madam}},\n\na few days ago we sent you our quote. I just wanted to check whether it arrived and whether you have any questions.\n\nThe easiest way is to reply with one of these three options:\n\n- **“Go ahead”** – then I\'ll prepare everything else.\n- **“Questions”** – then I\'ll be happy to call you.\n- **“Later”** – then I\'ll get in touch at the time you name.\n\nKind regards\n{{location.name}}', { padY: 28 }),
      foot(t, 'You are receiving this message because we prepared a quote for you.'),
    ],
  ),
  tpl(
    { key: 'b2b-terminanfrage', name: 'Meeting request with booking link', category: 'b2b', description: 'Short invitation to a call, book a time directly via the link (formal)', subject: '15 minutes for a call?', preheader: 'Pick a time that suits you.', theme: 'violet', formal: 'sie', tags: 'appointment booking call calendar sales demo' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', title: '15 minutes well spent', text: 'Dear {{contact.name|Sir or Madam}}, in a short call we\'ll show you what we can do for {{contact.company|your company}} – without obligation.', button: ['Choose a time', 'https://example.com/termin'], align: 'left', padY: 38 }),
      bullets(t, ['Discuss your situation in five minutes', 'Concrete ideas for your case', 'Then decide in your own time'], { title: 'How the call works', mark: '✓' }),
      foot(t, 'You are receiving this message as a business contact.'),
    ],
  ),
];

export const COACH: GalleryTemplate[] = [
  tpl(
    { key: 'coach-erstgespraech', name: 'Free intro call', category: 'coach', description: 'Invitation to get to know each other with a three-step process and a booking button', subject: 'Let\'s get to know each other – free and without obligation', preheader: '30 minutes that move you forward.', theme: 'berry', tags: 'coaching consulting intro call get to know book appointment' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Free intro call', title: 'You don\'t have to solve everything alone', text: 'Hi {{contact.first_name|there}}, in 30 minutes we\'ll clarify where you stand, where you want to go – and whether I can support you along the way.', button: ['Book a call', 'https://example.com/erstgespraech'], padY: 40 }),
      steps(t, [['You pick a time', 'Online by video or by phone.'], ['We talk openly', 'You talk, I listen and ask questions.'], ['You decide', 'No pressure – “No, thank you” is completely fine too.']], { title: 'How it works' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'coach-impuls', name: 'Weekly impulse', category: 'coach', description: 'One thought, one small task – personal and calm in design', subject: 'Your impulse for this week', preheader: 'A question that moves you forward.', theme: 'gold', tags: 'impulse weekly impulse mindfulness task coach newsletter' },
    (t) => [
      brand(t),
      copy(t, '“What would you do today if you knew you would succeed?”', { title: 'Impulse of the week', level: 1, align: 'center', padY: 28 }),
      copy(t, 'Hi {{contact.first_name|there}},\n\ntake ten minutes today and write down the answer – unfiltered, without judging it. Often the next small step shows up in it.\n\nIf you like, tell me what came out of it. I reply personally.\n\nWarm regards\n{{location.name}}', { padY: 12 }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'coach-kundenstimme', name: 'Testimonial and offer', category: 'coach', description: 'A real experience as a quote, with the matching offer below', subject: 'What {{contact.first_name|others}} have experienced with our support', preheader: 'One experience – and your opportunity.', theme: 'teal', tags: 'testimonial customer voice review experience reference offer' },
    (t) => [
      brand(t),
      panel(t, [quoteBlock(t, 'soft', 'For the first time I feel like I\'m going my own way. The conversations gave me clarity I would never have found on my own.', 'Anna K., participant')], 'soft', 28),
      copy(t, 'If that\'s what you want too: my 12-week programme starts next month. There are only a few places so that I can take time for everyone.', { title: 'The next programme', align: 'center' }),
      action(t, 'More about the programme', 'https://example.com/programm'),
      foot(t),
    ],
  ),
];

export const HANDWERK: GalleryTemplate[] = [
  tpl(
    { key: 'handwerk-termin', name: 'Appointment confirmed', category: 'handwerk', description: 'Appointment confirmation with date, time and notes for the visit (formal)', subject: 'Your appointment with {{location.name}} is confirmed', preheader: 'All the details at a glance.', theme: 'ember', formal: 'sie', service: true, tags: 'trades appointment confirmation technician visit directions' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Appointment confirmed', title: 'We come to you', text: 'Dear {{contact.name|Sir or Madam}}, we\'re glad we can help you. Here are the details of your appointment.', align: 'left', padY: 34 }),
      facts(t, [['Date', 'Tuesday, 14 October'], ['Time', 'between 8:00 and 10:00 am'], ['Place', 'At your premises'], ['Contact person', 'Our team phone']], { tone: 'plain' }),
      bullets(t, ['Please ensure free access to the work area', 'Please keep pets secured during the visit', 'If we\'re running late, we\'ll call you in good time'], { title: 'To prepare', mark: '•' }),
      foot(t, 'This email concerns your appointment with us.'),
    ],
  ),
  tpl(
    { key: 'handwerk-angebot', name: 'Your quote is ready', category: 'handwerk', description: 'Quote via link to view and accept – with validity and a note on questions (formal)', subject: 'Your quote from {{location.name}}', preheader: 'To view and accept online.', theme: 'slate', formal: 'sie', service: true, tags: 'trades quote estimate acceptance online' },
    (t) => [
      brand(t, 'plain', 'left'),
      copy(t, 'Dear {{contact.name|Sir or Madam}},\n\nthank you for your enquiry. We\'ve prepared your quote. You can view it online, save it as a PDF and accept it with one click.', { title: 'Your quote is ready', level: 1 }),
      facts(t, [['Valid until', '31 October'], ['Start of work', 'by arrangement']], { tone: 'soft' }),
      action(t, 'See the offer', 'https://example.com/angebot', { align: 'left' }),
      copy(t, 'If you have any questions or would like to change something, simply reply to this email.\n\nKind regards\n{{location.name}}'),
      foot(t, 'This email concerns your enquiry with us.'),
    ],
  ),
  tpl(
    { key: 'handwerk-wartung', name: 'Maintenance is due', category: 'handwerk', description: 'Friendly reminder of the annual maintenance with a booking link', subject: 'Time for the annual maintenance', preheader: 'So that everything runs reliably.', theme: 'forest', formal: 'sie', tags: 'maintenance inspection annual heating reminder customer care' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Annual maintenance', title: 'It\'s that time again', text: 'Dear {{contact.name|Sir or Madam}}, a year has passed since your last maintenance. A regular check extends the lifespan and prevents breakdowns.', button: ['Book a maintenance appointment', 'https://example.com/wartung'], align: 'left', padY: 36 }),
      bullets(t, ['Inspection of all important components', 'Cleaning and adjustment', 'Short report with recommendations'], { title: 'What\'s included', mark: '✓' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'handwerk-danke-bewertung', name: 'Thank you after the job', category: 'handwerk', description: 'Thanks and a friendly request for a review after completed work', subject: 'Thank you for your order – how satisfied were you?', preheader: 'Your opinion helps us and others.', theme: 'ocean', formal: 'sie', tags: 'thanks job review google review completion follow-up' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', title: 'Thank you very much for your trust', text: 'Dear {{contact.name|Sir or Madam}}, the work has been completed. We hope you\'re satisfied.', align: 'left', padY: 38 }),
      copy(t, 'If so, we\'d appreciate a short review. It takes a minute and helps others find us.', { align: 'center' }),
      action(t, 'Leave a review', 'https://example.com/bewertung'),
      copy(t, 'Did something not go quite as it should? Please reply directly to this email – we\'ll take care of it.', { align: 'center' }),
      foot(t),
    ],
  ),
];

export const ECOMMERCE: GalleryTemplate[] = [
  tpl(
    { key: 'shop-bestellung', name: 'Order confirmation', category: 'ecommerce', description: 'Thanks for the order with an overview, delivery note and contact', subject: 'Thank you for your order', preheader: 'We\'ve received it and are taking care of it.', theme: 'ocean', service: true, tags: 'order confirmation shop order purchase' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Order received', title: 'Thank you, {{contact.first_name|friend}}!', text: 'We\'re carefully packing your order right now. As soon as it\'s on its way, you\'ll get another email.', padY: 36 }),
      facts(t, [['Delivery time', '2 – 4 working days'], ['Versand', 'Free over €50']], { tone: 'plain' }),
      action(t, 'View order', 'https://example.com/konto/bestellungen'),
      copy(t, 'Questions about your order? Just reply to this email.', { align: 'center' }),
      foot(t, 'This email concerns your order with us.'),
    ],
  ),
  tpl(
    { key: 'shop-warenkorb-1', name: 'Basket: you forgot something', category: 'ecommerce', description: 'First reminder after an abandoned purchase – friendly, with a direct link', subject: 'You forgot something, {{contact.first_name|}}', preheader: 'Your basket is waiting for you.', theme: 'ocean', tags: 'basket abandoned reminder checkout abandoned cart forgotten' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Almost there', title: 'Your basket is waiting', text: 'Hi {{contact.first_name|there}}, you were just about to order “{{event.product_name|your product}}”. With one click you can carry on where you left off.', button: ['Complete now', '{{event.recovery_url}}'], padY: 40 }),
      bullets(t, ['Secure payment', 'Ready to go right after purchase', 'We\'re happy to help with any questions'], { title: 'Good to know', mark: '✓' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'shop-warenkorb-2', name: 'Basket: still unsure?', category: 'ecommerce', description: 'Second reminder: address objections and answer questions', subject: 'Any questions about “{{event.product_name|your order}}”?', preheader: 'We\'ll answer whatever is still holding you back.', theme: 'teal', tags: 'basket abandoned questions objections faq reminder second' },
    (t) => [
      brand(t),
      copy(t, 'Hi {{contact.first_name|there}}, maybe you had a question before ordering. Here are the answers to the most common ones.', { title: 'Still unsure?', level: 1 }),
      cards(t, [
        { title: 'Is this right for me?', text: 'Yes, if you\'re looking for a simple solution. Send us a quick reply and we\'ll give you honest advice.' },
        { title: 'What if it isn\'t right?', text: 'You have 14 days to take a good look at it. No ifs or buts.' },
      ], { tone: 'soft' }),
      action(t, 'Back to my order', '{{event.recovery_url}}'),
      foot(t),
    ],
  ),
  tpl(
    { key: 'shop-warenkorb-3', name: 'Basket: last reminder', category: 'ecommerce', description: 'Third and final reminder – short, clear, without pressure', subject: 'Last reminder: “{{event.product_name|your product}}”', preheader: 'After that we\'ll leave you in peace.', theme: 'ember', tags: 'basket abandoned last reminder third' },
    (t) => [
      brand(t),
      hero(t, { tone: 'accent', title: 'This is our last reminder', text: 'Hi {{contact.first_name|there}}, we don\'t want to bother you. That\'s why this is the last email about “{{event.product_name|your order}}”.', button: ['Order after all', '{{event.recovery_url}}'], padY: 40 }),
      copy(t, 'If you\'re no longer interested, you don\'t need to do anything. We wish you all the best!', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'shop-versand', name: 'Your parcel is on its way', category: 'ecommerce', description: 'Shipping notification with tracking number and tracking link', subject: 'Your parcel is on its way', preheader: 'Track your delivery live.', theme: 'forest', service: true, tags: 'shipping tracking parcel tracking dhl delivery' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'On its way to you', title: 'Your parcel is on its way', text: 'Hi {{contact.first_name|there}}, your order has left our warehouse and will arrive in the next few days.', button: ['Track shipment', 'https://example.com/tracking'], padY: 38 }),
      facts(t, [['Estimated delivery', '2 – 3 working days'], ['Sendungsnummer', 'is in the link above']], { tone: 'plain' }),
      foot(t, 'This email concerns your order with us.'),
    ],
  ),
  tpl(
    { key: 'shop-bewertung', name: 'How do you like your purchase?', category: 'ecommerce', description: 'Request for a product review a few days after delivery', subject: 'How do you like {{event.product_name|your purchase}}?', preheader: 'Your opinion helps others choose.', theme: 'berry', tags: 'review review product review post-purchase feedback stars' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', title: 'How do you like your purchase?', text: 'Hi {{contact.first_name|there}}, you\'ve had your order for a few days now. We\'d love to know how you like it.', button: ['Leave a review', 'https://example.com/bewertung'], padY: 38 }),
      copy(t, 'Your review helps others decide – and helps us get better. It only takes a minute.', { align: 'center' }),
      copy(t, 'Something not working as expected? Just reply to this email. We\'ll find a solution.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'shop-nachfuellen', name: 'Time to restock', category: 'ecommerce', description: 'Reminder for consumables – shortly before they run out', subject: 'Running low? Reorder now', preheader: 'So you never run out.', theme: 'gold', tags: 'reorder refill repurchase consumables subscription reminder' },
    (t) => [
      brand(t),
      hero(t, { tone: 'deep', kicker: 'Time to restock', title: 'Running low soon', text: 'Hi {{contact.first_name|there}}, in our experience your last order lasts about four weeks. Now is a good time to reorder.', button: ['Reorder', 'https://example.com/shop'], padY: 44 }),
      panel(t, [couponBlock(t, 'soft', 'NACHSCHUB5', '5% off every reorder for regular customers.')], 'soft', 18),
      foot(t),
    ],
  ),
];

export const FEEDBACK: GalleryTemplate[] = [
  tpl(
    { key: 'feedback-empfehlung', name: 'How likely are you to recommend us?', category: 'feedback', description: 'NPS question with ten levels as links and space for open feedback', subject: 'One question: would you recommend us?', preheader: 'One answer, half a minute.', theme: 'violet', tags: 'nps recommendation survey feedback satisfaction net promoter' },
    (t) => [
      brand(t),
      copy(t, 'Hi {{contact.first_name|there}}, how likely are you to recommend {{location.name}} to a friend or colleague?', { title: 'A quick question', level: 1, align: 'center', padY: 28 }),
      panel(t, [scaleBlock(t, 0, 10, (n) => `https://example.com/nps?s=${n}`)], 'soft', 18),
      copy(t, '0 = not at all · 10 = definitely\n\nOne click is enough. Afterwards you can tell us what we could do better.', { align: 'center' }),
      foot(t),
    ],
  ),
  tpl(
    { key: 'reaktivierung-vermisst', name: 'We miss you', category: 'feedback', description: 'Reactivation for inactive contacts with a reason to come back', subject: 'We\'ve missed you, {{contact.first_name|friend}}', preheader: 'A lot has happened – come and take a look.', theme: 'ocean', tags: 'reactivation inactive miss you win-back bring back sunset' },
    (t) => [
      brand(t),
      hero(t, { tone: 'soft', kicker: 'Long time no hear', title: 'We\'ve missed you', text: 'Hi {{contact.first_name|there}}, it\'s been a while. A lot has happened since then – and we\'d love to show you what.', button: ['What\'s new?', 'https://example.com/neu'], padY: 40 }),
      panel(t, [couponBlock(t, 'plain', 'WIEDERDA10', 'A little welcome back: 10% off your next order.')], 'plain', 16),
      foot(t),
    ],
  ),
  tpl(
    { key: 'reaktivierung-bleibst-du', name: 'Staying with us?', category: 'feedback', description: 'Last email before removing inactive contacts – one click to stay', subject: 'Would you like to keep hearing from us?', preheader: 'One click – otherwise we\'ll take you off our list.', theme: 'slate', tags: 'confirmation stay inactive list clean-up sunset unsubscribe last' },
    (t) => [
      brand(t),
      copy(t, 'Hi {{contact.first_name|there}},\n\nwe\'ve noticed that you haven\'t opened our emails for a while. That\'s completely fine – but we don\'t want to bother you with messages that don\'t interest you.\n\n**If you\'d like to keep hearing from us, please click the button.** Otherwise we\'ll remove you from our mailing list in the next few weeks.', { title: 'Staying with us?', level: 1, padY: 24 }),
      action(t, 'Yes, I\'d like to stay', 'https://example.com/bleiben'),
      copy(t, 'You don\'t need to do anything if you no longer want to hear from us. Thank you for your time with us!', { align: 'center' }),
      foot(t),
    ],
  ),
];

