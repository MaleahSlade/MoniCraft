import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getSection, saveSection, deleteSection } from '../../api/sectionsApi';

export default function EditableDescription({ section, defaultText }) {
  const { isOwner } = useAuth();
  const [custom, setCustom] = useState(null); // saved text, or null if there isn't any
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    getSection(section)
      .then((data) => {
        if (!ignore) setCustom(data.description);
      })
      .catch(() => {}) // if it fails, the default text is shown
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [section]);

  const shown = custom ?? defaultText;

  const startEdit = () => {
    setDraft(shown);
    setError('');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const data = await saveSection(section, draft.trim());
      setCustom(data.description);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the description.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Delete your custom description and go back to the default text?')) return;
    setError('');
    setSaving(true);
    try {
      await deleteSection(section);
      setCustom(null);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the description.');
    } finally {
      setSaving(false);
    }
  };

  // Hold the space while loading, so the default text doesn't flash before yours
  if (loading) return <p aria-busy="true">&nbsp;</p>;

  if (editing) {
    return (
      <form className="description-form" onSubmit={handleSave}>
        <label>
          Description
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={8}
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
          {custom !== null && (
            <button type="button" onClick={handleReset} disabled={saving}>
              Delete custom text
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <>
      <p>{shown}</p>
      {isOwner && (
        <button type="button" className="btn-link" onClick={startEdit}>
          {custom === null ? 'Add custom description' : 'Edit description'}
        </button>
      )}
    </>
  );
}