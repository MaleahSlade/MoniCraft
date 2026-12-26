export default function TestimonialCard({ testimonial }) {
  const { firstName, lastName, username } = testimonial.user ?? {};
  const name = [firstName, lastName].filter(Boolean).join(' ') || username || 'Anonymous';
  // Show the text in quotation marks (skip any the writer already typed)
  const text = testimonial.testimonial.replace(/^["“”]+|["“”]+$/g, '').trim();

  return (
    <figure className="testimonial-card">
      <blockquote>&ldquo;{text}&rdquo;</blockquote>
      <figcaption>{name}</figcaption>
    </figure>
  );
}