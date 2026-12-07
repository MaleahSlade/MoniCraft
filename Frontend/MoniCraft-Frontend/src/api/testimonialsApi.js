import client from './client';

// GET /api/testimonials
export const getTestimonials = async () => {
  const res = await client.get('/testimonials');
  return res.data;
};

// POST /api/testimonials  (logged-in users)
export const createTestimonial = async (testimonial) => {
  const res = await client.post('/testimonials', { testimonial });
  return res.data;
};

// PUT /api/testimonials/:id  (author or Site Owner)
export const updateTestimonial = async (id, testimonial) => {
  const res = await client.put(`/testimonials/${id}`, { testimonial });
  return res.data;
};

// DELETE /api/testimonials/:id  (author or Site Owner)
export const deleteTestimonial = async (id) => {
  const res = await client.delete(`/testimonials/${id}`);
  return res.data;
};