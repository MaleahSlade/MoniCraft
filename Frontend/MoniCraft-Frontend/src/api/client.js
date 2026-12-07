import axios from 'axios';

//Makes pre-set version of Axios
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});
//Checks for saved token
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
//Handles tokens that run out (This project's backend tokens expire after 2 hrs)
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;