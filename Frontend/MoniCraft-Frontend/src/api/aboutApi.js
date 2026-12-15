import client from './client';

export const getAbout = async () => {
  const res = await client.get('/about');
  return res.data;
};

// fields can be any of { title, subtitle, body, photo }
export const saveAbout = async (fields) => {
  const res = await client.put('/about', fields);
  return res.data;
};
