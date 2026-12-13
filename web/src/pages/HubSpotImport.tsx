import { useEffect, useState } from 'react';
import { api, dt } from '../api';
import { Badge, Check, Field, Input, Spinner, act, confirmAsk, navigate, useLoad } from '../ui';

/** Einstellungen → Import → HubSpot: token, dry run with counts, resumable import with progress. */

const STEP_LABELS: Record<string, string> = {
  owners: 'Owner',
  properties: 'Eigenschaften',
  companies: 'Firmen',
  contacts: 'Kontakte',
  lists: 'Lists',
  pipelines: 'Pipelines',
  deals: 'Deals',
  notes: 'Notizen',
  tasks: 'Aufgaben',
  calls: 'Anrufe',
  emails: 'Emails',
  meetings: 'Meetings',
  tickets: 'Tickets',
};
const PART_STEPS: Record<string, string[]> = {
  owners: ['owners'],
  contacts: ['properties', 'contacts'],
  companies: ['companies'],
  lists: ['lists'],
  deals: ['pipelines', 'deals'],
  notes: ['notes'],
  tasks: ['tasks'],
  engagements: ['calls', 'emails', 'meetings'],
  tickets: ['tickets'],
};
const ORDER = ['owners', 'properties', 'companies', 'contacts', 'lists', 'pipelines', 'deals', 'notes', 'tasks', 'calls', 'emails', 'meetings', 'tickets'];
const JOB_STATUS: Record<string, [string, 'blue' | 'green' | 'red' | 'yellow']> = { running: ['Running', 'blue'], done: ['Done', 'green'], failed: ['Stopped', 'red'], interrupted: ['Paused', 'yellow'] };

export function HubSpotImport() {
  const st = useLoad(() => api.get<any>('/api/import/hubspot'), []);
  const [token, setToken] = useState('');
  const [parts, setParts] = useState<string[] | null>(null);
  const [busy, setBusy] = useState('');
  const [job, setJob] = useState<any>(null);
  const s = st.data;
  useEffect(() => {
    if (s && !parts) setParts(s.parts.map((p: any) => p.key));
    if (s?.job && !job) setJob(s.job);
  }, [s]);
  useEffect(() => {
    if (job?.status !== 'running') return;
    const timer = setInterval(async () => {
      const next = await api.get(`/api/import/hubspot/jobs/${job.id}`).catch(() => null);
      if (next) setJob(next);
    }, 1500);
    return () => clearInterval(timer);
  }, [job?.id, job?.status]);
  if (!s || !parts) return <Spinner />;
  const run = async (key: string, fn: () => Promise<any>, ok?: string) => {
    setBusy(key);
    const r = await act(fn, ok);
    setBusy('');
    return r;
  };
  const dry = s.dry_run;
  const steps = ORDER.filter((x) => (job?.parts ?? parts).some((p: string) => PART_STEPS[p]?.includes(x)));
  const done: string[] = job?.progress?.done_steps ?? [];
  const pct = job ? Math.round((done.length / Math.max(1, steps.length)) * 100) : 0;
  const totals: Record<string, number> = Object.fromEntries((dry?.result ?? []).map((r: any) => [r.object, r.hubspot ?? 0]));
  return (
    <div className="card hs-import" data-tour="hs-import">
      <h2>Move from HubSpot</h2>
      <p className="muted">
        Brings owners (as users, matched by email), contacts with all custom properties, companies, deals with pipelines, notes, tasks, calls/emails/meetings as activity, tickets, and lists (as tags) into this sub-account. You can run it more than once — it updates instead of duplicating, and a
        stopped import continues from the same place.
      </p>
      <ol className="muted small">
        <li>
          In HubSpot: <strong>Settings → Integrations → Private Apps → Create private app</strong>.
        </li>
        <li>
          Scopes (read): <code>crm.objects.contacts.read</code>, <code>crm.objects.companies.read</code>, <code>crm.objects.deals.read</code>, <code>crm.objects.owners.read</code>, <code>crm.schemas.contacts.read</code>, <code>crm.lists.read</code>, <code>tickets</code>,{' '}
          <code>sales-email-read</code>.
        </li>
        <li>Paste the token (pat-…) here — it is stored encrypted and never shown again.</li>
      </ol>

      {s.connection.connected ? (
        <div className="row hs-conn">
          <Badge tone="green">connected</Badge>
          <span>
            HubSpot portal <strong>{s.connection.portal_id}</strong> · Token {s.connection.token_hint}
            {s.connection.time_zone ? ` · ${s.connection.time_zone}` : ''}
          </span>
          <button className="btn small ghost" disabled={job?.status === 'running'} onClick={() => confirmAsk('Remove the HubSpot token? Imported data stays.') && run('disconnect', () => api.del('/api/import/hubspot/connection'), 'Getrennt').then(st.reload)}>
            Disconnect</button>
        </div>
      ) : (
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div className="grow">
            <Field label="HubSpot Private-App-Token" tour="hs-token">
              <Input type="password" value={token} onChange={setToken} placeholder="pat-eu1-…" autoComplete="off" />
            </Field>
          </div>
          <button className="btn" style={{ marginBottom: 12 }} disabled={!token || !!busy} onClick={() => run('connect', () => api.put('/api/import/hubspot/connection', { token }), 'Verbunden').then((r) => r && (setToken(''), st.reload()))}>
            Connect</button>
        </div>
      )}

      <h3 className="integ-h">What should be included?</h3>
      <div className="hs-parts" data-tour="hs-parts">
        {s.parts.map((p: any) => (
          <Check key={p.key} checked={parts.includes(p.key)} onChange={(on) => setParts(on ? [...parts, p.key] : parts.filter((x) => x !== p.key))} label={p.label} />
        ))}
      </div>
      <p className="muted small">
        {s.modules.companies ? 'Companies go into the companies module and are linked to their contacts.' : 'No companies module installed: the company name is stored on the contact’s Company field.'}{' '}
        {s.modules.tickets ? 'Tickets go into the helpdesk.' : 'Tickets are skipped until a helpdesk module is installed.'} Deals, notes, and activity stay attached to imported contacts.
      </p>
      <div className="row" style={{ gap: 8 }} data-tour="hs-run">
        <button className="btn secondary" disabled={!s.connection.connected || !parts.length || !!busy || job?.status === 'running'} onClick={() => run('dry', () => api.post('/api/import/hubspot/dry-run', { parts })).then((r) => r && st.setData({ ...s, dry_run: r }))}>
          {busy === 'dry' ? 'Counting…' : 'Dry run'}
        </button>
        <button className="btn" disabled={!s.connection.connected || !parts.length || !!busy || job?.status === 'running'} onClick={() => run('start', () => api.post('/api/import/hubspot/start', { parts }), 'Import started').then((r) => r && setJob(r))}>
          Start import</button>
      </div>

      {dry && (
        <div className="hs-dry">
          <div className="muted small">Dry run from {dt(dry.created_at)}</div>
          <div className="table-wrap">
            <table className="t">
              <thead>
                <tr>
                  <th>Scope</th>
                  <th className="num">In HubSpot</th>
                  <th className="num">Already imported</th>
                  <th className="num">New</th>
                </tr>
              </thead>
              <tbody>
                {dry.result.map((r: any) => (
                  <tr key={r.object}>
                    <td>
                      {r.label}
                      {r.error && <div className="small hs-err">{r.error}</div>}
                    </td>
                    <td className="num">{r.hubspot ?? '–'}</td>
                    <td className="num">{r.imported}</td>
                    <td className="num">
                      <strong>{r.new ?? '–'}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {job && (
        <div className="hs-job" data-tour="hs-job">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>
              Import <Badge tone={JOB_STATUS[job.status]?.[1] ?? 'blue'}>{JOB_STATUS[job.status]?.[0] ?? job.status}</Badge>
            </strong>
            <div className="row" style={{ gap: 6 }}>
              {job.status === 'running' && (
                <button className="btn small secondary" onClick={() => act(() => api.post(`/api/import/hubspot/jobs/${job.id}/pause`, {}), 'Pauses after this page')}>
                  Pause</button>
              )}
              {['failed', 'interrupted'].includes(job.status) && (
                <button className="btn small" onClick={() => run('resume', () => api.post(`/api/import/hubspot/jobs/${job.id}/resume`, {})).then((r) => r && setJob(r))}>
                  Resume</button>
              )}
              {job.status === 'done' && (
                <button className="btn small secondary" onClick={() => navigate('contacts')}>
                  Go to contacts</button>
              )}
            </div>
          </div>
          <div className="hs-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${job.status === 'done' ? 100 : pct}%` }} />
          </div>
          <div className="hs-steps">
            {steps.map((x) => {
              const isDone = done.includes(x) || job.status === 'done';
              const current = !isDone && job.progress?.step === x;
              const n = job.progress?.counts?.[x === 'properties' ? 'custom_fields' : x];
              return (
                <span key={x} className={`hs-step${isDone ? ' done' : ''}${current ? ' now' : ''}`}>
                  {isDone ? '✓' : current ? '…' : '·'} {STEP_LABELS[x] ?? x}
                  {n !== undefined ? ` ${n}` : current && job.progress?.processed ? ` ${job.progress.processed}${totals[x] ? `/${totals[x]}` : ''}` : ''}
                </span>
              );
            })}
          </div>
          {job.error && <p className="hs-err small">{job.error}</p>}
          {job.progress?.notes?.length > 0 && (
            <ul className="small muted hs-notes">
              {job.progress.notes.slice(0, 8).map((n: string) => (
                <li key={n}>{n}</li>
              ))}
              {job.progress.notes.length > 8 && <li>… and {job.progress.notes.length - 8} more notes</li>}
            </ul>
          )}
          <details>
            <summary className="small">Log</summary>
            <pre className="hook-pre">{(job.log ?? []).join('\n')}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
