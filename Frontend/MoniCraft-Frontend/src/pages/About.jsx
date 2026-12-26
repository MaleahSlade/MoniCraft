import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAbout, saveAbout } from '../api/aboutApi';
import Paragraphs from '../components/common/Paragraphs';
import ResumeActions from '../components/about/ResumeActions';
import TestimonialsSection from '../components/testimonials/TestimonialsSection';

const DEFAULTS = {
  title: 'About Me',
  subtitle: 'Get to know Maleah Slade',
  body: '',
  photo: '',
};

// Only allow real web links
const safeLink = (url) => (/^https?:\/\//i.test(url || '') ? url : null);

// Saved text, or the default
const toView = (data) =>
  Object.fromEntries(Object.entries(DEFAULTS).map(([key, value]) => [key, data?.[key] ?? value]));

export default function About() {
  const { isOwner } = useAuth();
  const [view, setView] = useState(null); // null while loading
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  // Open when arriving from the testimonials form (it sends showTestimonials)
  const [showTestimonials, setShowTestimonials] = useState(
    Boolean(location.state?.showTestimonials)
  );
  const testimonialsRef = useRef(null);
  const scrolled = useRef(false);

  // Same background as the Home page (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'home';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    getAbout()
      .then((data) => {
        if (!ignore) setView(toView(data));
      })
      .catch(() => {
        if (!ignore) setLoadError('Could not load this page. Please refresh.');
      });

    return () => {
      ignore = true;
    };
  }, []);

  // After saving a testimonial, scroll down to the testimonials once the page has loaded
  useEffect(() => {
    if (!view || scrolled.current || !location.state?.showTestimonials) return;
    scrolled.current = true;
    requestAnimationFrame(() =>
      testimonialsRef.current?.scrollIntoView({ behavior: 'smooth' })
    );
  }, [view, location.state]);

  const openTestimonials = () => {
    setShowTestimonials(true);
    requestAnimationFrame(() =>
      testimonialsRef.current?.scrollIntoView({ behavior: 'smooth' })
    );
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
      setView(toView(await saveAbout(form)));
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the page.');
    } finally {
      setSaving(false);
    }
  };

  if (loadError) return <p role="alert" className="form-error">{loadError}</p>;
  if (!view) return <section className="home about" aria-busy="true" />;

  if (isOwner && editing) {
    return (
      <section className="home about">
        <form className="heading-form about-form" onSubmit={handleSave}>
          <label>
            Title
            <input name="title" value={form.title} onChange={handleChange} maxLength={80} required />
          </label>

          <label>
            Subtitle
            <input name="subtitle" value={form.subtitle} onChange={handleChange} maxLength={100} required />
          </label>

          <label>
            About text
            <textarea name="body" value={form.body} onChange={handleChange} rows={12} maxLength={10000} />
          </label>

          <label>
            Photo link (optional, leave blank for no photo)
            <input type="url" name="photo" value={form.photo} onChange={handleChange} />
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
      </section>
    );
  }

  return (
    <section className="home about">
      <header className="home-hero">
        <h1>{view.title}</h1>
        <p className="hero-subtitle">{view.subtitle}</p>
        {isOwner && (
          <button type="button" className="btn-link" onClick={startEdit}>
            Edit About Me
          </button>
        )}
      </header>

      {view.body && (
        <div className="about-text">
          <Paragraphs text={view.body} />
        </div>
      )}

      {safeLink(view.photo) && (
        <img className="about-photo" src={view.photo} alt="Maleah Slade" />
      )}

      <div ref={testimonialsRef} className="about-testimonials">
        <ResumeActions>
          {!showTestimonials && (
            <button type="button" className="cta-button" onClick={openTestimonials}>
              Read Testimonials
            </button>
          )}
        </ResumeActions>
        {showTestimonials && (
          <TestimonialsSection onClose={() => setShowTestimonials(false)} />
        )}
      </div>
    </section>
  );
}
