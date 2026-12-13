import { useEffect, useRef, useState } from 'react';
import { api, dt } from '../api';
import { Badge, Check, CodeBox, Empty, Field, Input, Select, Spinner, Textarea, act, confirmAsk, toast, useLoad } from '../ui';
import { LegalNotice } from './ConsentKit';

/** Settings → Einwilligung & Recht → Cookie-Banner: the editor with a live preview, the script-blocking howto and the consent log. */

const CATS: [string, string][] = [['statistics', 'Statistics'], ['marketing', 'Marketing'], ['external_media', 'External media']];
const CHOICE: Record<string, string> = { accept_all: 'Accepted all', reject_all: 'Necessary only', custom: 'Custom choice' };

const SNIPPET = `<!-- Statistics: loaded only after consent -->
<script type="text/plain" data-category="statistics" src="https://stats.example.com/script.js"></script>

<!-- Marketing: inline code works the same way -->
<script type="text/plain" data-category="marketing">
  /* e.g. an ad pixel */
</script>

<!-- External media: embeds are replaced with a placeholder -->
<iframe data-category="external_media" data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID"></iframe>

<!-- Link to open it again, for example in the footer -->
<a href="#cookie-settings">Cookie settings</a>`;

function Preview({ settings }: { settings: any }) {
  const [doc, setDoc] = useState('');
  const seq = useRef(0);
  useEffect(() => {
    const mine = ++seq.current;
    const t = setTimeout(() => {
      api
        .text('POST', '/api/cmp/preview', { settings })
        .then((h) => mine === seq.current && setDoc(h))
        .catch(() => undefined);
    }, 350);
    return () => clearTimeout(t);
  }, [JSON.stringify(settings)]);
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }} data-tour="cmp-preview">
      <div className="muted small" style={{ padding: '8px 12px' }}>Preview (what a visitor sees)</div>
      <iframe title="Cookie banner preview" srcDoc={doc} sandbox="allow-scripts" style={{ width: '100%', height: 460, border: 0, background: '#f3f4f6' }} />
    </div>
  );
}

export function CmpEditor() {
  const { data, reload } = useLoad(() => api.get('/api/cmp/settings'), []);
  const log = useLoad(() => api.get('/api/cmp/log?limit=50'), []);
  const [s, setS] = useState<any>();
  useEffect(() => {
    if (data) setS(data.settings);
  }, [data]);
  if (!s) return <Spinner />;
  const set = (patch: any) => setS({ ...s, ...patch });
  const cat = (k: string, patch: any) => set({ categories: { ...s.categories, [k]: { ...s.categories[k], ...patch } } });
  const color = (k: string, v: string) => set({ colors: { ...s.colors, [k]: v } });
  const save = async () => {
    const r = await act(() => api.put('/api/cmp/settings', s));
    if (r) {
      setS(r.settings);
      void reload();
      void log.reload();
      toast(r.settings.version !== data.settings.version ? 'Saved — the wording changed, so every visitor will be asked again' : 'Saved');
    }
  };
  const reask = async () => {
    if (!confirmAsk('Ask every visitor for their choice again on their next visit?')) return;
    const r = await act(() => api.post('/api/cmp/reask'), 'Alle werden neu gefragt');
    if (r) (setS(r.settings), void reload());
  };
  const stats = log.data?.last_30_days ?? {};
  return (
    <>
      <LegalNotice />
      <div className="card" data-tour="cmp-intro">
        <h2>Cookie banner (consent management)</h2>
        <p className="muted">
          Your own consent manager for funnels, websites, booking pages, and client and community portals — no third party. Scripts with <code>type="text/plain"</code> and <code>data-category</code> run only after consent; embedded videos and maps
          are replaced with a placeholder until then. The banner replaces the old visitor-statistics notice — there is only ever one.
        </p>
        <Check checked={s.enabled} onChange={(v) => set({ enabled: v })} label={<strong>Show the cookie banner on every public page</strong>} tour="cmp-enabled" />
        <p className="muted small">Version {s.version} · If the wording or the categories change, a new version is created and every visitor is asked again.</p>
      </div>

      <div className="grid2" style={{ alignItems: 'start' }}>
        <div>
          <div className="card" data-tour="cmp-texts">
            <h3>Text</h3>
            <Field label="Heading"><Input value={s.title} onChange={(v) => set({ title: v })} /></Field>
            <Field label="Text"><Textarea rows={5} value={s.text} onChange={(v) => set({ text: v })} /></Field>
            <div className="grid2">
              <Field label="“Accept all” button"><Input value={s.accept_all} onChange={(v) => set({ accept_all: v })} /></Field>
              <Field label="“Necessary only” button" hint="Equal to the accept button — rejecting has to be just as easy."><Input value={s.reject_all} onChange={(v) => set({ reject_all: v })} /></Field>
              <Field label="“Settings” button"><Input value={s.customize} onChange={(v) => set({ customize: v })} /></Field>
              <Field label="“Save selection” button"><Input value={s.save} onChange={(v) => set({ save: v })} /></Field>
            </div>
            <div className="grid2">
              <Field label="Privacy policy (URL)" hint="Leave blank to omit the link."><Input value={s.policy_url} onChange={(v) => set({ policy_url: v })} placeholder="https://… or /datenschutz" /></Field>
              <Field label="link text"><Input value={s.policy_label} onChange={(v) => set({ policy_label: v })} /></Field>
              <Field label="Imprint (URL)"><Input value={s.imprint_url} onChange={(v) => set({ imprint_url: v })} placeholder="https://… or /impressum" /></Field>
            </div>
          </div>

          <div className="card" data-tour="cmp-categories">
            <h3>Categories</h3>
            <p className="muted small">“Necessary” is always on. The others start off and turn on only when the visitor clicks.</p>
            <Field label="Necessary — description"><Textarea rows={2} value={s.categories.necessary.description} onChange={(v) => cat('necessary', { description: v })} /></Field>
            {CATS.map(([k, l]) => (
              <div key={k} className="grid2">
                <Field label={`${l} — name`}><Input value={s.categories[k].label} onChange={(v) => cat(k, { label: v })} /></Field>
                <Field label={`${l} — description`}><Textarea rows={2} value={s.categories[k].description} onChange={(v) => cat(k, { description: v })} /></Field>
              </div>
            ))}
          </div>

          <div className="card" data-tour="cmp-look">
            <h3>Appearance</h3>
            <div className="grid2">
              <Field label="Form"><Select value={s.layout} onChange={(v) => set({ layout: v })} options={[['box', 'Card'], ['bar', 'Bar at the bottom'], ['center', 'Center (dialog)']]} /></Field>
              <Field label="Position (for the card)"><Select value={s.position} onChange={(v) => set({ position: v })} options={[['left', 'Bottom left'], ['right', 'Bottom right'], ['middle', 'Bottom center']]} /></Field>
            </div>
            <div className="grid2">
              {([['bg', 'Background'], ['text', 'Text'], ['accent', 'Accent (buttons)'], ['accent_text', 'Text on accent']] as [string, string][]).map(([k, l]) => (
                <Field key={k} label={l}>
                  <span className="row" style={{ gap: 8 }}>
                    <input type="color" value={s.colors[k]} onChange={(e) => color(k, e.target.value)} aria-label={l} />
                    <Input value={s.colors[k]} onChange={(v) => color(k, v)} />
                  </span>
                </Field>
              ))}
            </div>
            <Check checked={s.reopen.enabled} onChange={(v) => set({ reopen: { ...s.reopen, enabled: v } })} label="Show a small button to open it again (withdrawal has to be possible at any time)" />
            {s.reopen.enabled && <Field label="Button label"><Input value={s.reopen.label} onChange={(v) => set({ reopen: { ...s.reopen, label: v } })} /></Field>}
          </div>

          <div className="card" data-tour="cmp-tech">
            <h3>Technical</h3>
            <Check checked={s.consent_mode} onChange={(v) => set({ consent_mode: v })} label="Google Consent Mode v2 — everything starts as “denied” and updates after the choice" />
            <Field label="Scripts without a category" hint="Unknown third-party scripts that aren’t marked with data-category.">
              <Select value={s.unknown_scripts} onChange={(v) => set({ unknown_scripts: v })} options={[['block', 'Block until “Marketing” is allowed (recommended)'], ['allow', 'Don’t interfere (only marked scripts are controlled)']]} />
            </Field>
            <Field label="Choice lasts for … days"><Input type="number" value={s.expiry_days} onChange={(v) => set({ expiry_days: Number(v) })} /></Field>
          </div>

          <p className="row" style={{ gap: 8 }}>
            <button className="btn" onClick={save} data-tour="cmp-save">Save</button>
            <button className="btn secondary" onClick={reask} data-tour="cmp-reask">Ask everyone again</button>
          </p>
        </div>

        <div style={{ position: 'sticky', top: 12 }}>
          <Preview settings={s} />
          <div className="card" data-tour="cmp-howto">
            <h3>Control your own scripts</h3>
            <p className="muted small">Put scripts into the page’s head code or into HTML blocks like this. Hyperanking by Local Cascade’s own statistics and reach cookies follow the choice automatically.</p>
            <CodeBox text={SNIPPET} />
          </div>
        </div>
      </div>

      <div className="card" data-tour="cmp-log">
        <h3>Proof of choices</h3>
        <p className="muted small">Every decision is logged pseudonymously with the version, the choice, the page, and a shortened IP, and kept for 3 years.</p>
        <p className="row small" style={{ gap: 14 }}>
          {Object.keys(stats).length ? Object.entries(stats).map(([k, n]) => <span key={k}><Badge>{String(n)}</Badge> {CHOICE[k] ?? k}</span>) : <span className="muted">Last 30 days: no choices yet</span>}
        </p>
        {!log.data?.rows?.length ? (
          <Empty>No choices logged yet.</Empty>
        ) : (
          <div className="table-wrap">
            <table className="t">
              <thead><tr><th>When</th><th>Choice</th><th>Statistics</th><th>Marketing</th><th>Media</th><th>Page</th><th>V</th></tr></thead>
              <tbody>
                {log.data.rows.map((r: any) => (
                  <tr key={r.id}>
                    <td className="small" style={{ whiteSpace: 'nowrap' }}>{dt(r.created_at)}</td>
                    <td>{CHOICE[r.choice] ?? r.choice}</td>
                    <td>{r.statistics ? 'yes' : 'no'}</td>
                    <td>{r.marketing ? 'yes' : 'no'}</td>
                    <td>{r.external_media ? 'yes' : 'no'}</td>
                    <td className="small muted">{r.page}</td>
                    <td className="small">{r.version}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
