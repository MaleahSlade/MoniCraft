import client from './client';

// GET /api/testimonials
export const getTestimonials = async () => {
  const res = await client.get('/testimonials');
  return res.data;
};

// POST /api/testimonials  (logged-in users)
export const createTestimonial = async (details) => {
  const res = await client.post('/testimonials', details);
  return res.data;
};

// PUT /api/testimonials/:id  (author or Site Owner)
export const updateTestimonial = async (id, details) => {
  const res = await client.put(`/testimonials/${id}`, details);
  return res.data;
};

// DELETE /api/testimonials/:id  (author or Site Owner)
export const deleteTestimonial = async (id) => {
  const res = await client.delete(`/testimonials/${id}`);
  return res.data;
};

// GET /api/testimonials/mine  (your own, even while pending)
export const getMyTestimonial = async () => {
  const res = await client.get('/testimonials/mine');
  return res.data;
};

// ---- Site Owner only ----
export const getAllTestimonials = async () => {
  const res = await client.get('/testimonials/all');
  return res.data;
};

export const approveTestimonial = async (id, testimonial) => {
  const res = await client.put(`/testimonials/${id}/approve`, { testimonial });
  return res.data;
};
