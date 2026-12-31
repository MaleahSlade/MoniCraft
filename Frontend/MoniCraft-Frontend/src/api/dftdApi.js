import client from './client';

export const getDftd = async () => (await client.get('/dftd')).data.content;

// Site Owner only
export const saveDftd = async (content) => (await client.put('/dftd', { content })).data.content;
