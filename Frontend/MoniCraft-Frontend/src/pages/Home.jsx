import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import TestimonialsSection from '../components/testimonials/TestimonialsSection';

export default function Home() {
  const location = useLocation();
  const [showTestimonials, setShowTestimonials] = useState(
    Boolean(location.state?.showTestimonials)
  );

  return (
    <section className="home">
      <header className="home-hero">
        <h1>Creative Ecosystem of Maleah Slade</h1>
        <p>Full Stack Developer &amp; Graphic Designer</p>
      </header>

      {/* TEMPORARY: the terrarium and turtles will replace this box */}
      <div className="terrarium-placeholder">
        <p>🐢 The terrarium is coming soon!</p>
        <button type="button" onClick={() => setShowTestimonials(true)}>
          Testimonials
        </button>
      </div>

      {showTestimonials && (
        <TestimonialsSection onClose={() => setShowTestimonials(false)} />
      )}
    </section>
  );
}