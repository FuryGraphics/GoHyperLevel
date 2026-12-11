import { api } from '../api';
import { isLocale, setLocale, type Locale, type Namespace } from './index';

/**
 * Which language the app starts in, and where a choice is kept (docs/translating.md):
 * - signed in: the language saved at the user (Mein Konto, the sidebar's language menu) – else the browser's;
 * - signed out (login, setup, consent screen): this device's last choice – else what the browser asks for (Accept-Language,
 *   answered by GET /api/language).
 * A language picked on the login screen is saved to the profile with the sign-in that follows.
 */

const save = (lang: Locale | null) => api.put('/api/me/language', { lang }).catch(() => undefined);

/** This fork is English-only. Saved profiles, this device, and the browser are not allowed to bring German back. */
const FORCED: Locale = 'en';

export async function startSignedIn(user: { lang?: unknown }, also: Namespace[] = []): Promise<void> {
  const saved = isLocale(user.lang) ? user.lang : null;
  if (saved !== FORCED) void save(FORCED);
  await setLocale(FORCED, { remember: true, also });
}

export async function startSignedOut(also: Namespace[] = []): Promise<void> {
  await setLocale(FORCED, { remember: true, also });
}

/** The language switch: English is the only language. A saved choice is updated to match. */
export async function chooseLocale(_lang: Locale, signedIn: boolean): Promise<void> {
  await setLocale(FORCED);
  if (signedIn) await save(FORCED);
}
