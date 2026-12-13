/** Small pieces shared by the "Einwilligung & Recht" pages. */

export const LEGAL_NOTE = 'Not legal advice — please review. Every text and default here is a template under German law (GDPR, UWG, TDDDG, BGB). Have a lawyer or your data protection officer check them.';

export function LegalNotice() {
  return (
    <p className="card legal-note" data-tour="consent-notice">
      <strong>{LEGAL_NOTE}</strong>
    </p>
  );
}

/** Workflow steps (E-Mail / SMS): a service message (invoice, appointment, confirmation) is not advertising and ignores the send rule. */
export function ServiceMessageFlag({ step, set }: { step: object; set: (patch: Record<string, unknown>) => void }) {
  return (
    <label className="check" data-tour="wf-service-flag">
      <input type="checkbox" checked={(step as { purpose?: string }).purpose === 'transactional'} onChange={(e) => set({ purpose: e.target.checked ? 'transactional' : undefined })} /> Service message (not advertising) — delivered even without marketing consent, and marked as such
    </label>
  );
}

export interface ImportConsent {
  consent: 'legacy' | 'confirmed' | 'doi';
  consent_note: string;
  source_label: string;
}
export const IMPORT_CONSENT_DEFAULT: ImportConsent = { consent: 'legacy', consent_note: '', source_label: '' };

/** CSV import: what is known about the consent of the people in the file (recorded in the consent ledger). */
export function ImportConsentFields({ value, onChange }: { value: ImportConsent; onChange: (v: ImportConsent) => void }) {
  const set = (patch: Partial<ImportConsent>) => onChange({ ...value, ...patch });
  return (
    <fieldset className="card" style={{ margin: '10px 0' }} data-tour="import-consent">
      <legend className="small">Contact consent</legend>
      <label className="field">
        <span>What do you know about their consent?</span>
        <select value={value.consent} onChange={(e) => set({ consent: e.target.value as ImportConsent['consent'] })}>
          <option value="legacy">Legacy — no proof (status “unknown”, only a note of the source)</option>
          <option value="confirmed">I can prove the consent another way</option>
          <option value="doi">Confirm with double opt-in (each person gets a confirmation email)</option>
        </select>
      </label>
      <label className="field">
        <span>Where the list came from</span>
        <input value={value.source_label} onChange={(e) => set({ source_label: e.target.value })} placeholder="e.g. trade-show list 2026 or an export from the old CRM" />
      </label>
      {value.consent !== 'doi' && (
        <label className="field">
          <span>{value.consent === 'confirmed' ? 'How was consent given? (required for the proof)' : 'Note (optional)'}</span>
          <input value={value.consent_note} onChange={(e) => set({ consent_note: e.target.value })} placeholder={value.consent === 'confirmed' ? 'e.g. signup form on the old website, double opt-in in the old system' : ''} />
        </label>
      )}
      {value.consent === 'confirmed' && <small className="muted">Only choose this if you can prove it — the note is stored in each contact’s proof. Without proof, choose “Legacy”.</small>}
      {value.consent === 'doi' && <small className="muted">Careful: a confirmation email to addresses you have never contacted can count as unsolicited advertising. Use this only when you have a legal basis for it.</small>}
    </fieldset>
  );
}
