import { useEffect, useState } from 'react';
import { getAllTestimonials, approveTestimonial, deleteTestimonial } from '../../api/testimonialsApi';

export default function ManageTestimonials() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAllTestimonials()
      .then(setItems)
      .catch(() => setError('Could not load testimonials.'))
      .finally(() => setLoading(false));
  }, []);

  // Same soft background as Manage Users (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'manageusers';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  const run = async (action) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    }
    // Reload so the list matches the database
    try {
      setItems(await getAllTestimonials());
    } catch {
      setError('Could not reload testimonials.');
    }
  };

  const nameOf = (t) =>
    [t.user?.firstName, t.user?.lastName].filter(Boolean).join(' ') || t.user?.username || 'Anonymous';

  const handleDelete = (t) => {
    if (!window.confirm(`Delete the testimonial from ${nameOf(t)}? This cannot be undone.`)) return;
    run(() => deleteTestimonial(t._id));
  };

  const pending = items.filter((t) => t.status === 'pending');
  const posted = items.filter((t) => t.status !== 'pending');

  const renderList = (list, empty) =>
    list.length === 0 ? (
      <p>{empty}</p>
    ) : (
      <ul className="user-list">
        {list.map((t) => (
          <li key={t._id}>
            <div className="user-info">
              <span>{t.testimonial}</span>
              <strong>{nameOf(t)}</strong>
            </div>
            <div className="form-actions">
              {t.status === 'pending' && (
                <button type="button" onClick={() => run(() => approveTestimonial(t._id, t.testimonial))}>
                  Approve
                </button>
              )}
              <button type="button" onClick={() => handleDelete(t)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    );

  return (
    <section className="manage-page">
      <h1>Manage Testimonials</h1>

      {error && <p role="alert" className="form-error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <h2>Waiting for approval ({pending.length})</h2>
          {renderList(pending, 'Nothing is waiting.')}
          <h2>Posted</h2>
          {renderList(posted, 'No testimonials are posted yet.')}
        </>
      )}
    </section>
  );
}
