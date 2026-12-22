import client from './client';

// all = true includes drafts (Site Owner only)
const base = (all) => (all ? '/newsletter/all' : '/newsletter');

export const getIssues = async (all) => (await client.get(base(all))).data;
export const getIssue = async (id, all) => (await client.get(`${base(all)}/${id}`)).data;

// Site Owner only
export const createIssue = async (data) => (await client.post('/newsletter', data)).data;
export const updateIssue = async (id, data) => (await client.put(`/newsletter/${id}`, data)).data;
export const deleteIssue = async (id) => (await client.delete(`/newsletter/${id}`)).data;
