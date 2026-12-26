import client from './client';

// GET /api/projects  (optionally ?category=webdev or graphicart)
export const getProjects = async (category) => {
  const res = await client.get('/projects', {
    params: category ? { category } : {},
  });
  return res.data;
};

// GET /api/projects/:id
export const getProject = async (id) => {
  const res = await client.get(`/projects/${id}`);
  return res.data;
};

// POST /api/projects  (Site Owner only)
export const createProject = async (data) => {
  const res = await client.post('/projects', data);
  return res.data;
};

// PUT /api/projects/:id  (Site Owner only)
export const updateProject = async (id, data) => {
  const res = await client.put(`/projects/${id}`, data);
  return res.data;
};

// DELETE /api/projects/:id  (Site Owner only)
export const deleteProject = async (id) => {
  const res = await client.delete(`/projects/${id}`);
  return res.data;
};

// PUT /api/projects/order  (Site Owner only)
export const saveProjectOrder = async (ids) => {
  const res = await client.put('/projects/order', { ids });
  return res.data;
};
