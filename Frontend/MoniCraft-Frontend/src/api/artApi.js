import client from './client';

export const getArt = async () => (await client.get('/art')).data;

// Site Owner only
export const createArt = async (piece) => (await client.post('/art', piece)).data;
export const updateArt = async (id, piece) => (await client.put(`/art/${id}`, piece)).data;
export const deleteArt = async (id) => (await client.delete(`/art/${id}`)).data;
export const saveArtOrder = async (ids) => (await client.put('/art/order', { ids })).data;
export const uploadArtImage = async (blob) =>
  (await client.post('/art/images', blob, { headers: { 'Content-Type': 'application/octet-stream' } })).data;

// Uploaded pictures are saved as /art/images/<id> on the API; other images are full web links
export const artSrc = (image) =>
  image.startsWith('/') ? `${import.meta.env.VITE_API_URL}${image}` : image;
