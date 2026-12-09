import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useHome } from '../../context/HomeContext';
import { getFooter, saveFooter } from '../../api/footerApi';
import { FOOTER_DEFAULTS } from '../../constants/footerDefaults';

// Only allow real web links
const safeLink = (url) => (/^https?:\/\//i.test(url || '') ? url : null);

export default function Footer() {
  const { isOwner } = useAuth();
  const { loading: homeLoading, view: home } = useHome();
  const [content, setContent] = useState(null); // what's saved in the database
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    heading: '',
    fullName: '',
    email: '',
    linkedinUrl: '',
    githubUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    getFooter()
      .then((data) => {
        if (!ignore) setContent(data);
      })
      .catch(() => {}) // if it fails, the defaults are shown
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // What the footer shows: saved text, or the default
  const view = {
    heading: content?.heading ?? FOOTER_DEFAULTS.heading,
    fullName: content?.fullName ?? FOOTER_DEFAULTS.fullName,
    email: content?.email ?? '',
    linkedinUrl: content?.linkedinUrl ?? '',
    githubUrl: content?.githubUrl ?? '',
  };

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
      const data = await saveFooter(form);
      setContent(data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the footer.');
    } finally {
      setSaving(false);
    }
  };

  // Hold the space while loading so the default text doesn't flash
  if (loading) return <footer className="site-footer" aria-busy="true" />;

  if (editing) {
    return (
      <footer className="site-footer">
        <form className="footer-form" onSubmit={handleSave}>
          <label>
            Heading
            <input name="heading" value={form.heading} onChange={handleChange} maxLength={80} required />
          </label>

          <label>
            Full name
            <input name="fullName" value={form.fullName} onChange={handleChange} maxLength={80} required />
          </label>

          <label>
            Email address
            <input type="email" name="email" value={form.email} onChange={handleChange} />
          </label>

          <label>
            LinkedIn link
            <input type="url" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} placeholder="https://www.linkedin.com/in/..." />
          </label>

          <label>
            GitHub link
            <input type="url" name="githubUrl" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/..." />
          </label>

          <p className="footer-hint">Leave the email or a link blank to hide it.</p>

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
      </footer>
    );
  }

  const linkedin = safeLink(view.linkedinUrl);
  const github = safeLink(view.githubUrl);

  return (
    <footer className="site-footer">
      <h2 className="footer-heading">{view.heading}</h2>
      <p className="footer-name">{view.fullName}</p>

      <ul className="footer-links">
        {view.email && (
          <li>
            <a href={`mailto:${view.email}`}>{view.email}</a>
          </li>
        )}
        {linkedin && (
          <li>
            <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </li>
        )}
        {github && (
          <li>
            <a href={github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </li>
        )}
      </ul>

      {isOwner && (
        <button type="button" className="btn-link" onClick={startEdit}>
          Edit footer
        </button>
      )}

      <p className="footer-credit">
        {!homeLoading && <>{home.title} is powered by MoniCraft &copy;<br /></>}
        Product of Maleah Slade, 2026
      </p>
    </footer>
  );
}