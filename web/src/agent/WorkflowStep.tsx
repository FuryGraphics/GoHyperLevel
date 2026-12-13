import { api } from '../api';
import { Field, MergeHint, Select, Textarea, useLoad } from '../ui';

/** Workflow step „KI-Agent ausführen“ (agent_run): agent, task with placeholders, where the answer goes. */
export function AgentStep({ step, set, customFields }: { step: any; set: (p: any) => void; customFields: any[] }) {
  const agents = useLoad(() => api.get<any[]>('/api/agents?usable=automation'), []);
  const target = step.target ?? 'log';
  return (
    <>
      <Field label="Agent" hint="Runs with the permissions of the person who created it – only in this sub-account.">
        <Select value={step.agent_id} onChange={(v) => set({ agent_id: v })} placeholder="choose…" options={(agents.data ?? []).map((a) => [a.id, `${a.emoji} ${a.name}`] as [string, string])} />
      </Field>
      <Field label="Task" hint="The agent automatically gets the contact and the trigger.">
        <Textarea value={step.prompt} onChange={(v) => set({ prompt: v })} rows={5} placeholder="e.g. Look up the company of {{contact.first_name}} and create a task for sales." />
      </Field>
      <MergeHint />
      <Field label="The agent’s answer">
        <Select
          value={target}
          onChange={(v) => set({ target: v })}
          options={[
            ['log', 'Only in the workflow log'],
            ['note', 'As a note on the contact'],
            ['field', 'Write into a custom field'],
          ]}
        />
      </Field>
      {target === 'field' && (
        <Field label="Field">
          <Select value={step.field} onChange={(v) => set({ field: v })} placeholder="choose…" options={customFields.map((f: any) => [`custom.${f.key}`, f.label] as [string, string])} />
        </Field>
      )}
      <p className="muted small">Actions that need confirmation (for example sending messages in “Ask before changes” mode) are not run here – they land under AI agents → Approvals. Cost counts toward the monthly limit.</p>
    </>
  );
}
