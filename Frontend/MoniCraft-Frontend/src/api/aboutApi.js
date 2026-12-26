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

// Resume: null if none has been uploaded
export const getResumeInfo = async () => {
  const res = await client.get('/about/resume/info');
  return res.data;
};

// Site Owner only
export const uploadResume = async (file) => {
  const res = await client.put('/about/resume', file, {
    params: { name: file.name },
    headers: { 'Content-Type': 'application/octet-stream' },
  });
  return res.data;
};

// Site Owner only
export const removeResume = async () => {
  const res = await client.delete('/about/resume');
  return res.data;
};
