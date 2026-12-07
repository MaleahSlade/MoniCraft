import TestimonialCard from './TestimonialCard';

export default function TestimonialList({ testimonials }) {
  if (testimonials.length === 0) {
    return <p>No testimonials yet. Be the first to leave one!</p>;
  }

  // Repeat the quotes so one "set" is wide enough to fill the screen
  const copies = Math.max(1, Math.ceil(6 / testimonials.length));
  const oneSet = Array.from({ length: copies }, () => testimonials).flat();

  return (
    <div className="marquee">
      <div className="marquee-track">
        {[0, 1].map((set) => (
          <div className="marquee-set" key={set} aria-hidden={set === 1}>
            {oneSet.map((t, i) => (
              <TestimonialCard key={`${set}-${i}`} testimonial={t} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}