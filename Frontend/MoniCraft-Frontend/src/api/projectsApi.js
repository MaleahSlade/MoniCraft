import client from './client';

// Show the "lights on" picture wherever the old MoniCraft thumbnail is still saved
const CLOUD = 'https://res.cloudinary.com/l5rpfuut/image/upload';
const LIGHTS_OFF = `${CLOUD}/v1798068370/Screenshot_2026-12-23_at_6.25.31_PM.png`;
const LIGHTS_ON = `${CLOUD}/v1798765702/Brownstone_Animation.png`;
const swap = (url) => (url === LIGHTS_OFF ? LIGHTS_ON : url);
const lightsOn = (p) => ({
  ...p,
  projectThumbnail: swap(p.projectThumbnail),
  ...(p.caseStudy && { caseStudy: { ...p.caseStudy, heroImage: swap(p.caseStudy.heroImage) } }),
});

// GET /api/projects  (optionally ?category=webdev or graphicart)
export const getProjects = async (category) => {
  const res = await client.get('/projects', {
    params: category ? { category } : {},
  });
  return res.data.map(lightsOn);
};

// GET /api/projects/:id
export const getProject = async (id) => {
  const res = await client.get(`/projects/${id}`);
  return lightsOn(res.data);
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
