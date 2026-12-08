import client from './client';

export const getSection = async (section) => {
  const res = await client.get(`/sections/${section}`);
  return res.data;
};

// fields can be { title }, { description }, or both
export const saveSection = async (section, fields) => {
  const res = await client.put(`/sections/${section}`, fields);
  return res.data;
};

// Removes the custom description only (headings can't be deleted)
export const deleteSection = async (section) => {
  const res = await client.delete(`/sections/${section}`);
  return res.data;
};