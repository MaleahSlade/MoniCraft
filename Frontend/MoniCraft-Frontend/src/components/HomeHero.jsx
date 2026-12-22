import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useHome } from '../context/HomeContext';

export default function HomeHero() {
  const { isOwner } = useAuth();
  const { loading, view, save } = useHome();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(view);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = () => {
    setForm(view);
    setError('');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await save(form);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the home text.');
    } finally {
      setSaving(false);
    }
  };

  // Hold the space while loading so the default text doesn't flash
  if (loading) {
    return (
      <header className="home-hero" aria-busy="true">
        <h1>&nbsp;</h1>
        <p className="hero-subtitle">&nbsp;</p>
        <p>&nbsp;</p>
      </header>
    );
  }

  if (editing) {
    return (
      <header className="home-hero">
        <form className="heading-form" onSubmit={handleSave}>
          <label>
            Title
            <input name="title" value={form.title} onChange={handleChange} maxLength={80} required />
          </label>

          <label>
            Subtitle
            <input name="subtitle" value={form.subtitle} onChange={handleChange} maxLength={100} required />
          </label>

          <label>
            Professional title
            <input
              name="professionalTitle"
              value={form.professionalTitle}
              onChange={handleChange}
              maxLength={100}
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
      </header>
    );
  }

  return (
    <header className="home-hero">
      <h1>{view.title}</h1>
      <p className="hero-subtitle">{view.subtitle}</p>
      <p>{view.professionalTitle}</p>
      {isOwner && (
        <button type="button" className="btn-link" onClick={startEdit}>
          Edit home text
        </button>
      )}
    </header>
  );
}
