import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApp } from './helpers.js';
import { ERRORS_EN, errorText } from '../server/i18n/errors-en.js';
import { PERMISSIONS } from '../server/core/permissions.js';

/** Error answers ({ error: … }) are English unless the caller sends x-pghl-lang: de (the test client does, so it can still assert the German source). */

let t: Awaited<ReturnType<typeof startTestApp>>;
beforeAll(async () => {
  t = await startTestApp();
  await t.setup();
});
afterAll(async () => {
  await t.close();
});

describe('error messages', () => {
  it('stay German by default and turn English with x-pghl-lang: en, field names included', async () => {
    const de = await t.api.get('/api/contacts/nope');
    expect(de.status).toBe(404);
    expect(de.data.error).toBe('Kontakt nicht gefunden');
    const en = await t.api.get('/api/contacts/nope', { 'x-pghl-lang': 'en' });
    expect(en.data.error).toBe('Contact not found');
    const missing = await t.api.post('/api/tags', {}, { 'x-pghl-lang': 'en' });
    expect(missing.status).toBe(400);
    expect(missing.data.error).not.toMatch(/fehlt|[äöüß]/);
  });

  it('a request without sign-in is English by default and German only when asked', async () => {
    const r = await fetch(t.base + '/api/me', { headers: { 'x-pghl': '1' } });
    expect(r.status).toBe(401);
    expect((await r.json()).error).toBe('Not signed in');
    const de = await fetch(t.base + '/api/me', { headers: { 'x-pghl': '1', 'x-pghl-lang': 'de' } });
    expect((await de.json()).error).toBe('Nicht angemeldet');
    const missing = await fetch(t.base + '/api/no-such-route', { headers: { 'x-pghl': '1' } });
    expect((await missing.json()).error).toBe('Not found');
  });

  it('translates exact texts, templates and field names, and never mixes the two languages', () => {
    expect(errorText('Betreff fehlt')).toBe('Subject is missing');
    expect(errorText('„Telefon“ muss eine Zahl sein')).toBe('“Phone” must be a number');
    expect(errorText('Nicht angemeldet')).toBe('Not signed in');
    expect(errorText('Zu viele Anfragen')).toBe('Too many requests');
    expect(errorText('Tage: 1 bis 90')).toBe('Days: 1 to 90');
    // a value that stays German keeps the whole message German
    expect(errorText('Die Hausnummer der Firma fehlt')).toBe('Die Hausnummer der Firma fehlt');
    expect(errorText('Etwas völlig Unbekanntes')).toBe('Etwas völlig Unbekanntes');
    // a very long text is not matched against the patterns (their gaps backtrack)
    const long = `Kein Zugriff auf „${'a'.repeat(3000)}“`;
    expect(errorText(long)).toBe(long);
  });

  it('names every area of the access rights in English (a new area needs its line)', () => {
    const same = ['Dashboard', 'Opportunities', 'Social Planner'];
    for (const label of Object.values(PERMISSIONS)) {
      expect(label in ERRORS_EN || same.includes(label), `${label}: add it to server/i18n/errors-en.ts`).toBe(true);
      expect(errorText(`Kein Zugriff auf „${label}“`), label).toMatch(/^No access to “.+”$/);
    }
    expect(errorText('Kein Zugriff auf „Aufgaben & Projekte“')).toBe('No access to “Tasks & projects”');
  });

  it('the catalogue keeps placeholders and has no long dashes', () => {
    for (const [de, en] of Object.entries(ERRORS_EN)) {
      expect(en.match(/\{v\d\}/g)?.sort(), de).toEqual(de.match(/\{v\d\}/g)?.sort());
      expect(en, de).not.toMatch(/—/);
    }
  });
});
