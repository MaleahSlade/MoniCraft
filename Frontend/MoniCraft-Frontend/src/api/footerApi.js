import client from './client';

export const getFooter = async () => {
  const res = await client.get('/footer');
  return res.data;
};

export const saveFooter = async (fields) => {
  const res = await client.put('/footer', fields);
  return res.data;
};