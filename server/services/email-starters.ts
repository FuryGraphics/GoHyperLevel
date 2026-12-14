import { DEFAULT_SETTINGS, newBlock, newSection, type EmailDesign, type EmailSettings, type Section } from './email-render.js';

/** Starter designs for the email builder (shared by the editor and GET /api/email-builder/starters). */

const design = (sections: Section[], settings: Partial<EmailSettings> = {}): EmailDesign => ({ version: 1, settings: { ...DEFAULT_SETTINGS, ...settings }, sections });
const footer = () => newSection(1, [[newBlock('footer')]]);
const logo = () => newSection(1, [[newBlock('heading', { text: '{{location.name}}', level: 3 }, { align: 'center', paddingY: 20 })]]);

export interface Starter {
  key: string;
  name: string;
  description: string;
  subject: string;
  build: () => EmailDesign;
}

export const STARTERS: Starter[] = [
  {
    key: 'newsletter',
    name: 'Newsletter',
    description: 'Cover image, intro, two articles side by side, social links',
    subject: 'News from {{location.name}}',
    build: () =>
      design(
        [
          logo(),
          newSection(1, [[newBlock('image', { alt: 'Cover image' }, { paddingX: 0, paddingY: 0 })]]),
          newSection(1, [
            [
              newBlock('heading', { text: 'What\'s new at {{location.name}}', level: 1 }),
              newBlock('text', { text: 'Hi {{contact.first_name|there}},\n\nhere\'s the most important news from the last few weeks – short and sweet.' }),
            ],
          ]),
          newSection(2, [
            [newBlock('image', { alt: 'Article 1' }), newBlock('heading', { text: 'Article one', level: 3 }), newBlock('text', { text: 'Two or three sentences on the topic. [Read more](https://example.com)' })],
            [newBlock('image', { alt: 'Article 2' }), newBlock('heading', { text: 'Article two', level: 3 }), newBlock('text', { text: 'Two or three sentences on the topic. [Read more](https://example.com)' })],
          ]),
          newSection(1, [[newBlock('divider'), newBlock('social')]]),
          footer(),
        ],
      ),
  },
  {
    key: 'offer',
    name: 'Offer',
    description: 'Big discount notice with a button and countdown text',
    subject: '{{contact.first_name|Hi}}, only until Sunday: 20% off',
    build: () => {
      const hero = newSection(1, [
        [
          newBlock('heading', { text: '20% off everything', level: 1 }, { align: 'center', color: '#ffffff', fontSize: 36, paddingY: 24 }),
          newBlock('text', { text: 'Only until Sunday – with the code **AUTUMN20** in your basket.' }, { align: 'center', color: '#e0e7ff' }),
          newBlock('button', { label: 'Save now', href: 'https://example.com/shop', background: '#f59e0b', textColor: '#111827' }, { align: 'center', paddingY: 20 }),
        ],
      ]);
      hero.style = { background: '#1e3a8a', paddingY: 24, paddingX: 0 };
      return design([
        logo(),
        hero,
        newSection(1, [[newBlock('text', { text: 'Hi {{contact.first_name|there}},\n\nas a thank-you for your loyalty you get 20% off our entire range this week. The offer is valid until Sunday, 11:59 pm.' })]]),
        newSection(3, [
          [newBlock('heading', { text: '✓ Free shipping', level: 3 }, { align: 'center', fontSize: 15 })],
          [newBlock('heading', { text: '✓ 30-day returns', level: 3 }, { align: 'center', fontSize: 15 })],
          [newBlock('heading', { text: '✓ Personal advice', level: 3 }, { align: 'center', fontSize: 15 })],
        ]),
        footer(),
      ]);
    },
  },
  {
    key: 'event',
    name: 'Event invitation',
    description: 'Invitation with when/where in two columns and a registration button',
    subject: 'Invitation: our summer party on 12 July',
    build: () =>
      design(
        [
          logo(),
          newSection(1, [
            [
              newBlock('image', { alt: 'Event image' }, { paddingX: 0, paddingY: 0 }),
              newBlock('heading', { text: 'You\'re invited!', level: 1 }, { align: 'center', paddingY: 20 }),
              newBlock('text', { text: 'Hi {{contact.first_name|there}},\n\nwe\'re celebrating – and you\'re warmly invited. Look forward to good conversation, music and food.' }, { align: 'center' }),
            ],
          ]),
          newSection(2, [
            [newBlock('heading', { text: 'When', level: 3 }, { align: 'center' }), newBlock('text', { text: 'Saturday, 12 July\n4:00 – 10:00 pm' }, { align: 'center' })],
            [newBlock('heading', { text: 'Where', level: 3 }, { align: 'center' }), newBlock('text', { text: '{{location.name}}\n{{location.address|Adresse folgt}}' }, { align: 'center' })],
          ]),
          newSection(1, [[newBlock('button', { label: 'Register now', href: 'https://example.com/anmeldung' }, { align: 'center', paddingY: 20 }), newBlock('text', { text: 'Please let us know by 1 July.' }, { align: 'center', color: '#6b7280', fontSize: 14 })]]),
          footer(),
        ],
        { background: '#fef3c7' },
      ),
  },
  {
    key: 'review',
    name: 'Review request',
    description: 'Short request for a Google review with a big button',
    subject: 'How was your experience at {{location.name}}?',
    build: () =>
      design([
        logo(),
        newSection(1, [
          [
            newBlock('heading', { text: 'How satisfied were you?', level: 1 }, { align: 'center', paddingY: 20 }),
            newBlock('text', { text: 'Hi {{contact.first_name|there}},\n\nthank you for your trust! Your honest review helps us and others – it only takes 30 seconds.' }, { align: 'center' }),
            newBlock('heading', { text: '★★★★★', level: 2 }, { align: 'center', color: '#f59e0b', fontSize: 32 }),
            newBlock('button', { label: 'Leave a review', href: 'https://' }, { align: 'center', paddingY: 16 }),
            newBlock('text', { text: 'Something didn\'t go smoothly? Just reply to this email – we\'ll take care of it.' }, { align: 'center', color: '#6b7280', fontSize: 14 }),
          ],
        ]),
        footer(),
      ]),
  },
  {
    key: 'welcome',
    name: 'Welcome',
    description: 'Welcome for new contacts with three next steps',
    subject: 'Welcome to {{location.name}}, {{contact.first_name|great to have you here}}!',
    build: () =>
      design([
        logo(),
        newSection(1, [
          [
            newBlock('heading', { text: 'Welcome aboard, {{contact.first_name|friend}}!', level: 1 }),
            newBlock('text', { text: 'Great to have you here. Here\'s what happens next:\n\n1. Complete your profile\n2. Book an introductory call\n3. Read our newsletter – with practical tips' }),
            newBlock('button', { label: 'Book an appointment', href: 'https://example.com/termin' }, { align: 'left' }),
            newBlock('text', { text: 'Questions? Just reply to this email.\n\nBest regards\n{{location.name}}' }),
          ],
        ]),
        footer(),
      ]),
  },
  {
    key: 'letter',
    name: 'Simple letter',
    description: 'Plain text, like a personal email',
    subject: 'Quick question, {{contact.first_name|}}',
    build: () =>
      design(
        [
          newSection(1, [[newBlock('text', { text: 'Hi {{contact.first_name|there}},\n\nI just wanted to get in touch personally …\n\nBest regards\n{{location.name}}' }, { paddingY: 24 })]]),
          newSection(1, [[newBlock('footer', { text: '' }, { align: 'left' })]]),
        ],
        { background: '#ffffff' },
      ),
  },
];
