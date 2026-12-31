import client from './client';

// { content, position }
export const getDftd = async () => (await client.get('/dftd')).data;

// Site Owner only. Where the card sits under More work
export const saveDftdPosition = async (position) => (await client.put('/dftd/position', { position })).data;

// Site Owner only
export const saveDftd = async (content) => (await client.put('/dftd', { content })).data.content;
