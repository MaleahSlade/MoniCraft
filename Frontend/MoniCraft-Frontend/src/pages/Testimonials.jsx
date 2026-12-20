import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useTestimonials from '../hooks/useTestimonials';
import TestimonialForm from '../components/testimonials/TestimonialForm';
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../api/testimonialsApi';

export default function Testimonials() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { testimonials, loading, error: loadError } = useTestimonials();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <p>Loading...</p>;

  // Your testimonial, if you've already written one
  const mine = testimonials.find((t) => t.user?._id === user._id);

  const goToAbout = () => navigate('/about', { state: { showTestimonials: true } });

  const handleSave = async (text) => {
    setError('');
    setSubmitting(true);
    try {
      if (mine) {
        await updateTestimonial(mine._id, text);
      } else {
        await createTestimonial(text);
      }
      goToAbout();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
      setSubmitting(false);
    }
  };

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
      {(error || loadError) && (
        <p role="alert" className="form-error">{error || loadError}</p>
      )}

      <TestimonialForm
        initialText={mine?.testimonial ?? ''}
        username={user.username}
        isEdit={Boolean(mine)}
        onSave={handleSave}
        onDelete={handleDelete}
        onCancel={() => navigate('/about')}
        submitting={submitting}
      />
    </section>
  );
}