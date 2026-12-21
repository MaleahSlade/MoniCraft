import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSections } from '../../context/SectionsContext';

// renderShown lets a page lay out the saved text its own way
export default function EditableDescription({ section, renderShown }) {
  const { isOwner } = useAuth();
  const { loading, getDescription, hasCustomDescription, save, resetDescription } = useSections();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Hold the space while loading
  if (loading) return <p aria-busy="true">&nbsp;</p>;

  const shown = getDescription(section);
  const custom = hasCustomDescription(section);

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
      await save(section, { description: draft.trim() });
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
      await resetDescription(section);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the description.');
    } finally {
      setSaving(false);
    }
  };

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
          {custom && (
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
      {renderShown ? renderShown(shown) : <p>{shown}</p>}
      {isOwner && (
        <button type="button" className="btn-link" onClick={startEdit}>
          {custom ? 'Edit description' : 'Add custom description'}
        </button>
      )}
    </>
  );
}