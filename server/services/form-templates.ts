import type { FieldType, FormField, FormSettings } from './form-fields.js';

/**
 * Ready-made forms in German (Vorlagen-Galerie): lead qualification with a score, NPS survey, application, event registration, quiz,
 * quote request for craftspeople, coaching intro call, calculators, a paid order and more. Each one is a plain list of fields plus
 * settings – opening one makes a normal form that can be changed like any other.
 */

type Draft = Partial<Omit<FormField, 'jumps' | 'show_if' | 'type'>> & {
  type: FieldType;
  label: string;
  /** Short name other fields refer to (jumps, show_if). */
  key?: string;
  jumps?: { op: string; value?: string; goto: string }[];
  show_if?: { field: string; op: string; value?: string };
};

export interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  kind: 'form' | 'survey';
  mode: 'classic' | 'typeform';
  /** The form needs one of the sub-account's products (payment field). */
  needs_product?: boolean;
  fields: FormField[];
  settings: FormSettings;
}

const t = (type: FieldType, label: string, extra: Partial<Draft> = {}): Draft => ({ type, label, ...extra });
const text = (label: string, extra: Partial<Draft> = {}) => t('text', label, extra);
const first = () => t('text', 'First name', { name: 'first_name', required: true, key: 'vorname' });
const last = () => t('text', 'Last name', { name: 'last_name', key: 'nachname' });
const email = () => t('email', 'E-Mail', { name: 'email', required: true, key: 'email' });
const phone = (req = false) => t('phone', 'Phone', { name: 'phone', required: req, key: 'telefon' });
const consent = (label = 'I agree to the processing of my data in accordance with the privacy policy.') => t('consent', label, { name: 'consent', required: true, key: 'consent' });
const contact = (withPhone = true, req = false): Draft[] => [first(), last(), email(), ...(withPhone ? [phone(req)] : []), consent()];
const choice = (type: 'radio' | 'select' | 'checkbox', label: string, options: string[], extra: Partial<Draft> = {}) => t(type, label, { options, ...extra });
const pts = (options: string[], points: number[]) => Object.fromEntries(options.map((o, i) => [o, points[i] ?? 0]));

/** Drafts → fields: ids f1…, names from keys, `@key` references turned into ids (jumps) and names (show_if). */
function build(drafts: Draft[]): FormField[] {
  const idOf = new Map<string, string>();
  const nameOf = new Map<string, string>();
  drafts.forEach((d, i) => {
    const id = `f${i + 1}`;
    const name = d.name ?? d.key ?? `feld_${i + 1}`;
    if (d.key) {
      idOf.set(d.key, id);
      nameOf.set(d.key, name);
    }
  });
  const ref = (v: string, m: Map<string, string>) => (v.startsWith('@') ? (m.get(v.slice(1)) ?? v) : v);
  return drafts.map((d, i) => {
    const { key, jumps, show_if, ...rest } = d;
    const out: FormField = { id: `f${i + 1}`, name: d.name ?? key ?? `feld_${i + 1}`, required: false, options: [], ...rest } as FormField;
    if (jumps) out.jumps = jumps.map((j) => ({ op: j.op as any, value: j.value ?? '', goto: j.goto === 'end' ? 'end' : ref(j.goto, idOf) }));
    if (show_if) out.show_if = { field: ref(show_if.field, nameOf), op: show_if.op as any, value: show_if.value ?? '' };
    return out;
  });
}

const THANKS = 'Thank you! We\'ll be in touch with you shortly.';

const defs: (Omit<Template, 'fields'> & { drafts: Draft[] })[] = [
  {
    id: 'kontakt',
    name: 'Contact form',
    category: 'General',
    description: 'Name, email, phone and message – the classic for any website.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Write to us', thank_you: THANKS, submit_text: 'Send message', theme: { preset: 'standard' } },
    drafts: [first(), last(), email(), phone(), t('textarea', 'Your message', { name: 'message', required: true, key: 'nachricht' }), consent()],
  },
  {
    id: 'lead-qualifizierung',
    name: 'Lead qualification',
    category: 'Sales',
    description: 'Five questions, one score: hot, warm and cold leads each get their own result and a tag. Anyone without a budget skips straight to the contact details.',
    kind: 'form',
    mode: 'typeform',
    settings: {
      title: 'Are we a good fit?',
      thank_you: THANKS,
      submit_text: 'Submit',
      auto_advance: true,
      theme: { preset: 'dunkel' },
      welcome: { title: 'In 2 minutes we\'ll know whether we\'re a good fit', text: 'Answer a few short questions – then we\'ll get in touch personally.', button: 'Let\'s go' },
      show_result: false,
      endings: [
        { var: 'score', min: 9, max: null, title: 'That\'s a great fit!', text: 'You\'ll get a call from us today. Your result: {{score}} of 12 points.', redirect_url: '', tag: 'lead:heiss' },
        { var: 'score', min: 5, max: 8, title: 'That looks promising', text: 'We\'ll get in touch in the next few days with a proposal. Your result: {{score}} of 12 points.', redirect_url: '', tag: 'lead:warm' },
        { var: 'score', min: null, max: 4, title: 'Thank you for your interest', text: 'We\'ll send you some helpful material until the timing is right.', redirect_url: '', tag: 'lead:kalt' },
      ],
    },
    drafts: [
      choice('radio', 'How many people work in your company?', ['Just me', '2 to 5', '6 to 20', 'More than 20'], { key: 'team', required: true, points: pts(['Just me', '2 to 5', '6 to 20', 'More than 20'], [0, 1, 2, 3]) }),
      choice('radio', 'What is your budget for this project?', ['No budget', 'Up to €1,000', '€1,000 to €5,000', 'More than €5,000'], {
        key: 'budget',
        required: true,
        points: pts(['No budget', 'Up to €1,000', '€1,000 to €5,000', 'More than €5,000'], [0, 1, 2, 3]),
        jumps: [{ op: 'eq', value: 'No budget', goto: '@vorname' }],
      }),
      choice('radio', 'When would you like to start?', ['Immediately', 'In 1 to 3 months', 'Later', 'I don\'t know yet'], { key: 'start', required: true, points: pts(['Immediately', 'In 1 to 3 months', 'Later', 'I don\'t know yet'], [3, 2, 1, 0]) }),
      choice('radio', 'Do you make the decision yourself?', ['Yes, on my own', 'Together with others', 'I\'m gathering information for others'], { key: 'entscheider', required: true, points: pts(['Yes, on my own', 'Together with others', 'I\'m gathering information for others'], [3, 2, 0]) }),
      t('heading', 'Almost done – how can we reach you?', { key: 'ueberschrift' }),
      ...contact(true, false),
    ],
  },
  {
    id: 'nps-umfrage',
    name: 'Customer survey with NPS',
    category: 'Surveys',
    description: 'The classic recommendation question (0–10). Promoters are asked for the reason, detractors for what\'s missing.',
    kind: 'survey',
    mode: 'typeform',
    settings: { title: 'How satisfied are you?', thank_you: 'Thank you very much for your feedback!', theme: { preset: 'ozean' }, auto_advance: true, tags: ['umfrage:nps'] },
    drafts: [
      t('nps', 'How likely are you to recommend us?', { name: 'nps', key: 'nps', required: true }),
      t('textarea', 'What do you particularly like?', { name: 'gut', key: 'gut', show_if: { field: '@nps', op: 'gte', value: '9' } }),
      t('textarea', 'What could we do better?', { name: 'besser', key: 'besser', show_if: { field: '@nps', op: 'lte', value: '6' } }),
      t('textarea', 'Is there anything else you\'d like to tell us?', { name: 'sonstiges', key: 'sonstiges', show_if: { field: '@nps', op: 'filled' } }),
      t('email', 'May we get in touch with you? Then enter your email here.', { name: 'email', key: 'email' }),
    ],
  },
  {
    id: 'bewerbung',
    name: 'Application',
    category: 'Personal',
    description: 'Application form with CV upload, preferred start date and salary expectations on two pages.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Apply to join us', thank_you: 'Thank you for your application! We\'ll get back to you within two weeks.', submit_text: 'Send application', theme: { preset: 'wald' }, tags: ['bewerbung'] },
    drafts: [
      t('heading', 'About you', { key: 'h1' }),
      first(),
      last(),
      email(),
      phone(),
      t('page_break', '', { key: 'p1' }),
      t('heading', 'About your application', { key: 'h2' }),
      choice('select', 'Which position are you applying for?', ['Customer service', 'Sales', 'Marketing', 'Accounting', 'Speculative application'], { name: 'stelle', key: 'stelle', required: true }),
      t('date', 'Earliest start date', { name: 'start', key: 'start' }),
      t('number', 'Salary expectations (gross per year, in €)', { name: 'gehalt', key: 'gehalt', min: 0 }),
      t('file', 'CV (PDF)', { name: 'lebenslauf', key: 'cv', required: true }),
      t('file', 'Cover letter and references (optional)', { name: 'unterlagen', key: 'unterlagen' }),
      t('textarea', 'Why would you like to work with us?', { name: 'motivation', key: 'motivation' }),
      consent('I consent to my application data being stored for the purpose of the selection process.'),
    ],
  },
  {
    id: 'event-anmeldung',
    name: 'Event registration',
    category: 'Events',
    description: 'Registration with number of attendees, dietary requirements and a question for the audience.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Event registration', thank_you: 'You\'re in! All the details will arrive by email.', submit_text: 'Register', theme: { preset: 'pastell' }, tags: ['event:angemeldet'] },
    drafts: [
      first(),
      last(),
      email(),
      phone(),
      t('number', 'How many people are coming with you (including you)?', { name: 'personen', key: 'personen', required: true, min: 1, max: 10, value: '1' }),
      choice('checkbox', 'Dietary requirements', ['Vegetarian', 'Vegan', 'Gluten-free', 'Lactose-free', 'None'], { name: 'essen', key: 'essen' }),
      t('textarea', 'Which question should the event definitely answer?', { name: 'frage', key: 'frage' }),
      consent(),
    ],
  },
  {
    id: 'wissensquiz',
    name: 'Quiz with results',
    category: 'Marketing',
    description: 'Five knowledge questions with points, a result based on the score and a matching tag – ideal as a lead magnet.',
    kind: 'form',
    mode: 'typeform',
    settings: {
      title: 'How fit are you in online marketing?',
      thank_you: 'Thanks for taking part!',
      theme: { preset: 'knallig' },
      auto_advance: true,
      show_result: true,
      welcome: { title: 'How fit are you in online marketing?', text: 'Five questions, two minutes – at the end you\'ll get your results.', button: 'Start the quiz' },
      endings: [
        { var: 'score', min: 5, max: null, title: 'Pro!', text: 'You got {{score}} out of 5 right. You really know your stuff – shall we talk about the next level?', redirect_url: '', tag: 'quiz:profi' },
        { var: 'score', min: 3, max: 4, title: 'Doing well', text: 'You got {{score}} out of 5 right. With a few tricks you can get a lot more out of it.', redirect_url: '', tag: 'quiz:fortgeschritten' },
        { var: 'score', min: null, max: 2, title: 'There\'s room for improvement', text: 'You got {{score}} out of 5 right. No problem – we\'ll send you the most important basics.', redirect_url: '', tag: 'quiz:einsteiger' },
      ],
    },
    drafts: [
      choice('radio', 'What does the abbreviation “SEO” stand for?', ['Search Engine Optimization', 'Social Email Outreach', 'Sales Evaluation Overview'], { key: 'q1', required: true, points: { 'Search Engine Optimization': 1 } }),
      choice('radio', 'Which metric shows how many visitors bought something?', ['Bounce rate', 'Conversion rate', 'Reach'], { key: 'q2', required: true, points: { 'Conversion rate': 1 } }),
      choice('radio', 'How often should a newsletter be tested at least before comparing results?', ['Not at all', 'With one variant', 'With at least two variants (A/B test)'], { key: 'q3', required: true, points: { 'With at least two variants (A/B test)': 1 } }),
      choice('radio', 'What makes a good call to action?', ['One clear, single goal', 'As many buttons as possible', 'Small, grey text'], { key: 'q4', required: true, points: { 'One clear, single goal': 1 } }),
      choice('radio', 'When can an email address be used for advertising?', ['Whenever it is public', 'Only with valid consent', 'If you know the name'], { key: 'q5', required: true, points: { 'Only with valid consent': 1 } }),
      t('heading', 'Where may we send your results?', { key: 'ueb' }),
      first(),
      email(),
      consent(),
    ],
  },
  {
    id: 'angebot-handwerk',
    name: 'Trade quote request',
    category: 'Trades & services',
    description: 'Trade, property, timeframe and photos – so you can make an offer without asking three times.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Request a quote', thank_you: 'Thank you for your enquiry! You\'ll usually receive a quote within two working days.', theme: { preset: 'warm' }, auto_advance: true, tags: ['anfrage:handwerk'] },
    drafts: [
      choice('radio', 'Which trade do you need?', ['Painting', 'Electrical', 'Plumbing and heating', 'Carpentry', 'Garden and landscaping', 'Other'], { name: 'gewerk', key: 'gewerk', required: true }),
      choice('radio', 'What kind of property is it?', ['Flat', 'Detached house', 'Apartment building', 'Business'], { name: 'objekt', key: 'objekt', required: true }),
      t('textarea', 'Briefly describe what needs to be done', { name: 'beschreibung', key: 'beschreibung', required: true, placeholder: 'e.g. paint living room and hallway, ceilings are white' }),
      t('file', 'Do you have photos? That helps us a lot.', { name: 'fotos', key: 'fotos' }),
      choice('radio', 'When should work start?', ['As soon as possible', 'In 1 to 2 months', 'Later in the year', 'I\'m just planning'], { name: 'zeitraum', key: 'zeitraum', required: true }),
      text('Postcode of the property', { name: 'plz', key: 'plz', required: true }),
      t('heading', 'Where should we send the quote?', { key: 'ueb' }),
      ...contact(true, true),
    ],
  },
  {
    id: 'coaching-erstgespraech',
    name: 'Coaching intro call',
    category: 'Coaching',
    description: 'Goals, urgency and availability – so the intro call is well prepared.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Arrange an intro call', thank_you: 'Thank you! I\'ll get back to you within 24 hours with suggested times.', theme: { preset: 'pastell' }, welcome: { title: 'Great to have you here', text: 'Tell me briefly where you stand – then we\'ll make the most of our conversation.', button: 'Next' }, tags: ['coaching:erstgespraech'] },
    drafts: [
      t('textarea', 'What is your most important goal for the next 6 months?', { name: 'ziel', key: 'ziel', required: true }),
      t('textarea', 'What has been holding you back so far?', { name: 'hindernis', key: 'hindernis' }),
      t('scale', 'How urgent is this for you?', { name: 'dringlichkeit', key: 'dringlichkeit', required: true, min: 1, max: 10, labels: ['not urgent', 'very urgent'] }),
      choice('radio', 'How much time can you set aside per week?', ['Up to 1 hour', '1 to 3 hours', 'More than 3 hours'], { name: 'zeit', key: 'zeit', required: true }),
      t('date_range', 'When would a call suit you?', { name: 'zeitraum', key: 'zeitraum', required: true }),
      ...contact(true, false),
    ],
  },
  {
    id: 'newsletter',
    name: 'Newsletter sign-up',
    category: 'Marketing',
    description: 'Short and clear: email, first name and genuine consent.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Stay up to date', thank_you: 'Almost done – please confirm your subscription in the email we\'ve just sent you.', submit_text: 'Register', theme: { preset: 'minimal' }, tags: ['newsletter'], consent: { marketing: true, field: 'consent', purposes: ['newsletter'], channels: [], doi: 'inherit' } },
    drafts: [first(), email(), consent('Yes, I\'d like to receive the newsletter and can unsubscribe at any time.')],
  },
  {
    id: 'terminanfrage',
    name: 'Appointment request',
    category: 'Trades & services',
    description: 'Preferred period and time – you confirm the appointment by phone or email.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Request an appointment', thank_you: 'Thank you! We\'ll confirm your preferred appointment as soon as possible.', submit_text: 'Request an appointment', theme: { preset: 'ozean' } },
    drafts: [
      choice('select', 'What is it about?', ['Consulting', 'Treatment / service', 'Question about an order', 'Other'], { name: 'anliegen', key: 'anliegen', required: true }),
      t('date_range', 'When suits you? (period)', { name: 'wunschzeitraum', key: 'zeitraum', required: true }),
      choice('radio', 'Time of day', ['Morning', 'Midday', 'Afternoon', 'Evening'], { name: 'tageszeit', key: 'tageszeit' }),
      ...contact(true, true),
    ],
  },
  {
    id: 'csat',
    name: 'Customer satisfaction (stars)',
    category: 'Surveys',
    description: 'Stars for service and product, a recommendation question and space for praise and criticism.',
    kind: 'survey',
    mode: 'typeform',
    settings: { title: 'How was your experience?', thank_you: 'Thank you – your feedback helps us!', theme: { preset: 'warm' }, auto_advance: true },
    drafts: [
      t('rating', 'How satisfied are you overall?', { name: 'gesamt', key: 'gesamt', required: true }),
      t('rating', 'How would you rate our service?', { name: 'service', key: 'service', required: true }),
      t('rating', 'How would you rate the product?', { name: 'produkt', key: 'produkt' }),
      t('textarea', 'What could we do better?', { name: 'besser', key: 'besser', show_if: { field: '@gesamt', op: 'lte', value: '3' } }),
      t('textarea', 'What did you like?', { name: 'gefallen', key: 'gefallen', show_if: { field: '@gesamt', op: 'gte', value: '4' } }),
    ],
  },
  {
    id: 'mitarbeiterbefragung',
    name: 'Employee survey',
    category: 'Personal',
    description: 'Anonymous survey with scales: satisfaction, teamwork, leadership and a free-text field.',
    kind: 'survey',
    mode: 'classic',
    settings: { title: 'How are you doing in the team?', description: 'The survey is anonymous. We do not store any names.', thank_you: 'Thank you for your openness!', submit_text: 'Submit', theme: { preset: 'wald' }, notify_team: false },
    drafts: [
      t('scale', 'I enjoy working here.', { name: 'zufriedenheit', key: 'a', required: true, min: 1, max: 5, labels: ['disagree', 'strongly agree'] }),
      t('scale', 'Teamwork in the team works well.', { name: 'team', key: 'b', required: true, min: 1, max: 5, labels: ['disagree', 'strongly agree'] }),
      t('scale', 'I get the feedback I need.', { name: 'feedback', key: 'c', required: true, min: 1, max: 5, labels: ['disagree', 'strongly agree'] }),
      t('scale', 'My workload is reasonable.', { name: 'belastung', key: 'd', required: true, min: 1, max: 5, labels: ['disagree', 'strongly agree'] }),
      t('ranking', 'What matters more to you? Put these in order.', { name: 'prioritaeten', key: 'prio', options: ['Higher salary', 'More flexible working hours', 'Training & development', 'Better equipment', 'More team events'] }),
      t('textarea', 'What should we definitely change – or keep?', { name: 'freitext', key: 'frei' }),
    ],
  },
  {
    id: 'produkt-feedback',
    name: 'Product feedback',
    category: 'Surveys',
    description: 'Stars, a ranking of features and the open question about what\'s missing.',
    kind: 'survey',
    mode: 'typeform',
    settings: { title: 'Your feedback on the product', thank_you: 'Thank you! We read every piece of feedback.', theme: { preset: 'dunkel' } },
    drafts: [
      t('rating', 'How much do you like the product?', { name: 'sterne', key: 'sterne', required: true, max: 5 }),
      t('ranking', 'Which features are most important to you?', { name: 'funktionen', key: 'fk', required: true, options: ['Ease of use', 'Speed', 'Reports', 'Integrations', 'Support'] }),
      t('textarea', 'What are you still missing?', { name: 'fehlt', key: 'fehlt' }),
      t('email', 'Your email (only if we may follow up)', { name: 'email', key: 'email' }),
    ],
  },
  {
    id: 'webinar-anmeldung',
    name: 'Webinar registration',
    category: 'Events',
    description: 'Name, email and the topics that interest you most.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Register for the webinar for free', thank_you: 'You\'re registered! The link will arrive by email.', submit_text: 'Save your seat', theme: { preset: 'ozean' }, tags: ['webinar:angemeldet'] },
    drafts: [first(), email(), choice('checkbox', 'What interests you in particular?', ['Basics', 'Practical examples', 'Tools', 'Questions and answers'], { name: 'themen', key: 'themen' }), consent()],
  },
  {
    id: 'reklamation',
    name: 'Complaint and support request',
    category: 'Support',
    description: 'Order number, problem, photo and urgency – everything support needs to get started.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'How can we help?', thank_you: 'Thank you, we\'ll take care of it and get back to you as soon as possible.', submit_text: 'Send an enquiry', theme: { preset: 'standard' }, tags: ['support:anfrage'] },
    drafts: [
      text('Order or invoice number', { name: 'bestellnummer', key: 'nr' }),
      choice('select', 'Was ist passiert?', ['Goods damaged', 'Wrong delivery', 'Doesn\'t work', 'Invoice is wrong', 'Other'], { name: 'problem', key: 'problem', required: true }),
      t('textarea', 'Describe the problem', { name: 'beschreibung', key: 'beschreibung', required: true }),
      t('file', 'Photo or screenshot', { name: 'foto', key: 'foto' }),
      choice('radio', 'How urgent is it?', ['No rush', 'Soon, please', 'Urgent'], { name: 'dringlichkeit', key: 'dringlich', required: true }),
      ...contact(true, false),
    ],
  },
  {
    id: 'preisrechner-maler',
    name: 'Painting price calculator',
    category: 'Trades & services',
    description: 'A calculator that works out a guide price live (area, windows, ceiling) – then the customer leaves their details.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Your guide price in 1 minute', thank_you: 'Thank you! We\'ll get back to you with an exact quote.', theme: { preset: 'warm' }, auto_advance: true, tags: ['rechner:maler'] },
    drafts: [
      t('number', 'How large is the area in square metres (walls)?', { name: 'flaeche', key: 'flaeche', required: true, min: 1, max: 2000, placeholder: 'z. B. 85' }),
      t('number', 'How many windows and doors need painting?', { name: 'fenster', key: 'fenster', min: 0, max: 100, value: '0' }),
      choice('radio', 'Should the ceilings be painted too?', ['Yes', 'No'], { name: 'decke', key: 'decke', required: true, points: { Yes: 5, No: 0 } }),
      t('calculator', 'Your guide price (net, without guarantee)', { name: 'richtpreis', key: 'richtpreis', formula: 'flaeche * (12 + decke) + fenster * 25', format: 'currency', hint: 'Wall area €12 per m², ceiling +€5 per m², windows and doors €25 each.' }),
      t('heading', 'Would you like an exact quote?', { key: 'ueb' }),
      ...contact(true, false),
    ],
  },
  {
    id: 'immobilien-anfrage',
    name: 'Property enquiry',
    category: 'Sales',
    description: 'Buy or rent? Depending on the answer, the form asks different questions.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Your dream property', thank_you: 'Thank you! We\'ll look for suitable properties for you and get in touch.', theme: { preset: 'ozean' }, auto_advance: true, tags: ['immobilie:suche'] },
    drafts: [
      choice('radio', 'Would you like to buy or rent?', ['Buy', 'Rent'], {
        name: 'art',
        key: 'art',
        required: true,
        jumps: [{ op: 'eq', value: 'Rent', goto: '@miete' }],
      }),
      choice('radio', 'What is your purchase price range?', ['Up to €250,000', '€250,000 to €500,000', 'More than €500,000'], { name: 'kaufpreis', key: 'kauf', required: true, jumps: [{ op: 'filled', goto: '@zimmer' }] }),
      choice('radio', 'What is your monthly rent (excluding utilities)?', ['Up to €800', '€800 to €1,500', 'More than €1,500'], { name: 'miete', key: 'miete', required: true }),
      t('scale', 'How many rooms do you need at least?', { name: 'zimmer', key: 'zimmer', required: true, min: 1, max: 8, labels: ['1', '8'] }),
      text('In which town or district are you looking?', { name: 'ort', key: 'ort', required: true }),
      ...contact(true, false),
    ],
  },
  {
    id: 'kursanmeldung',
    name: 'Course registration',
    category: 'Events',
    description: 'Choose a course and date, enter billing details, accept the terms.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Register for the course', thank_you: 'Thank you for registering! You\'ll receive a confirmation by email.', submit_text: 'Register', theme: { preset: 'wald' }, tags: ['kurs:angemeldet'] },
    drafts: [
      t('heading', 'Your course', { key: 'h1' }),
      choice('select', 'Course', ['Beginner course', 'Advanced course', 'Intensive weekend'], { name: 'kurs', key: 'kurs', required: true }),
      choice('radio', 'Appointment', ['Monday evening', 'Saturday morning', 'Online live'], { name: 'termin', key: 'termin', required: true }),
      t('heading', 'Your details', { key: 'h2' }),
      first(),
      last(),
      email(),
      text('Billing address (street, postcode, city)', { name: 'address', key: 'adresse', required: true }),
      consent('I have read and accept the terms and conditions.'),
    ],
  },
  {
    id: 'bestellung-zahlung',
    name: 'Order with payment',
    category: 'Shop',
    description: 'Capture contact details and take payment right away (payment via Stripe, product from your products).',
    kind: 'form',
    mode: 'typeform',
    needs_product: true,
    settings: { title: 'Order now', thank_you: 'Thank you for your order!', theme: { preset: 'standard' }, tags: ['bestellung:formular'] },
    drafts: [
      first(),
      last(),
      email(),
      text('Delivery address (street, postcode, city)', { name: 'address', key: 'adresse', required: true }),
      t('textarea', 'Note on the order', { name: 'anmerkung', key: 'anmerkung' }),
      consent('I have read and accept the terms and conditions and the cancellation policy.'),
      t('payment', 'Payment', { name: 'zahlung', key: 'zahlung', product_id: '' }),
    ],
  },
  {
    id: 'gewinnspiel',
    name: 'Prize draw',
    category: 'Marketing',
    description: 'Entry with a prize question, terms of participation and optional newsletter consent.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Take part and win', thank_you: 'You\'re in – fingers crossed!', submit_text: 'Take part', theme: { preset: 'knallig' }, tags: ['gewinnspiel'] },
    drafts: [
      first(),
      last(),
      email(),
      t('text', 'Prize question: What is the capital of Germany?', { name: 'antwort', key: 'antwort', required: true }),
      t('consent', 'I accept the terms of participation.', { name: 'consent', key: 'consent', required: true }),
      t('checkbox', 'Yes, I\'d like to receive news by email in future (can be withdrawn at any time).', { name: 'newsletter', key: 'newsletter' }),
    ],
  },
  {
    id: 'umzug-angebot',
    name: 'Moving quote',
    category: 'Trades & services',
    description: 'From where to where, how much living space, which floor – with a guide price calculated live.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Plan your move', thank_you: 'Thank you! You\'ll receive a binding quote by email.', theme: { preset: 'ozean' }, auto_advance: true, tags: ['anfrage:umzug'] },
    drafts: [
      text('From which postcode are you moving?', { name: 'plz_von', key: 'von', required: true }),
      text('And to which postcode?', { name: 'plz_nach', key: 'nach', required: true }),
      t('date', 'When should the move take place?', { name: 'datum', key: 'datum' }),
      t('number', 'How many square metres of living space do you have?', { name: 'flaeche', key: 'flaeche', required: true, min: 10, max: 500 }),
      choice('radio', 'Which floor do you live on (without a lift)?', ['Ground floor', '1st to 2nd floor', '3rd floor or higher'], { name: 'etage', key: 'etage', required: true, points: pts(['Ground floor', '1st to 2nd floor', '3rd floor or higher'], [0, 3, 6]) }),
      choice('checkbox', 'Do you need any additional services?', ['Packing service', 'Furniture assembly', 'No-parking zone', 'Storage'], { name: 'extras', key: 'extras', points: pts(['Packing service', 'Furniture assembly', 'No-parking zone', 'Storage'], [250, 150, 90, 120]) }),
      t('calculator', 'Guide price (net, non-binding)', { name: 'richtpreis', key: 'richtpreis', formula: '350 + flaeche * 6 + etage * flaeche * 0.4 + extras', format: 'currency' }),
      ...contact(true, true),
    ],
  },
  {
    id: 'reservierung',
    name: 'Restaurant reservation',
    category: 'Trades & services',
    description: 'Date, time, number of guests and occasion – the reservation for restaurants.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Book a table', thank_you: 'Thank you! We\'ll confirm your reservation by email or phone.', submit_text: 'Reserve', theme: { preset: 'elegant' } },
    drafts: [
      t('date', 'Date', { name: 'datum', key: 'datum', required: true }),
      choice('select', 'Time', ['12:00', '12:30', '13:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'], { name: 'uhrzeit', key: 'uhrzeit', required: true }),
      t('number', 'Number of people', { name: 'personen', key: 'personen', required: true, min: 1, max: 20, value: '2' }),
      choice('select', 'Occasion', ['No special occasion', 'Birthday', 'Anniversary', 'Business meal', 'Other'], { name: 'anlass', key: 'anlass' }),
      first(),
      phone(true),
      email(),
      consent(),
    ],
  },
  {
    id: 'probetraining',
    name: 'Fitness trial session',
    category: 'Trades & services',
    description: 'Goal, experience on a slider and the preferred period for the free trial session.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Free trial session', thank_you: 'Thank you! We\'ll get in touch and schedule your trial session.', theme: { preset: 'knallig' }, auto_advance: true, tags: ['probetraining'] },
    drafts: [
      choice('radio', 'What is your goal?', ['Lose weight', 'Build muscle', 'Get fitter', 'Back and mobility', 'Balance to everyday life'], { name: 'ziel', key: 'ziel', required: true }),
      t('scale', 'How much training experience do you have?', { name: 'erfahrung', key: 'erfahrung', required: true, min: 1, max: 10, style: 'slider', labels: ['Beginner', 'Pro'] }),
      t('date_range', 'When can you come for a trial session?', { name: 'zeitraum', key: 'zeitraum', required: true }),
      ...contact(true, true),
    ],
  },
  {
    id: 'steuerberater-erstgespraech',
    name: 'Tax adviser intro call',
    category: 'Trades & services',
    description: 'Legal structure, turnover, concern and the best time for a callback for the initial consultation.',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Request an initial consultation', thank_you: 'Thank you! We\'ll call you at the requested time.', submit_text: 'Request a callback', theme: { preset: 'minimal' }, tags: ['anfrage:steuerberatung'] },
    drafts: [
      choice('select', 'How is your business organised?', ['Sole trader / freelancer', 'Partnership', 'Limited company', 'Club', 'I\'m just starting up'], { name: 'rechtsform', key: 'rechtsform', required: true }),
      choice('select', 'What is your annual turnover?', ['Up to €25,000', '€25,000 to €100,000', '€100,000 to €500,000', 'More than €500,000'], { name: 'umsatz', key: 'umsatz' }),
      choice('checkbox', 'What do you need help with?', ['Accounting', 'Annual accounts', 'Tax return', 'Payroll', 'Start-up advice'], { name: 'anliegen', key: 'anliegen', required: true }),
      choice('radio', 'When may we call you?', ['Morning', 'Afternoon', 'Evening'], { name: 'rueckruf', key: 'rueckruf' }),
      ...contact(true, true),
    ],
  },
  {
    id: 'fotoshooting',
    name: 'Photo shoot enquiry',
    category: 'Trades & services',
    description: 'Image choice for the style (simply add images in the editor), occasion, preferred period and contact.',
    kind: 'form',
    mode: 'typeform',
    settings: { title: 'Your photo shoot', thank_you: 'Thank you! I\'ll get back to you with ideas and a quote.', theme: { preset: 'elegant' }, auto_advance: true, tags: ['anfrage:foto'] },
    drafts: [
      t('picture_choice', 'Which style do you like best?', { name: 'stil', key: 'stil', required: true, options: ['Natural and bright', 'Dark and dramatic', 'Playful and colourful', 'Black and white'], images: ['', '', '', ''] }),
      choice('radio', 'What do you need the photos for?', ['Application / business', 'Families and couples', 'Wedding', 'Products', 'Other'], { name: 'anlass', key: 'anlass', required: true }),
      t('date_range', 'When should the shoot take place?', { name: 'zeitraum', key: 'zeitraum' }),
      t('textarea', 'Is there anything we should know?', { name: 'wunsch', key: 'wunsch' }),
      ...contact(true, false),
    ],
  },
  {
    id: 'vertrag-unterschrift',
    name: 'Consent with signature',
    category: 'General',
    description: 'A consent form signed with a finger or mouse (for example photo or participation permission).',
    kind: 'form',
    mode: 'classic',
    settings: { title: 'Consent form', description: 'Please read the statement and sign below.', thank_you: 'Thank you! We\'ve received your signed statement.', submit_text: 'Sign and submit', theme: { preset: 'minimal' } },
    drafts: [
      first(),
      last(),
      email(),
      t('heading', 'I agree that photos and videos in which I appear may be used for public relations.', { key: 'text' }),
      t('date', 'Date', { name: 'datum', key: 'datum', required: true }),
      t('signature', 'Signature', { name: 'unterschrift', key: 'unterschrift', required: true }),
      consent(),
    ],
  },
];

export const TEMPLATES: Template[] = defs.map(({ drafts, ...rest }) => ({ ...rest, fields: build(drafts) }));

export const templateById = (id: string) => TEMPLATES.find((x) => x.id === id);
export const TEMPLATE_CATEGORIES = [...new Set(TEMPLATES.map((x) => x.category))];

/** A short list for the gallery (no fields). */
export const templateCard = (x: Template) => ({ id: x.id, name: x.name, category: x.category, description: x.description, kind: x.kind, mode: x.mode, needs_product: !!x.needs_product, fields: x.fields.filter((f) => !['heading', 'page_break', 'hidden'].includes(f.type)).length, features: featuresOf(x) });

function featuresOf(x: Template): string[] {
  const out: string[] = [];
  if (x.mode === 'typeform') out.push('One question at a time');
  if (x.fields.some((f) => f.jumps?.length)) out.push('Jumps');
  if (x.settings.endings?.length || x.fields.some((f) => f.points)) out.push('Points & results');
  if (x.fields.some((f) => f.type === 'calculator')) out.push('Calculator');
  if (x.fields.some((f) => f.type === 'payment')) out.push('Payment');
  if (x.fields.some((f) => f.type === 'file')) out.push('File upload');
  if (x.fields.some((f) => f.type === 'signature')) out.push('Signature');
  return out;
}
