import client from './client';

export const getHome = async () => {
  const res = await client.get('/home');
  return res.data;
};

// fields can be any of { title, subtitle, professionalTitle }
export const saveHome = async (fields) => {
  const res = await client.put('/home', fields);
  return res.data;
};
