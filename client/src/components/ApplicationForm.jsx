import { useState } from 'react';
import { toDateInputValue } from '../format.js';

const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const emptyForm = {
  company: '',
  role: '',
  type: 'internship',
  source: '',
  link: '',
  appliedOn: new Date().toISOString().slice(0, 10),
  deadline: '',
  status: 'Applied',
  notes: '',
};

function toFormState(application) {
  if (!application) return emptyForm;
  return {
    company: application.company ?? '',
    role: application.role ?? '',
    type: application.type ?? 'internship',
    source: application.source ?? '',
    link: application.link ?? '',
    appliedOn: toDateInputValue(application.appliedOn),
    deadline: toDateInputValue(application.deadline),
    status: application.status ?? 'Applied',
    notes: application.notes ?? '',
  };
}

export default function ApplicationForm({ application, onCancel, onSave }) {
  const [form, setForm] = useState(() => toFormState(application));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(application);
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = {
      company: form.company,
      role: form.role,
      type: form.type,
      source: form.source,
      link: form.link,
      appliedOn: form.appliedOn || undefined,
      deadline: form.deadline || null,
      status: form.status,
      notes: form.notes,
    };

    try {
      await onSave(payload, application?._id);
    } catch (error) {
      setErrors(error.details ?? { form: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="form-title">{isEdit ? 'Edit application' : 'New application'}</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid">
            <label>
              <span>Company *</span>
              <input value={form.company} onChange={set('company')} placeholder="Acme Corp" autoFocus />
              {errors.company ? <em className="field-error">{errors.company}</em> : null}
            </label>

            <label>
              <span>Role *</span>
              <input value={form.role} onChange={set('role')} placeholder="Backend Intern" />
              {errors.role ? <em className="field-error">{errors.role}</em> : null}
            </label>

            <label>
              <span>Type *</span>
              <select value={form.type} onChange={set('type')}>
                <option value="internship">Internship</option>
                <option value="full-time">Full-time</option>
              </select>
              {errors.type ? <em className="field-error">{errors.type}</em> : null}
            </label>

            <label>
              <span>Status</span>
              <select value={form.status} onChange={set('status')}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status ? <em className="field-error">{errors.status}</em> : null}
            </label>

            <label>
              <span>Source</span>
              <input value={form.source} onChange={set('source')} placeholder="LinkedIn, referral, careers page" />
              {errors.source ? <em className="field-error">{errors.source}</em> : null}
            </label>

            <label>
              <span>Link</span>
              <input value={form.link} onChange={set('link')} placeholder="https://…" />
              {errors.link ? <em className="field-error">{errors.link}</em> : null}
            </label>

            <label>
              <span>Applied on</span>
              <input type="date" value={form.appliedOn} onChange={set('appliedOn')} />
              {errors.appliedOn ? <em className="field-error">{errors.appliedOn}</em> : null}
            </label>

            <label>
              <span>Deadline</span>
              <input type="date" value={form.deadline} onChange={set('deadline')} />
              {errors.deadline ? <em className="field-error">{errors.deadline}</em> : null}
            </label>
          </div>

          <label className="full">
            <span>Notes</span>
            <textarea rows={3} value={form.notes} onChange={set('notes')} placeholder="Interview rounds, contacts, next step…" />
            {errors.notes ? <em className="field-error">{errors.notes}</em> : null}
          </label>

          {errors.form ? <p className="form-error">{errors.form}</p> : null}

          <div className="modal-actions">
            <button type="button" className="button ghost" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="button primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
