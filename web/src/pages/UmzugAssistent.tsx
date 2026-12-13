import { useEffect, useMemo, useState } from 'react';
import { useSession } from '../session';
import { Badge, Check, Field, Input, Modal, PageHead, Select, Spinner, act, useLoad } from '../ui';
import { UmzugConnect } from './UmzugConnect';
import { UmzugMapping, type CustomField, type SourceField } from './UmzugMapping';
import { UmzugHistory, UmzugRun, isLive } from './UmzugRun';
import { EXISTING_LABELS, PART_NAMES, targetLabel, umzugApi, type Conn, type Job, type PartDef, type SourceInfo, type UFile } from './umzug-format';
import './umzug.css';

/**
 * Umzug zu Hyperanking by Local Cascade: vom bisherigen Tool (Mailchimp bis sevDesk, die Liste kommt aus der Registry des Servers) hierher –
 * Quelle wählen → verbinden oder Datei hochladen → Vorschau mit Zuordnung → Probelauf → Import als Hintergrundjob → Bericht und Rückgängig.
 */

type Step = 'source' | 'connect' | 'preview' | 'run';
interface Overview {
  sources: SourceInfo[];
  file_kinds: { key: string; label: string }[];
  connections: Record<string, Conn>;
  jobs: Job[];
  files: UFile[];
  max_upload_mb: number;
}
interface Preview {
  label: string;
  origin: 'api' | 'file';
  counts: { part: string; key: string; label: string; total: number | null; error?: string }[];
  fields: SourceField[];
  mapping: Record<string, string>;
  custom_fields: CustomField[];
  existing: Record<string, number>;
  warnings: string[];
  parts: string[];
}

const STEPS: [Step, string][] = [
  ['source', 'Source'],
  ['connect', 'Connect'],
  ['preview', 'Preview'],
  ['run', 'Migration'],
];

export function UmzugAssistent({ embedded }: { embedded?: boolean }) {
  const session = useSession();
  const [target, setTarget] = useState(session.locationId);
  const targetName = session.locations.find((l) => l.id === target)?.name ?? '';
  const brand = session.branding?.name || 'Hyperanking by Local Cascade';
  return (
    <div className="um-page" data-tour="um-page">
      {embedded ? (
        <p className="muted um-intro">Bring your contacts, lists, deals, and courses from your current tool into {brand} — with a preview, a dry run, and a button to undo.</p>
      ) : (
        <PageHead title={`Move to ${brand}`} sub={`Bring your contacts, lists, deals, and courses from your current tool into ${brand} — with a preview, a dry run, and a button to undo.`} />
      )}
      {session.locations.length > 1 && (
        <div className="card um-target" data-tour="um-target">
          <Field label="Destination: import into this sub-account" hint="Each sub-account has its own connections and migrations.">
            <Select value={target} onChange={setTarget} options={session.locations.map((l) => [l.id, l.name] as [string, string])} />
          </Field>
        </div>
      )}
      <Wizard key={target} target={target} targetName={targetName} />
    </div>
  );
}

function Wizard({ target, targetName }: { target: string; targetName: string }) {
  const api = useMemo(() => umzugApi(target), [target]);
  const ov = useLoad(() => api.get<Overview>('/api/umzug'), [target]);
  const [step, setStep] = useState<Step>('source');
  const [source, setSource] = useState('');
  const [mode, setMode] = useState<'api' | 'file'>('api');
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [parts, setParts] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [options, setOptions] = useState({ merge: 'fill', tag: '', keep_files: false });
  const [job, setJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [adopted, setAdopted] = useState(false);
  const d = ov.data;
  const src = d?.sources.find((s) => s.key === source);
  const files = (d?.files ?? []).filter((f) => f.source === source);

  const open = (j: Job) => {
    setSource(j.source);
    setJob(j);
    setStep('run');
  };
  // An import that is still running (page reloaded, other tab): show it.
  useEffect(() => {
    if (!d || adopted) return;
    setAdopted(true);
    const live = d.jobs.find(isLive);
    if (live) open(live);
  }, [d]);

  const pick = (key: string) => {
    const conn = d?.connections[key];
    const there = (d?.files ?? []).filter((f) => f.source === key);
    setSource(key);
    setPreview(null);
    setMapping({});
    setSelected(there.map((f) => f.id));
    setMode(!conn?.connected && there.length ? 'file' : 'api');
    setStep('connect');
  };

  const goPreview = async () => {
    if (!src) return;
    setBusy('preview');
    const ids = selected.filter((id) => files.some((f) => f.id === id));
    const r = await act(() => api.post<Preview>('/api/umzug/preview', mode === 'file' ? { source, origin: 'file', file_ids: ids } : { source, origin: 'api', parts: src.parts.map((p) => p.key) }));
    setBusy('');
    if (!r) return;
    setPreview(r);
    setMapping(r.mapping);
    setParts(mode === 'file' ? r.parts : src.parts.filter((p) => p.on !== false).map((p) => p.key));
    setStep('preview');
  };

  const payload = () => ({
    source,
    origin: mode,
    file_ids: mode === 'file' ? selected.filter((id) => files.some((f) => f.id === id)) : [],
    parts,
    mapping,
    options: { merge: options.merge, tag: options.tag.trim() || undefined, keep_files: mode === 'file' && options.keep_files },
  });
  const launch = async (kind: 'dry-run' | 'jobs') => {
    setBusy(kind);
    const j = await act(() => api.post<Job>(kind === 'dry-run' ? '/api/umzug/dry-run' : '/api/umzug/jobs', payload()));
    setBusy('');
    setConfirm(false);
    if (j) {
      setJob(j);
      setStep('run');
      void ov.reload();
    }
  };
  // "Jetzt importieren" after a dry run: the same choices, once more confirmed.
  const importAfterDry = (j: Job) => {
    if (preview && source === j.source) setConfirm(true);
    else {
      pick(j.source);
    }
  };

  if (ov.error) return <div className="card um-err">{ov.error}</div>;
  if (!d) return <Spinner />;

  const reachable: Record<Step, boolean> = { source: true, connect: !!src, preview: !!preview, run: !!job };
  const partDefs: PartDef[] = !preview ? [] : preview.origin === 'api' && src ? src.parts : preview.parts.map((p) => ({ key: p, label: PART_NAMES[p] ?? p }));
  const counts = (preview?.counts ?? []).filter((c) => parts.includes(c.part));
  const existing = Object.entries(preview?.existing ?? {}).filter(([k, n]) => n > 0 && EXISTING_LABELS[k] !== '');

  return (
    <>
      <ol className="um-steps" data-tour="um-steps">
        {STEPS.map(([k, l], i) => (
          <li key={k} className={k === step ? 'on' : reachable[k] && STEPS.findIndex(([s]) => s === step) > i ? 'done' : ''}>
            <button disabled={!reachable[k] || k === step} onClick={() => setStep(k)}>
              <span className="um-n">{i + 1}</span> {l}
            </button>
          </li>
        ))}
      </ol>

      {step === 'source' && (
        <>
          <div className="um-sources" data-tour="um-sources">
            {d.sources.map((s) => {
              const c = d.connections[s.key];
              const n = d.files.filter((f) => f.source === s.key).length;
              return (
                <button key={s.key} className="um-source card" onClick={() => pick(s.key)} data-source={s.key}>
                  <strong>{s.label}</strong>
                  <span className="muted small">{s.tagline}</span>
                  <span className="um-source-meta">
                    {c?.connected && <Badge tone="green">connected</Badge>}
                    {n > 0 && <Badge tone="blue">{n} file{n === 1 ? '' : 's'}</Badge>}
                  </span>
                </button>
              );
            })}
          </div>
          <UmzugHistory jobs={d.jobs} onOpen={open} />
        </>
      )}

      {step === 'connect' && src && (
        <UmzugConnect
          api={api}
          src={src}
          conn={d.connections[src.key]}
          files={files}
          fileKinds={d.file_kinds}
          maxMb={d.max_upload_mb}
          mode={mode}
          onMode={setMode}
          selected={selected}
          onSelected={setSelected}
          onChanged={() => void ov.reload()}
          onNext={() => void goPreview()}
        />
      )}
      {step === 'connect' && busy === 'preview' && (
        <div className="um-reading muted">
          <Spinner />
          <span>Reading {src?.label}…</span>
        </div>
      )}

      {step === 'preview' && preview && src && (
        <div className="um-preview">
          <div className="card">
            <h3>
              {preview.label} → {targetName}
            </h3>
            <p className="muted small">Nothing has been imported yet. Check what should come along, and start a dry run first if you want.</p>
          </div>

          <div className="card" data-tour="um-parts">
            <h3>What should come along?</h3>
            {partDefs.map((p) => (
              <div key={p.key} className="um-part">
                <Check checked={parts.includes(p.key)} onChange={(on) => setParts(on ? [...parts, p.key] : parts.filter((x) => x !== p.key))} label={p.label} />
                {p.note && <div className="muted small um-note">{p.note}</div>}
              </div>
            ))}
          </div>

          <div className="card" data-tour="um-counts">
            <h3>What’s in {preview.label}</h3>
            <div className="table-wrap">
              <table className="t">
                <thead>
                  <tr>
                    <th>What</th>
                    <th className="num">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {counts.length === 0 && (
                    <tr>
                      <td colSpan={2} className="muted">
                        Nothing selected.
                      </td>
                    </tr>
                  )}
                  {counts.map((c) => (
                    <tr key={`${c.part}-${c.key}`}>
                      <td>
                        {c.label}
                        {c.error && <span className="um-bad small"> · {c.error}</span>}
                      </td>
                      <td className="num">{c.total ?? '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {existing.length > 0 && (
              <p className="muted small um-existing">
                From earlier migrations, Hyperanking by Local Cascade already knows: {existing.map(([k, n]) => `${n} ${EXISTING_LABELS[k] ?? k}`).join(', ')}. Those will be updated — nothing is created twice.
              </p>
            )}
          </div>

          {preview.warnings.length > 0 && (
            <div className="card um-warn">
              <h3>Please note</h3>
              <ul>
                {preview.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {parts.includes('contacts') && preview.fields.length > 0 && (
            <div className="card">
              <h3>Map fields</h3>
              <UmzugMapping fields={preview.fields} mapping={mapping} custom={preview.custom_fields} onChange={setMapping} />
              <details className="um-sum">
                <summary>Mapping summary</summary>
                <ul>
                  {preview.fields
                    .filter((f) => mapping[f.ref])
                    .map((f) => (
                      <li key={f.ref}>
                        {f.label} → {targetLabel(mapping[f.ref], preview.custom_fields)}
                      </li>
                    ))}
                </ul>
              </details>
            </div>
          )}

          <div className="card" data-tour="um-options">
            <h3>Settings</h3>
            <Field label="If the contact already exists (same email or phone number)?">
              <Select
                value={options.merge}
                onChange={(merge) => setOptions({ ...options, merge })}
                options={[
                  ['fill', 'Only fill empty fields (recommended)'],
                  ['overwrite', 'Overwrite existing values'],
                ]}
              />
            </Field>
            <Field label="Also tag every imported contact (optional)" hint="For example “Mailchimp migration” — so you can find them later.">
              <Input value={options.tag} maxLength={80} onChange={(tag) => setOptions({ ...options, tag })} />
            </Field>
            {mode === 'file' && <Check checked={options.keep_files} onChange={(keep_files) => setOptions({ ...options, keep_files })} label="Keep uploaded files after the import (they contain personal data; the default is to delete them)" />}
          </div>

          <div className="um-actions um-sticky">
            <button className="btn ghost" onClick={() => setStep('connect')}>
              Back</button>
            <button className="btn secondary" disabled={!parts.length || !!busy} onClick={() => void launch('dry-run')} data-tour="um-dryrun">
              {busy === 'dry-run' ? 'Starting…' : 'Start dry run'}
            </button>
            <button className="btn" disabled={!parts.length || !!busy} onClick={() => setConfirm(true)} data-tour="um-start-import">
              Import now
            </button>
          </div>
        </div>
      )}

      {step === 'run' && job && (
        <UmzugRun
          key={job.id}
          api={api}
          jobId={job.id}
          first={job}
          onJob={() => void ov.reload()}
          onImport={importAfterDry}
          onNew={() => {
            setJob(null);
            setPreview(null);
            setSource('');
            setStep('source');
          }}
        />
      )}

      {confirm && preview && (
        <Modal
          title="Start the migration?"
          onClose={() => setConfirm(false)}
          footer={
            <>
              <button className="btn secondary" onClick={() => setConfirm(false)}>
                Cancel</button>
              <button className="btn" disabled={!!busy} onClick={() => void launch('jobs')} data-tour="um-confirm-start">
                {busy === 'jobs' ? 'Starting…' : 'Start migration'}
              </button>
            </>
          }
        >
          <p>
            <strong>{preview.label}</strong> → Sub-Account <strong>{targetName}</strong>
          </p>
          <p>Coming along: {parts.map((p) => PART_NAMES[p] ?? p).join(', ')}.</p>
          <p className="muted small">
            The migration runs in the background. You can pause it and continue later. Contacts that already exist are {options.merge === 'fill' ? 'only filled in' : 'overwritten'}. Automations always come in as drafts. You can undo the whole migration afterward.
          </p>
        </Modal>
      )}
    </>
  );
}
