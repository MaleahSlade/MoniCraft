import client from './client';

export const getPcapp = async () => (await client.get('/pcapp')).data.content;

// Site Owner only
export const savePcapp = async (content) => (await client.put('/pcapp', { content })).data.content;
