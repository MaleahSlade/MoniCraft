import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { saveProjectOrder } from '../../api/projectsApi';

// Site Owner only: move projects up or down, then save
export default function ReorderProjects({ projects, onSaved, save: saveOrder = saveProjectOrder, label = 'Reorder projects' }) {
  const { isOwner } = useAuth();
  const [list, setList] = useState(null); // a working copy while reordering
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOwner || projects.length < 2) return null;

  if (!list) {
    return (
      <div className="reorder">
        <button type="button" onClick={() => setList(projects)}>{label}</button>
      </div>
    );
  }

  const move = (from, to) => {
    const next = [...list];
    next.splice(to, 0, ...next.splice(from, 1));
    setList(next);
  };

  const save = async () => {
    setError('');
    setSaving(true);
    try {
      await saveOrder(list.map((p) => p._id));
      onSaved(list);
      setList(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="reorder">
      <ol className="reorder-list">
        {list.map((p, i) => {
          const name = p.projectTitle || 'Untitled project';
          return (
            <li key={p._id}>
              <img src={p.projectThumbnail} alt="" />
              <span>{name}</span>
              <button type="button" onClick={() => move(i, i - 1)} disabled={saving || i === 0} aria-label={`Move ${name} up`}>
                ↑
              </button>
              <button type="button" onClick={() => move(i, i + 1)} disabled={saving || i === list.length - 1} aria-label={`Move ${name} down`}>
                ↓
              </button>
            </li>
          );
        })}
      </ol>
      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="button" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save order'}</button>
        <button type="button" onClick={() => { setList(null); setError(''); }} disabled={saving}>Cancel</button>
      </div>
    </div>
  );
}
