export default function TestimonialCard({ testimonial }) {
  const name = testimonial.user?.username ?? 'Anonymous';

  return (
    <figure className="testimonial-card">
      <blockquote>{testimonial.testimonial}</blockquote>
      <figcaption>- {name}</figcaption>
    </figure>
  );
}