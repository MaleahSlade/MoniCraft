import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TestimonialsSection from '../components/testimonials/TestimonialsSection';
import TurtleTank from '../components/TurtleTank';
import HomeHero from '../components/HomeHero';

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
      <HomeHero />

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