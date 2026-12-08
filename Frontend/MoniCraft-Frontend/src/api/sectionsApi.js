import client from './client';

export const getSection = async (section) => {
  const res = await client.get(`/sections/${section}`);
  return res.data;
};

export const saveSection = async (section, description) => {
  const res = await client.put(`/sections/${section}`, { description });
  return res.data;
};

export const deleteSection = async (section) => {
  const res = await client.delete(`/sections/${section}`);
  return res.data;
};