import { Link } from 'react-router-dom';
import useTestimonials from '../../hooks/useTestimonials';
import { useAuth } from '../../context/AuthContext';
import TestimonialList from './TestimonialList';

export default function TestimonialsSection({ onClose }) {
  const { testimonials, loading, error } = useTestimonials();
  const { isLoggedIn } = useAuth();

  return (
    <section className="testimonials-section" aria-label="Testimonials">
      <div className="testimonials-actions">
        {isLoggedIn && (
          <Link to="/testimonials/manage" className="btn">
            Add/Edit/Delete Testimonials
          </Link>
        )}
        <button type="button" onClick={onClose}>
          Close Testimonials
        </button>
      </div>

      {loading ? (
        <p>Loading testimonials...</p>
      ) : error ? (
        <p role="alert" className="form-error">{error}</p>
      ) : (
        <TestimonialList testimonials={testimonials} />
      )}
    </section>
  );
}