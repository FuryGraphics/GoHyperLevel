import { api, d, money } from '../api';
import { Icon } from '../icons';
import { useSession } from '../session';
import { Badge, Link, Spinner, act, confirmAsk, useLoad } from '../ui';

/**
 * SaaS mode, sub-account side: the plan state the shell needs (hidden areas, billing banner)
 * and the "Abo & Rechnung" settings tab with usage, limits and the Stripe customer portal.
 */

export interface SaasAccount {
  plan: null | { id: string; name: string; description: string; currency: string; price_cents: number; interval: 'month' | 'year'; features: string[]; limits: Record<string, number | null>; overage: Record<string, string> };
  status?: 'trialing' | 'active' | 'past_due' | 'paused' | 'canceled';
  status_label?: string;
  billing?: 'stripe' | 'manual';
  current_period_end?: string | null;
  trial_end?: string | null;
  cancel_at_period_end?: boolean;
  grace_until?: string | null;
  read_only?: boolean;
  usage?: Record<string, number>;
  counts?: Record<string, number>;
  disabled_areas?: { key: string; label: string }[];
  blocked: string[];
  banner: null | { tone: 'info' | 'warn' | 'error'; text: string; action?: 'portal' | 'undo_cancel' };
  portal?: boolean;
  support_email?: string;
}

/** The current sub-account's plan state (null when it can't be read). */
export async function loadSaasAccount(): Promise<SaasAccount | null> {
  try {
    return await api.get<SaasAccount>('/api/saas/account');
  } catch {
    return null;
  }
}

export const SAAS_STATUS: Record<string, [string, 'green' | 'blue' | 'yellow' | 'red' | 'gray']> = {
  active: ['active', 'green'],
  trialing: ['Trial', 'blue'],
  past_due: ['Payment due', 'yellow'],
  paused: ['paused', 'red'],
  canceled: ['ended', 'gray'],
};

async function openPortal() {
  const r = await act(() => api.post<{ url: string }>('/api/saas/account/portal'));
  if (r?.url) window.location.href = r.url;
}

/** Billing banner above every page of a sub-account (past due, paused, ending, trial ending). */
export function SaasBanner({ account, onChange }: { account?: SaasAccount | null; onChange?: () => void }) {
  const b = account?.banner;
  if (!b) return null;
  return (
    <div className={`saas-banner ${b.tone}`} role={b.tone === 'info' ? 'status' : 'alert'}>
      <Icon name={b.tone === 'info' ? 'pending' : b.tone === 'warn' ? 'card' : 'lock'} size={18} />
      <span className="grow">{b.text}</span>
      {b.action === 'portal' && (
        <button className="btn small" onClick={openPortal}>
          Update payment
        </button>
      )}
      {b.action === 'undo_cancel' && (
        <button className="btn small secondary" onClick={() => act(() => api.post('/api/saas/account/cancel', { undo: true }), 'Subscription continues').then((r) => r && onChange?.())}>
          Undo cancellation
        </button>
      )}
      {b.action !== 'portal' && b.tone !== 'info' && <Link to="settings/subscription">Subscription & billing</Link>}
    </div>
  );
}

/** Shown instead of a page the plan doesn't include. */
export function PlanLocked() {
  return (
    <div className="card plan-locked">
      <Icon name="lock" size={28} />
      <h2>Not in your plan</h2>
      <p className="muted">This area isn’t included in your current plan. A larger plan unlocks it.</p>
      <Link to="settings/subscription" className="btn">
        View plan
      </Link>
    </div>
  );
}

const METERS: [key: string, label: string, monthly: boolean][] = [
  ['contacts', 'Contacts', false],
  ['users', 'Users', false],
  ['funnels', 'Funnels & websites', false],
  ['courses', 'Courses', false],
  ['emails', 'Emails this month', true],
  ['sms', 'SMS this month', true],
  ['ai', 'AI calls this month', true],
];

function Meter({ label, used, limit, billed }: { label: string; used: number; limit: number | null | undefined; billed: boolean }) {
  const unlimited = limit === null || limit === undefined;
  const pct = unlimited ? 0 : limit === 0 ? 100 : Math.min(100, Math.round((used / limit) * 100));
  const over = !unlimited && used >= (limit ?? 0);
  return (
    <div className="saas-meter">
      <div className="saas-meter-head">
        <span>{label}</span>
        <strong>
          {used.toLocaleString('en-US')}
          <span className="muted"> / {unlimited ? 'unlimited' : limit!.toLocaleString('en-US')}</span>
        </strong>
      </div>
      {!unlimited && (
        <div className={`bar${over ? ' full' : pct >= 80 ? ' high' : ''}`} title={`${pct}%`}>
          <div style={{ width: `${pct}%` }} />
        </div>
      )}
      {over && <small className="muted">{billed ? 'Anything over the limit is billed by usage.' : 'Limit reached — switch plans for more.'}</small>}
    </div>
  );
}

/** Einstellungen → Abo & Rechnung. */
export function SubscriptionSettings() {
  const session = useSession();
  const acc = useLoad(() => api.get<SaasAccount>('/api/saas/account'), []);
  const a = acc.data;
  if (!a) return <Spinner />;
  if (!a.plan) return <p className="muted">No plan is set for this sub-account.</p>;
  const refresh = async () => {
    acc.reload();
    await session.reload();
  };
  const [label, tone] = SAAS_STATUS[a.status ?? 'active'];
  const every = a.plan.interval === 'year' ? 'year' : 'month';
  const cancel = async () => {
    if (!confirmAsk(`Cancel the “${a.plan!.name}” subscription at the end of the period${a.current_period_end ? ` (${d(a.current_period_end)})` : ''}? Everything keeps working until then.`)) return;
    if (await act(() => api.post('/api/saas/account/cancel'), 'Canceled')) await refresh();
  };
  return (
    <div className="saas-billing">
      <div className="card">
        <div className="saas-plan-head">
          <div>
            <div className="muted small">Your plan</div>
            <h2>
              {a.plan.name} <Badge tone={tone}>{label}</Badge> {a.cancel_at_period_end && <Badge tone="yellow">canceled</Badge>}
            </h2>
            {a.plan.description && <p className="muted">{a.plan.description}</p>}
          </div>
          <div className="saas-price">
            {a.plan.price_cents ? (
              <>
                {money(a.plan.price_cents, a.plan.currency)}
                <span className="muted"> / {every}</span>
              </>
            ) : (
              'Free'
            )}
          </div>
        </div>
        <ul className="saas-facts">
          {a.status === 'trialing' && a.trial_end && <li>Trial until {d(a.trial_end)}</li>}
          {a.current_period_end && <li>{a.cancel_at_period_end ? `Ends on ${d(a.current_period_end)}` : `Next renewal: ${d(a.current_period_end)}`}</li>}
          {a.status === 'past_due' && a.grace_until && <li>Please pay by {d(a.grace_until)} — after that the account is paused.</li>}
          {a.read_only && <li>The account is read-only until the payment arrives.</li>}
          <li>{a.billing === 'stripe' ? 'Billed through Stripe (card, SEPA, …)' : 'Billed directly by your agency'}</li>
        </ul>
        <div className="actions">
          {a.portal ? (
            <>
              <button className="btn" onClick={openPortal}>
                <Icon name="card" /> Manage payment & invoices
              </button>
              {a.cancel_at_period_end ? (
                <button className="btn secondary" onClick={() => act(() => api.post('/api/saas/account/cancel', { undo: true }), 'Subscription continues').then((r) => r && refresh())}>
                  Undo cancellation
                </button>
              ) : (
                a.status !== 'canceled' && (
                  <button className="btn ghost" onClick={cancel}>
                    Cancel subscription
                  </button>
                )
              )}
            </>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              Questions about your plan or invoice? {a.support_email ? <a href={`mailto:${a.support_email}`}>{a.support_email}</a> : 'Please contact your agency.'}
            </p>
          )}
        </div>
        {a.portal && <p className="muted small">In the Stripe customer portal you can change the payment method and billing address, and download every invoice.</p>}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Usage & limits</h3>
        <div className="saas-meters">
          {METERS.filter(([k]) => (k === 'funnels' || k === 'courses' ? a.plan!.features.includes(k) : true)).map(([k, l, monthly]) => (
            <Meter key={k} label={l} used={(monthly ? a.usage?.[k] : a.counts?.[k]) ?? 0} limit={a.plan!.limits[k]} billed={a.plan!.overage[k] === 'bill'} />
          ))}
        </div>
      </div>

      {!!a.disabled_areas?.length && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Not in your plan</h3>
          <div className="saas-locked-list">
            {a.disabled_areas.map((x) => (
              <span key={x.key}>
                <Icon name="lock" size={14} /> {x.label}
              </span>
            ))}
          </div>
          <p className="muted small" style={{ marginBottom: 0 }}>
            For these areas, {a.support_email ? <a href={`mailto:${a.support_email}?subject=${encodeURIComponent('Plan upgrade')}`}>ask for a larger plan</a> : 'ask your agency for a larger plan'}.
          </p>
        </div>
      )}
    </div>
  );
}
