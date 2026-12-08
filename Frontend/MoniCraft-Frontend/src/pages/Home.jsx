import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TestimonialsSection from '../components/testimonials/TestimonialsSection';

export default function Home() {
  const location = useLocation();
  const [showTestimonials, setShowTestimonials] = useState(
    Boolean(location.state?.showTestimonials)
  );

  // Gives the Home page its custom background (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'home';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="home">
      <header className="home-hero">
        <h1>My Digital Terrarium</h1>
        <h3>A Living Portfolio by Maleah Slade</h3>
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