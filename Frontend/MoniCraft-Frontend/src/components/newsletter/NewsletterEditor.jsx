import { useEffect, useState } from 'react';
import { createIssue, deleteIssue, getIssue, getIssues, updateIssue } from '../../api/newsletterApi';
import MailFrame from './MailFrame';
import { formatDate, SENDER } from './constants';

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
const empty = () => ({ subject: '', date: today(), preview: '', html: '' });

// Site Owner only: paste, preview and publish issues
export default function NewsletterEditor() {
  const [issues, setIssues] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = () =>
    getIssues(true).then(setIssues).catch(() => setError('Could not load your issues.'));

  useEffect(() => {
    refresh();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const reset = () => {
    setEditingId(null);
    setForm(empty());
  };

  const fail = (err) =>
    setError(
      err.response?.status === 413
        ? 'That code is too large (the limit is 1 MB). Use image links instead of images inside the code.'
        : err.response?.data?.message || 'Something went wrong.'
    );

  const save = async (published) => {
    setMessage('');
    setError('');
    if (!form.subject.trim() || !form.date || !form.html.trim()) {
      setError('Add a subject, a date and your newsletter code.');
      return;
    }
    setSaving(true);
    try {
      const data = { ...form, published };
      if (editingId) await updateIssue(editingId, data);
      else await createIssue(data);
      reset();
      setMessage(published ? 'Issue published.' : 'Draft saved. Visitors cannot see it.');
      await refresh();
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const edit = async (id) => {
    setMessage('');
    setError('');
    try {
      const issue = await getIssue(id, true);
      setEditingId(id);
      setForm({ subject: issue.subject, date: issue.date, preview: issue.preview ?? '', html: issue.html });
      window.scrollTo({ top: 0 });
    } catch (err) {
      fail(err);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this issue? This cannot be undone.')) return;
    setMessage('');
    setError('');
    try {
      await deleteIssue(id);
      if (id === editingId) reset();
      await refresh();
    } catch (err) {
      fail(err);
    }
  };

  return (
    <div className="issue-editor">
      <form className="issue-card" onSubmit={(e) => { e.preventDefault(); save(true); }}>
        <h2>{editingId ? 'Edit issue' : 'New issue'}</h2>
        <label>
          Subject
          <input name="subject" value={form.subject} onChange={change} />
        </label>
        <label>
          Issue date
          <input type="date" name="date" value={form.date} onChange={change} />
        </label>
        <label>
          Preview line (optional)
          <input name="preview" value={form.preview} onChange={change} />
        </label>
        <label>
          Paste your newsletter HTML (CSS included)
          <textarea name="html" rows={14} spellCheck="false" value={form.html} onChange={change} />
        </label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <p role="status">{message}</p>
        <div className="issue-actions">
          <button type="submit" className="issue-publish" disabled={saving}>
            {saving ? 'Saving...' : 'Publish issue'}
          </button>
          <button type="button" onClick={() => save(false)} disabled={saving}>Save draft</button>
          {editingId && <button type="button" onClick={reset} disabled={saving}>Cancel</button>}
        </div>
      </form>

      <div className="issue-side">
        <strong>Preview: what visitors will see</strong>
        <div className="issue-preview">
          <div className="mail-head">
            <strong>{form.subject || '(No subject)'}</strong>
            <div>{SENDER} · To: Subscribers</div>
          </div>
          {form.html.trim() ? (
            <MailFrame html={form.html} title="Preview" />
          ) : (
            <p className="mail-wait">Paste your code to see it here.</p>
          )}
        </div>

        {issues.length > 0 && (
          <div className="issue-card">
            <strong>Your issues</strong>
            <ul>
              {issues.map((i) => (
                <li key={i._id}>
                  <span>
                    {formatDate(i.date, { month: 'short', day: 'numeric', year: 'numeric' })} · {i.subject}
                    {!i.published && ' (draft)'}
                  </span>
                  <button type="button" onClick={() => edit(i._id)}>Edit</button>
                  <button type="button" onClick={() => remove(i._id)}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
