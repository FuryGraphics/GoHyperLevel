import { useEffect, useRef, useState } from 'react';
import { api, dt } from '../api';
import { Icon } from '../icons';
import { Badge, Check, CodeBox, Field, Input, Modal, Select, Spinner, Textarea, act, confirmAsk, toast, toastError, useLoad } from '../ui';
import { MoreFields } from '../areas/fields';

/**
 * Native mailboxes (Gmail and Outlook / Microsoft 365 over their official APIs):
 * - Einstellungen → E-Mail & SMS: "Postfach verbinden", the list with status, folder/label picker, sync window,
 *   routing rules of personal mailboxes, push status; the provider "Verbundenes Postfach" for workflow e-mails;
 * - Agentur → Integrationen: push setup (Pub/Sub topic, service account, Graph notification URLs);
 * - Konversationen: mailbox filter + folders, badges, archive, labels, replying through the mailbox, attachments,
 *   drafts that live in Gmail/Outlook.
 */

const PROVIDER: Record<string, string> = { google: 'Gmail', microsoft: 'Outlook' };
const FOLDER: Record<string, string> = { inbox: 'Inbox', archive: 'Archive', sent: 'Sent', drafts: 'Drafts', all: 'All', trash: 'Trash', deleted: 'Deleted', other: 'Folder' };
const ACCESS: [string, string][] = [
  ['full', 'Full access: read, send, and manage (archive, labels, read/star)'],
  ['readonly', 'Read only (sync the mailbox, don’t change or send anything)'],
  ['send', 'Send only (no sync — for workflow emails)'],
];

/** The focus goes back to what opened a dialog (the ✕ and Esc of Modal close it). */
function useRestoreFocus() {
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    return () => prev?.focus?.();
  }, []);
}

/** After the provider sends the browser back (?oauth=ok|error&msg=…): one message, then a clean address. */
function useMailReturn(onOk: () => void) {
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const state = q.get('oauth');
    if (!state || (state === 'ok' && !q.get('mailbox'))) return;
    if (state === 'ok') {
      toast('Mailbox connected — sync is running');
      onOk();
    } else toastError(q.get('msg') || 'Couldn’t connect');
    history.replaceState(null, '', location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const fileToBase64 = (f: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] ?? '');
    r.onerror = () => reject(new Error("The file could not be read"));
    r.readAsDataURL(f);
  });

const size = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

function StatusBadge({ mb }: { mb: any }) {
  if (!mb.enabled) return <Badge>off</Badge>;
  if (mb.status === 'reconnect') return <Badge tone="red">reconnect</Badge>;
  if (mb.status === 'error') return <Badge tone="red">error</Badge>;
  if (mb.status === 'importing' || mb.status === 'new') return <Badge tone="yellow">importing</Badge>;
  return <Badge tone="green">connected</Badge>;
}

// --- Einstellungen → E-Mail & SMS -----------------------------------------------------------------------------------

export function MailboxSettings() {
  const s = useLoad(() => api.get<any>('/api/mailboxes'), []);
  const scheduled = useLoad(() => api.get<any[]>('/api/mail/scheduled'), []);
  useMailReturn(() => void s.reload());
  const [f, setF] = useState({ provider: 'google', scope: 'location', access: 'full', shared: '', name: '' });
  const [editing, setEditing] = useState<any>(null);
  const [busy, setBusy] = useState('');
  // While a first import runs the list refreshes itself.
  const importing = (s.data?.mailboxes ?? []).some((m: any) => m.status === 'importing' || m.status === 'new');
  useEffect(() => {
    if (!importing) return;
    const t = setInterval(() => void s.reload(), 4000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [importing]);
  if (!s.data) return s.error ? <p style={{ color: 'var(--red)' }}>{s.error}</p> : <Spinner />;
  const list: any[] = s.data.mailboxes;
  const usable = s.data.providers[f.provider];
  const connect = async (mailboxId?: string) => {
    const mb = mailboxId ? list.find((m) => m.id === mailboxId) : null;
    const body = mb ? { provider: mb.provider, scope: mb.scope, access: mb.access, mailbox_id: mb.id } : { provider: f.provider, scope: f.scope, access: f.access, name: f.name, ...(f.provider === 'microsoft' && f.shared ? { shared_address: f.shared } : {}) };
    const r = await act(() => api.post<{ url: string }>('/api/mailboxes/connect', body));
    if (r?.url) location.href = r.url;
  };
  const sync = async (m: any, full = false) => {
    setBusy(m.id);
    const r = await act(() => api.post(`/api/mailboxes/${m.id}/sync`, { full }));
    setBusy('');
    if (r) {
      const x = r.result;
      toast(x.busy ? 'A sync is already running' : `Synced: ${x.created} new, ${x.updated} updated${x.deleted ? `, ${x.deleted} deleted` : ''}${x.more ? ' — more will follow in the background' : ''}`);
    }
    void s.reload();
  };
  const disconnect = async (m: any) => {
    if (!confirmAsk(`Disconnect “${m.name}”? Access will be revoked. Mail already synced stays in conversations.`)) return;
    if (await act(() => api.del(`/api/mailboxes/${m.id}`), "Disconnected")) void s.reload();
  };
  return (
    <div className="card mbx-card" data-tour="mailbox-card" style={{ marginTop: 16 }}>
      <h2>
        <Icon name="email" size={18} /> Connect a mailbox (Gmail / Outlook)
      </h2>
      <p className="muted small">Through the official Google and Microsoft APIs — no IMAP/SMTP passwords. Replies, archive, and labels apply in both directions.</p>
      {!s.data.providers.google && !s.data.providers.microsoft && (
        <p className="small" style={{ color: 'var(--red)' }}>
          The agency hasn’t added a Google or Microsoft app yet (<em>Agency → Integrations → Google & Microsoft</em>). Guide: <code>docs/mailbox-sync.md</code>.
        </p>
      )}
      <div className="grid2" data-tour="mailbox-connect">
        <Field label="Provider">
          <div data-tour="mailbox-provider">
            <Select value={f.provider} onChange={(v) => setF({ ...f, provider: v, shared: '' })} options={[['google', 'Gmail / Google Workspace'], ['microsoft', 'Outlook / Microsoft 365']]} />
          </div>
        </Field>
        <Field label="For whom?" hint="Sub-account: for the whole team. Personal: only you — rules decide what lands in the CRM.">
          <Select value={f.scope} onChange={(v) => setF({ ...f, scope: v })} options={[['location', s.data.can_manage_location ? 'This sub-account' : 'This sub-account (settings permission missing)'], ['user', 'Only me (personal)']]} />
        </Field>
      </div>
      <MoreFields id="mailbox-connect" values={[f.name, f.shared]}>
        <div className="grid2">
          <Field label="Access">
            <Select value={f.access} onChange={(v) => setF({ ...f, access: v })} options={ACCESS} />
          </Field>
          <Field label="Name (optional)">
            <Input value={f.name} onChange={(v) => setF({ ...f, name: v })} placeholder="e.g. Info mailbox" />
          </Field>
          {f.provider === 'microsoft' && (
            <Field label="Shared mailbox (optional)" hint="Address of a shared mailbox; you sign in with your account that has access to it.">
              <Input value={f.shared} onChange={(v) => setF({ ...f, shared: v })} placeholder="team@company.com" />
            </Field>
          )}
        </div>
      </MoreFields>
      <button className="btn" disabled={!usable} onClick={() => connect()}>
        Connect with {PROVIDER[f.provider]}
      </button>
      {f.provider === 'google' && f.access !== 'send' && (
        <p className="muted small" style={{ marginTop: 8 }}>
          Note: Gmail read and modify scopes are “restricted” at Google. An agency app in Testing mode (add test users) or an internal Workspace app doesn’t need review — in testing mode you have to reconnect every 7 days. Details: <code>docs/mailbox-sync.md</code>.
        </p>
      )}

      <hr />
      {list.length > 0 && <h3>Connected mailboxes</h3>}
      <div className="mbx-list" data-tour="mailbox-list">
        {list.map((m) => (
          <div key={m.id} className="card oauth-conn mbx-item">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <strong>{m.name}</strong> <span className="muted">{m.address}</span> <Badge tone="blue">{PROVIDER[m.provider]}</Badge> <Badge>{m.scope === 'user' ? 'personal' : "Sub-account"}</Badge> <StatusBadge mb={m} />
                <div className="muted small">
                  {m.access === 'send' ? 'Send only — no sync' : m.last_sync_at ? `Last sync ${dt(m.last_sync_at)} · ${m.messages} messages` : "Not synced yet"}
                  {m.access === 'readonly' ? ' · read only' : ''}
                  {m.access !== 'send' ? (m.push.active ? ' · push on' : ' · checked every 3 minutes') : ''}
                </div>
                {m.last_error && <div className="small" style={{ color: 'var(--red)' }}>{m.last_error}</div>}
                {m.push.error && !m.push.active && m.access !== 'send' && <div className="muted small">Push: {m.push.error}</div>}
              </div>
              {m.can_manage && (
                <div className="actions">
                  {m.needs_reconnect && (
                    <button className="btn small" onClick={() => connect(m.id)}>
                      Reconnect</button>
                  )}
                  <button className="btn small secondary" disabled={busy === m.id || m.needs_reconnect} onClick={() => sync(m)}>
                    <Icon name="refresh" size={14} /> Sync now</button>
                  <button className="btn small secondary" data-tour="mailbox-edit" onClick={() => setEditing(m)}>
                    Settings</button>
                  <button className="btn small danger" onClick={() => disconnect(m)}>
                    Disconnect</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {!!scheduled.data?.length && (
        <>
          <hr />
          <h3>Scheduled emails</h3>
          {scheduled.data.map((x: any) => (
            <div key={x.id} className="row" style={{ justifyContent: 'space-between' }}>
              <span>
                {dt(x.send_at)} · {(x.to ?? []).map((a: any) => a.email ?? a).join(', ')} · <strong>{x.subject || '(no subject)'}</strong> {x.status === 'failed' && <Badge tone="red">failed: {x.error}</Badge>}
              </span>
              <button className="btn small secondary" onClick={async () => (await act(() => api.del(`/api/mail/scheduled/${x.id}`), "Cancelled")) && scheduled.reload()}>
                Cancel</button>
            </div>
          ))}
        </>
      )}
      {editing && <MailboxEditor mb={editing} locations={s.data.locations} push={s.data.push} onClose={() => setEditing(null)} onChanged={() => void s.reload()} />}
    </div>
  );
}

function MailboxEditor({ mb, locations, push, onClose, onChanged }: { mb: any; locations: { id: string; name: string }[]; push: any; onClose: () => void; onChanged: () => void }) {
  useRestoreFocus();
  const folders = useLoad(() => (mb.can_read ? api.get<any>(`/api/mailboxes/${mb.id}/folders`) : Promise.resolve({ folders: [], labels: [], selected: [] })), [mb.id]);
  const [f, setF] = useState({ name: mb.name, enabled: mb.enabled, signature: mb.signature, window_days: String(mb.window_days), contact_policy: mb.contact_policy, skip_promotions: mb.skip_promotions, trigger_workflows: mb.trigger_workflows, track_engagement: !!mb.track_engagement, default_location_id: mb.default_location_id ?? '' });
  const [rules, setRules] = useState<any[]>(mb.rules ?? []);
  const [picked, setPicked] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const all: any[] = folders.data?.folders ?? [];
  const defaults = mb.provider === 'google' ? ['INBOX', 'SENT', 'DRAFT'] : all.filter((x) => x.system && ['inbox', 'sent', 'drafts', 'archive'].includes(x.kind)).map((x) => x.id);
  const current = picked ?? (mb.folders.length ? mb.folders : defaults);
  const toggle = (id: string, on: boolean) => setPicked(on ? [...new Set([...current, id])] : current.filter((x: string) => x !== id));
  const save = async () => {
    setSaving(true);
    const body: any = { name: f.name, enabled: f.enabled, signature: f.signature, window_days: Number(f.window_days), contact_policy: f.contact_policy, skip_promotions: f.skip_promotions, trigger_workflows: f.trigger_workflows, track_engagement: f.track_engagement };
    if (picked) body.folders = picked.sort().join() === [...defaults].sort().join() && !mb.folders.length ? [] : picked;
    if (mb.scope === 'user') {
      body.rules = rules.filter((r) => r.value && r.location_id);
      body.default_location_id = f.default_location_id;
    }
    const r = await act(() => api.patch(`/api/mailboxes/${mb.id}`, body), "Saved");
    setSaving(false);
    if (r) {
      onChanged();
      onClose();
    }
  };
  const pushNow = async (enable: boolean) => {
    if (await act(() => api.post(`/api/mailboxes/${mb.id}/push`, { enable }), enable ? 'Push set up' : 'Push turned off')) onChanged();
  };
  const resync = async () => {
    if (!confirmAsk('Read every email in the selected window again? Mail we already know is recognized, nothing is created twice.')) return;
    const r = await act(() => api.post(`/api/mailboxes/${mb.id}/sync`, { full: true }));
    if (r) toast('Read again');
    onChanged();
  };
  return (
    <Modal
      title={`Mailbox: ${mb.name}`}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn" disabled={saving} onClick={save}>
            Save</button>
          {mb.can_read && (
            <button className="btn secondary" onClick={resync}>
              Read everything again
            </button>
          )}
        </>
      }
    >
      <div className="grid2">
        <Field label="Name">
          <Input value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        </Field>
        <Field label="Sync window" hint="How far back the first sync reads (and again after you change this).">
          <div data-tour="mailbox-window">
            <Select value={f.window_days} onChange={(v) => setF({ ...f, window_days: v })} options={[['30', '30 Tage'], ['90', '90 Tage'], ['180', '180 days'], ['365', '1 Jahr']]} />
          </div>
        </Field>
      </div>
      <Check checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Mailbox on (sync and send)" />
      <Field label="Signature" hint="Added under emails you send from Hyperanking by Local Cascade through this mailbox.">
        <Textarea value={f.signature} onChange={(v) => setF({ ...f, signature: v })} rows={3} />
      </Field>
      <MoreFields id="mailbox-editor" values={[f.track_engagement, f.contact_policy !== 'all' && f.contact_policy, f.skip_promotions, f.trigger_workflows, picked, mb.folders]}>
      <div data-tour="mailbox-tracking">
        <Check checked={f.track_engagement} onChange={(v) => setF({ ...f, track_engagement: v })} label="Track opens and clicks" />
        <p className="muted small">Default: off. When it’s on, mail from Hyperanking by Local Cascade gets a tracking pixel and rewritten links — that can require the recipient’s consent (privacy policy).</p>
      </div>

      {mb.can_read && (
        <>
          <h3>{mb.provider === 'google' ? 'Labels' : "Folders"} that are synced</h3>
          <div data-tour="mailbox-folders">
            {folders.loading && !folders.data ? (
              <Spinner />
            ) : folders.error ? (
              <p className="small" style={{ color: 'var(--red)' }}>{folders.error}</p>
            ) : (
              <div className="check-list">
                {all.map((x) => (
                  <Check key={x.id} checked={current.includes(x.id)} onChange={(on) => toggle(x.id, on)} label={x.name} />
                ))}
              </div>
            )}
          </div>
          <p className="muted small">Spam and trash are never imported. With nothing selected: Inbox, Sent, and Drafts{mb.provider === 'microsoft' ? ' (and Archive)' : ''}.</p>
          <div className="grid2">
            <Field label="Senders">
              <Select value={f.contact_policy} onChange={(v) => setF({ ...f, contact_policy: v })} options={[['all', 'All senders (new contacts are created)'], ['known', 'Only contacts that already exist']]} />
            </Field>
            <div>
              {mb.provider === 'google' && <Check checked={!!f.skip_promotions} onChange={(v) => setF({ ...f, skip_promotions: v })} label="Skip promotions and social notifications (Gmail categories)" />}
              <Check checked={!!f.trigger_workflows} onChange={(v) => setF({ ...f, trigger_workflows: v })} label="New incoming mail starts automations (“Message received”)" />
            </div>
          </div>
        </>
      )}
      </MoreFields>

      {mb.scope === 'user' && (
        <>
          <h3>Which mail goes to which sub-account</h3>
          <p className="muted small">Personal mailboxes import only what a rule matches (the first match wins) — or everything else into the default sub-account. That keeps private mail out of the CRM.</p>
          {rules.map((r, i) => (
            <div key={i} className="mbx-rule">
              <Select value={r.field} onChange={(v) => setRules(rules.map((x, j) => (j === i ? { ...x, field: v } : x)))} options={[['address', 'Address is'], ['domain', 'Domain is'], ['subject', 'Subject contains'], ['any', 'Text contains']]} />
              <Input value={r.value} onChange={(v) => setRules(rules.map((x, j) => (j === i ? { ...x, value: v } : x)))} placeholder="e.g. customer.com" />
              <Select value={r.location_id} onChange={(v) => setRules(rules.map((x, j) => (j === i ? { ...x, location_id: v } : x)))} options={locations.map((l) => [l.id, l.name] as [string, string])} />
              <button className="icon-btn" aria-label="Remove rule" onClick={() => setRules(rules.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          ))}
          <button className="btn small secondary" onClick={() => setRules([...rules, { field: 'domain', value: '', location_id: locations[0]?.id ?? '' }])}>
            + Rule</button>
          <Field label="Everything else">
            <Select value={f.default_location_id} onChange={(v) => setF({ ...f, default_location_id: v })} options={locations.map((l) => [l.id, `file in “${l.name}”`] as [string, string])} placeholder="Don’t import" />
          </Field>
        </>
      )}

      {mb.can_read && (
        <>
          <h3>Push</h3>
          <p className="muted small">
            {mb.push.active ? `Push is on (${mb.push.kind === 'gmail_watch' ? 'Gmail → Pub/Sub' : 'Microsoft notifications'}) — new mail shows up in seconds.` : `No push: Hyperanking by Local Cascade checks every 3 minutes. ${mb.push.error ?? ''}`}
            {mb.provider === 'google' && !push?.gmail && ' For Gmail push, the agency enters a Pub/Sub topic (Agency → Integrations).'}
            {mb.provider === 'microsoft' && !push?.graph && ' Microsoft push needs a public https address.'}
          </p>
          <div className="actions">
            <button className="btn small secondary" onClick={() => pushNow(true)}>
              Set up push again
            </button>
            {mb.push.active && (
              <button className="btn small secondary" onClick={() => pushNow(false)}>
                Turn push off
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

/** Provider "Verbundenes Postfach" in E-Mail & SMS: which mailbox sends the sub-account's e-mails (workflows, campaigns, the composer). */
export function MailboxTransportPanel({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const l = useLoad(() => api.get<any[]>('/api/mail/mailboxes'), []);
  const boxes = (l.data ?? []).filter((m) => m.scope === 'location' && m.can_send && m.enabled);
  return (
    <div data-tour="mailbox-transport">
      <p className="muted small">All email from this sub-account (automations, campaigns, messages in the inbox) goes through the selected mailbox — it shows up in that mailbox’s Sent.</p>
      <Field label="Mailbox">
        <Select value={value} onChange={onChange} options={boxes.map((m) => [m.id, `${m.name} (${m.address})`] as [string, string])} placeholder="Choose a mailbox…" />
      </Field>
      {l.data && !boxes.length && <p className="small" style={{ color: 'var(--red)' }}>No sub-account mailbox with send access is connected — use Connect a mailbox below.</p>}
    </div>
  );
}

// --- Agentur → Integrationen ---------------------------------------------------------------------------------------------

export function MailboxAgencyCard() {
  const s = useLoad(() => api.get<any>('/api/agency/mailbox-push'), []);
  const [f, setF] = useState({ gmail_topic: '', service_account: '', audience: '' });
  useEffect(() => {
    if (s.data) setF({ gmail_topic: s.data.gmail.topic, service_account: s.data.gmail.service_account, audience: s.data.gmail.audience });
  }, [s.data]);
  if (!s.data) return s.error ? <p style={{ color: 'var(--red)' }}>{s.error}</p> : <Spinner />;
  const d = s.data;
  const save = async (extra: any = {}) => {
    const r = await act(() => api.put('/api/agency/mailbox-push', { ...f, ...extra }), "Saved");
    if (r) s.setData(r);
  };
  return (
    <div className="card" data-tour="mailbox-agency">
      <h2>
        <Icon name="email" size={18} /> Mailbox sync: push (Gmail & Outlook)
      </h2>
      <p className="muted small">
        Mailbox sync works without these settings: Hyperanking by Local Cascade then checks for new mail every 3 minutes. With push, it shows up in seconds. Each team connects mailboxes under <em>Settings → Email & SMS</em> with the Google/Microsoft app above (extra permissions: Gmail <code>gmail.modify</code>, <code>gmail.send</code>, or Graph <code>Mail.ReadWrite</code>, <code>Mail.Send</code>; the same redirect URIs). Guide: <code>docs/mailbox-sync.md</code>.
      </p>
      <div className="grid2">
        <div>
          <h3>
            Gmail → Pub/Sub {d.gmail.ready ? <Badge tone="green">Topic set</Badge> : <Badge>off</Badge>} {d.active.gmail ? <Badge tone="blue">{d.active.gmail} active</Badge> : null}
          </h3>
          <Field label="Pub/Sub topic" hint="projects/<project>/topics/<name> — the Google account gmail-api-push@system.gserviceaccount.com needs the Pub/Sub Publisher role there.">
            <Input value={f.gmail_topic} onChange={(v) => setF({ ...f, gmail_topic: v })} placeholder="projects/my-project/topics/gmail-push" />
          </Field>
          <Field label="Push subscription service account" hint="Pub/Sub signs every call with an OpenID token from this service account; only then is it accepted by token.">
            <Input value={f.service_account} onChange={(v) => setF({ ...f, service_account: v })} placeholder="push@my-project.iam.gserviceaccount.com" />
          </Field>
          <Field label="Audience (optional)" hint={`Empty = ${d.gmail.endpoint_url}`}>
            <Input value={f.audience} onChange={(v) => setF({ ...f, audience: v })} />
          </Field>
          <Field label="Subscription push endpoint (with a secret)">
            <CodeBox text={d.gmail.push_url} />
          </Field>
          <p className="muted small">{d.gmail.jwt_ready ? 'Token check is on (audience + service account).' : 'Without a service account, only the secret in the URL is checked.'}</p>
        </div>
        <div>
          <h3>
            Microsoft Graph {d.graph.ready ? <Badge tone="green">ready</Badge> : <Badge>not available</Badge>} {d.active.graph ? <Badge tone="blue">{d.active.graph} active</Badge> : null}
          </h3>
          {d.graph.ready ? (
            <>
              <p className="muted small">Set up automatically for each mailbox (a subscription with a secret clientState, renewed before it expires). Nothing to enter.</p>
              <Field label="Notification URL">
                <CodeBox text={d.graph.notification_url} />
              </Field>
              <Field label="Lifecycle-URL">
                <CodeBox text={d.graph.lifecycle_url} />
              </Field>
            </>
          ) : (
            <p className="muted small">{d.graph.reason}</p>
          )}
        </div>
      </div>
      <div className="actions">
        <button className="btn" onClick={() => save()}>
          Save</button>
        <button className="btn secondary" onClick={() => confirmAsk('Generate a new secret? The subscription’s push URL then has to be entered again.') && save({ rotate_secret: true })}>
          Rotate secret
        </button>
      </div>
    </div>
  );
}

// --- Konversationen: filter, badges, thread actions ------------------------------------------------------------------------

/** Mailbox filter and folder tabs above the conversation list; nothing is shown while no mailbox is connected. */
export function MailboxBar({ mailbox, folder, onChange }: { mailbox: string; folder: string; onChange: (mailbox: string, folder: string) => void }) {
  const boxes = useLoad(() => api.get<any[]>('/api/mail/mailboxes').catch(() => []), []);
  const list = (boxes.data ?? []).filter((m) => m.can_read && m.enabled);
  if (!list.length) return null;
  const one = mailbox && mailbox !== 'any';
  return (
    <div className="mbx-bar" data-tour="inbox-mailbox">
      <Select
        value={mailbox}
        onChange={(v) => onChange(v, v && v !== 'any' ? folder || 'inbox' : '')}
        options={[['', 'All conversations'], ['any', 'Mailbox mail only'], ...list.map((m) => [m.id, `${PROVIDER[m.provider]}: ${m.name}`] as [string, string])]}
      />
      {one && (
        <div className="chips mbx-folders">
          {['inbox', 'archive', 'sent', 'drafts', 'all'].map((k) => (
            <button key={k} className={`chip${folder === k ? ' on' : ''}`} onClick={() => onChange(mailbox, k)}>
              {FOLDER[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Folder and label badges of a conversation in the list. */
export function MailBadges({ row }: { row: any }) {
  const m = row?.mail;
  if (!m) return null;
  const names = (m.labels ?? []).slice(0, 3).map((id: string) => m.label_names?.[id] ?? id);
  return (
    <span className="mbx-badges">
      {m.folder !== 'inbox' && <Badge tone={m.folder === 'archive' ? 'gray' : 'purple'}>{FOLDER[m.folder] ?? m.folder}</Badge>}
      {names.map((n: string) => (
        <Badge key={n} tone="blue">
          {n}
        </Badge>
      ))}
    </span>
  );
}

/** Attachments, labels and (for drafts in a mailbox) send / edit / discard under a message. */
export function MailMessageExtras({ m, contact, onChanged }: { m: any; contact: any; onChanged: () => void }) {
  const [edit, setEdit] = useState(false);
  const mail = m.mail;
  if (!mail) return null;
  const files = (mail.attachments ?? []).filter((a: any) => a.url);
  const labels = (mail.labels ?? []).map((id: string) => mail.label_names?.[id] ?? id);
  return (
    <>
      {(files.length > 0 || labels.length > 0) && (
        <div className="mbx-extras">
          {files.map((a: any) => (
            <a key={a.url} className="chip small" href={a.url} download={a.name} data-tour="mail-attachment">
              <Icon name="file" size={12} /> {a.name} <span className="muted">{size(a.size)}</span>
            </a>
          ))}
          {labels.map((l: string) => (
            <Badge key={l} tone="blue">
              {l}
            </Badge>
          ))}
        </div>
      )}
      {m.status === 'draft' && (
        <div className="actions" style={{ marginTop: 6 }}>
          <button
            className="btn small"
            onClick={async () => {
              if (!confirmAsk(`Send this draft through the mailbox to ${contact?.email || 'the contact'} now?`)) return;
              if (await act(() => api.post(`/api/mail/drafts/${m.id}/send`, {}), "Sent")) onChanged();
            }}
          >
            Send</button>
          <button className="btn small secondary" onClick={() => setEdit(true)}>
            Edit</button>
          <button
            className="btn small secondary"
            onClick={async () => {
              if (confirmAsk('Discard this draft? It is also deleted in the mailbox.') && (await act(() => api.del(`/api/mail/drafts/${m.id}`), 'Discarded'))) onChanged();
            }}
          >
            Discard</button>
        </div>
      )}
      {edit && <DraftEditor m={m} contact={contact} onClose={() => setEdit(false)} onSaved={() => (setEdit(false), onChanged())} />}
    </>
  );
}

function DraftEditor({ m, contact, onClose, onSaved }: { m: any; contact: any; onClose: () => void; onSaved: () => void }) {
  useRestoreFocus();
  const [f, setF] = useState({ to: (m.mail.to ?? []).map((a: any) => a.email).join(', ') || contact?.email || '', cc: (m.mail.cc ?? []).map((a: any) => a.email).join(', '), subject: m.subject ?? '', body: m.body ?? '' });
  return (
    <Modal
      title="Edit draft"
      onClose={onClose}
      footer={
        <button
          className="btn"
          onClick={async () => (await act(() => api.put(`/api/mail/drafts/${m.id}`, { ...f, signature: false }), "Draft saved")) && onSaved()}
        >
          Save</button>
      }
    >
      <Field label="To">
        <Input value={f.to} onChange={(v) => setF({ ...f, to: v })} />
      </Field>
      <Field label="Cc">
        <Input value={f.cc} onChange={(v) => setF({ ...f, cc: v })} />
      </Field>
      <Field label="Subject">
        <Input value={f.subject} onChange={(v) => setF({ ...f, subject: v })} />
      </Field>
      <Field label="Message">
        <Textarea value={f.body} onChange={(v) => setF({ ...f, body: v })} rows={8} />
      </Field>
    </Modal>
  );
}

/** Archive, labels and "answer through the mailbox" for the open conversation. */
export function MailThreadPanel({ conversationId, contact, messages, onChanged }: { conversationId: string; contact: any; messages: any[]; onChanged: () => void }) {
  const info = useLoad(() => api.get<any>(`/api/mail/conversations/${conversationId}`), [conversationId, messages.length]);
  const [reply, setReply] = useState(false);
  const data = info.data;
  const modifiable = (data?.mailboxes ?? []).filter((m: any) => m.in_thread && m.can_modify);
  const labelBox = modifiable[0]?.id as string | undefined;
  const labels = useLoad(() => (labelBox ? api.get<any[]>(`/api/mail/mailboxes/${labelBox}/labels`) : Promise.resolve([])), [labelBox]);
  const [newLabel, setNewLabel] = useState('');
  if (!data) return null;
  const senders = data.mailboxes.filter((m: any) => m.can_send);
  if (!data.has_mail && !senders.length) return null;
  const mine = new Set<string>(messages.flatMap((m) => m.mail?.labels ?? []));
  const names: Record<string, string> = Object.assign({}, ...messages.map((m) => m.mail?.label_names ?? {}));
  const run = async (fn: () => Promise<any>, ok: string) => {
    const r = await act(fn, ok);
    if (r) {
      void info.reload();
      onChanged();
    }
  };
  return (
    <div className="mbx-thread" data-tour="inbox-mail-actions">
      <div className="row mbx-actions">
        {data.has_mail && (
          <>
            {data.mailboxes.filter((m: any) => m.in_thread).map((m: any) => (
              <span key={m.id} className="muted small">
                <Icon name="email" size={12} /> {m.name}
              </span>
            ))}
            {modifiable.length > 0 && (
              <>
                <button className="btn small secondary" data-tour="mail-archive" onClick={() => run(() => api.post(`/api/mail/conversations/${conversationId}/archive`, { archive: !data.archived }), data.archived ? 'Back in the inbox' : 'Archiviert')}>
                  <Icon name="archive" size={14} /> {data.archived ? 'Back to the inbox' : "Archive"}
                </button>
                <details className="mbx-labels" data-tour="mail-labels">
                  <summary className="btn small secondary">
                    <Icon name="tag" size={14} /> Labels
                  </summary>
                  <div className="mbx-pop">
                    <div className="check-list">
                      {(labels.data ?? []).map((l: any) => (
                        <Check key={l.id} checked={mine.has(l.id)} onChange={(on) => run(() => api.post(`/api/mail/conversations/${conversationId}/labels`, on ? { add: [l.id] } : { remove: [l.id] }), 'Label changed')} label={l.name} />
                      ))}
                      {[...mine].filter((id) => !(labels.data ?? []).some((l: any) => l.id === id)).map((id) => (
                        <Check key={id} checked onChange={() => run(() => api.post(`/api/mail/conversations/${conversationId}/labels`, { remove: [id] }), 'Label removed')} label={names[id] ?? id} />
                      ))}
                    </div>
                    <div className="row">
                      <Input value={newLabel} onChange={setNewLabel} placeholder="New label" />
                      <button
                        className="btn small"
                        disabled={!newLabel.trim()}
                        onClick={async () => {
                          const made = await act(() => api.post<any>(`/api/mail/mailboxes/${labelBox}/labels`, { name: newLabel.trim() }));
                          if (made) {
                            setNewLabel('');
                            await run(() => api.post(`/api/mail/conversations/${conversationId}/labels`, { add: [made.id] }), 'Label applied');
                            void labels.reload();
                          }
                        }}
                      >
                        Create</button>
                    </div>
                  </div>
                </details>
              </>
            )}
          </>
        )}
        {senders.length > 0 && contact?.email && (
          <button className="btn small" data-tour="mail-reply-toggle" onClick={() => setReply(!reply)}>
            <Icon name="send" size={14} /> {reply ? 'Close reply' : 'Reply through mailbox'}
          </button>
        )}
      </div>
      {reply && <MailReply conversationId={conversationId} info={data} contact={contact} onDone={() => (setReply(false), onChanged())} />}
    </div>
  );
}

function MailReply({ conversationId, info, contact, onDone }: { conversationId: string; info: any; contact: any; onDone: () => void }) {
  const senders = info.mailboxes.filter((m: any) => m.can_send);
  const first = senders.find((m: any) => m.in_thread) ?? senders[0];
  const [f, setF] = useState({ mailbox_id: first?.id ?? '', to: info.reply.to || contact?.email || '', cc: '', bcc: '', subject: '', body: '', signature: true, track: true, send_at: '' });
  const [files, setFiles] = useState<{ filename: string; content_base64: string; content_type: string; size: number }[]>([]);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const tracked = !!senders.find((m: any) => m.id === f.mailbox_id)?.track_engagement;
  const common = () => ({ mailbox_id: f.mailbox_id, to: f.to, cc: f.cc, bcc: f.bcc, subject: f.subject || undefined, body: f.body, signature: f.signature, ...(tracked && !f.track ? { track: false } : {}), attachments: files.map(({ size: _s, ...a }) => a) });
  const send = async () => {
    setBusy(true);
    const at = f.send_at ? new Date(f.send_at).toISOString() : undefined;
    const r = await act(() => api.post<any>(`/api/mail/conversations/${conversationId}/reply`, { ...common(), ...(at ? { send_at: at } : {}) }));
    setBusy(false);
    if (r) {
      toast(r.status === 'scheduled' ? `Scheduled for ${dt(r.send_at)}` : "Sent");
      onDone();
    }
  };
  const draft = async () => {
    setBusy(true);
    const r = await act(() => api.post('/api/mail/drafts', { ...common(), reply_to_message_id: info.reply.reply_to_message_id ?? undefined, contact_id: contact?.id }), 'Draft saved in the mailbox');
    setBusy(false);
    if (r) onDone();
  };
  return (
    <div className="mbx-reply" data-tour="inbox-mail-reply">
      <div className="grid2">
        <Field label="From mailbox">
          <Select value={f.mailbox_id} onChange={(v) => setF({ ...f, mailbox_id: v })} options={senders.map((m: any) => [m.id, `${m.name} (${m.address})`] as [string, string])} />
        </Field>
        <Field label="To">
          <Input value={f.to} onChange={(v) => setF({ ...f, to: v })} />
        </Field>
      </div>
      {more && (
        <div className="grid2">
          <Field label="Cc">
            <Input value={f.cc} onChange={(v) => setF({ ...f, cc: v })} />
          </Field>
          <Field label="Bcc">
            <Input value={f.bcc} onChange={(v) => setF({ ...f, bcc: v })} />
          </Field>
        </div>
      )}
      <Field label="Subject" hint="Empty = “Re: …” of the email you’re replying to.">
        <Input value={f.subject} onChange={(v) => setF({ ...f, subject: v })} />
      </Field>
      <Field label="Message">
        <Textarea value={f.body} onChange={(v) => setF({ ...f, body: v })} rows={5} />
      </Field>
      <div className="row mbx-reply-opts">
        <button className="btn small secondary" onClick={() => setMore(!more)}>
          {more ? 'Cc/Bcc ausblenden' : 'Cc/Bcc'}
        </button>
        <button className="btn small secondary" onClick={() => input.current?.click()}>
          <Icon name="file" size={14} /> Anhang
        </button>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          onChange={async (e) => {
            try {
              const list = await Promise.all([...(e.target.files ?? [])].map(async (x) => ({ filename: x.name, content_base64: await fileToBase64(x), content_type: x.type || 'application/octet-stream', size: x.size })));
              setFiles([...files, ...list]);
            } catch (err) {
              toastError(err);
            }
            e.target.value = '';
          }}
        />
        <Check checked={f.signature} onChange={(v) => setF({ ...f, signature: v })} label="Signature" />
        {tracked && <Check checked={f.track} onChange={(v) => setF({ ...f, track: v })} label="Track opens and clicks" />}
        <label className="mbx-later">
          Send later <input type="datetime-local" value={f.send_at} onChange={(e) => setF({ ...f, send_at: e.target.value })} />
        </label>
      </div>
      {files.length > 0 && (
        <div className="mbx-extras">
          {files.map((x, i) => (
            <span key={i} className="chip small">
              <Icon name="file" size={12} /> {x.filename} <span className="muted">{size(x.size)}</span>
              <button type="button" className="icon-btn" aria-label={`${x.filename} entfernen`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                ✕
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="actions">
        <button className="btn" disabled={busy || !f.body.trim() || !f.to.trim()} onClick={send}>
          {f.send_at ? "Schedule" : "Send"}
        </button>
        <button className="btn secondary" disabled={busy || !f.body.trim() || !f.to.trim()} onClick={draft}>
          Save as draft</button>
      </div>
    </div>
  );
}

