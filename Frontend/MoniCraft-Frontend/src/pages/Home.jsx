import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TestimonialsSection from '../components/testimonials/TestimonialsSection';
import TurtleTank from '../components/TurtleTank';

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

  const testimonialsRef = useRef(null);

const openTestimonials = () => {
  setShowTestimonials(true);
  requestAnimationFrame(() =>
    testimonialsRef.current?.scrollIntoView({ behavior: 'smooth' })
  );
};

  return (
    <section className="home">
      <header className="home-hero">
        <h1>My Digital Terrarium</h1>
        <h3>A Living Portfolio by Maleah Slade</h3>
        <p>Full Stack Developer &amp; Graphic Designer</p>
      </header>

      <div className="terrarium-placeholder">
  <TurtleTank onShowTestimonials={openTestimonials} />
</div>

<div ref={testimonialsRef} style={{ minHeight: showTestimonials ? '60vh' : 0 }}>
  {showTestimonials && (
    <TestimonialsSection onClose={() => setShowTestimonials(false)} />
  )}
</div>
    </section>
  );
}