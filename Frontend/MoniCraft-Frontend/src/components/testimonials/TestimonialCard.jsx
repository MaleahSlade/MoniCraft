export default function TestimonialCard({ testimonial }) {
  const name = testimonial.user?.username ?? 'Anonymous';
  // Show the text in quotation marks (skip any the writer already typed)
  const text = testimonial.testimonial.replace(/^["“”]+|["“”]+$/g, '').trim();

  return (
    <figure className="testimonial-card">
      <blockquote>&ldquo;{text}&rdquo;</blockquote>
      <figcaption>- {name}</figcaption>
    </figure>
  );
}