import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TestimonialForm from '../components/testimonials/TestimonialForm';
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getMyTestimonial,
} from '../api/testimonialsApi';

export default function Testimonials() {
  const { user, isOwner } = useAuth();
  const navigate = useNavigate();
  const [mine, setMine] = useState(null); // your testimonial, if you've written one
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false); // just submitted for approval

  useEffect(() => {
    getMyTestimonial()
      .then(setMine)
      .catch(() => setLoadError('Could not load your testimonial.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  // Without this, a failed load would show an empty form and could make a second copy
  if (loadError) return <p role="alert" className="form-error">{loadError}</p>;

  const goToAbout = () => navigate('/about', { state: { showTestimonials: true } });

  const handleSave = async (details) => {
    setError('');
    setSubmitting(true);
    try {
      if (mine) {
        await updateTestimonial(mine._id, details);
      } else {
        await createTestimonial(details);
      }
      if (isOwner) goToAbout();
      else setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <section className="manage-page">
        <p role="status" className="testimonial-notice">
          Thank you! Your testimonial is pending until the Site Owner approves it.
        </p>
        <button type="button" onClick={goToAbout}>Back to About Me</button>
      </section>
    );
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete your testimonial? This cannot be undone.')) return;
    setError('');
    setSubmitting(true);
    try {
      await deleteTestimonial(mine._id);
      goToAbout();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete your testimonial.');
      setSubmitting(false);
    }
  };

  return (
    <section className="manage-page">
      {error && <p role="alert" className="form-error">{error}</p>}
      {mine?.status === 'pending' && (
        <p role="status" className="testimonial-notice">
          Your testimonial is pending until the Site Owner approves it.
        </p>
      )}

      <TestimonialForm
        initialText={mine?.testimonial ?? ''}
        initialFirstName={mine?.user?.firstName ?? user.firstName}
        initialLastName={mine?.user?.lastName ?? user.lastName}
        isEdit={Boolean(mine)}
        onSave={handleSave}
        onDelete={handleDelete}
        onCancel={() => navigate('/about')}
        submitting={submitting}
      />
    </section>
  );
}