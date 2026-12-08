import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSections } from '../../context/SectionsContext';

export default function EditableHeading({ section }) {
  const { isOwner } = useAuth();
  const { loading, getTitle, save } = useSections();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Hold the space so the default heading doesn't flash before yours
  if (loading) return <h1 aria-busy="true">&nbsp;</h1>;

  const title = getTitle(section);

  const startEdit = () => {
    setDraft(title);
    setError('');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await save(section, { title: draft.trim() });
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the heading.');
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form className="heading-form" onSubmit={handleSave}>
        <label>
          Heading
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={80}
            required
          />
        </label>

        {error && <p role="alert" className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={() => setEditing(false)} disabled={saving}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <>
      <h1>{title}</h1>
      {isOwner && (
        <button type="button" className="btn-link" onClick={startEdit}>
          Edit heading
        </button>
      )}
    </>
  );
}