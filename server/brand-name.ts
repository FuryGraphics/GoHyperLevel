/**
 * User-facing product name. Internal identifiers stay as they are: package `gohigh`, `PGHL_*` / `GOHIGH_*`
 * environment variables, Docker image and volume names, database tables, and API routes.
 * AGPL attribution and upstream copyright notices are not part of this name.
 */
export const PRODUCT_NAME = 'Hyperanking by Local Cascade';
/** Home-screen, manifest short_name, and other slots too narrow for {@link PRODUCT_NAME}. */
export const PRODUCT_SHORT_NAME = 'Hyperanking';

/** Defaults saved before a rename. A name an admin types that is anything else is kept. */
const LEGACY_PRODUCT_NAMES = ['GoHigh', 'HyperLevel'] as const;

export function isLegacyProductName(name: string): boolean {
  return (LEGACY_PRODUCT_NAMES as readonly string[]).includes(name);
}
