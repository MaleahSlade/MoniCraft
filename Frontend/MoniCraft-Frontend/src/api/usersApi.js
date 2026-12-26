import client from './client';

// POST /api/users/register  -> { token, user }
export const registerUser = async ({ firstName, lastName, username, email, password }) => {
  const res = await client.post('/users/register', { firstName, lastName, username, email, password });
  return res.data;
};

// POST /api/users/login  -> { token, user }
export const loginUser = async ({ email, password }) => {
  const res = await client.post('/users/login', { email, password });
  return res.data;
};

// GET /api/users/me  -> { _id, username, classification }
export const getMe = async () => {
  const res = await client.get('/users/me');
  return res.data;
};

// ---- Site Owner only ----
export const getUsers = async () => {
  const res = await client.get('/users');
  return res.data;
};

export const updateUser = async (id, data) => {
  const res = await client.put(`/users/${id}`, data);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await client.delete(`/users/${id}`);
  return res.data;
};

export const requestPasswordReset = async (email) => {
  const res = await client.post('/users/forgot-password', { email });
  return res.data;
};

export const resetPassword = async (token, password) => {
  const res = await client.post('/users/reset-password', { token, password });
  return res.data;
};
