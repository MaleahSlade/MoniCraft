import { useEffect } from 'react';
import { getProjects } from './api/projectsApi';
import { getTestimonials } from './api/testimonialsApi';
import { getMe } from './api/usersApi';

function App() {
  useEffect(() => {
    getProjects()
      .then((data) => console.log('projects:', data))
      .catch((err) => console.log('projects ERROR:', err.message));

    getTestimonials()
      .then((data) => console.log('testimonials:', data))
      .catch((err) => console.log('testimonials ERROR:', err.message));

    getMe()
      .then((data) => console.log('me:', data))
      .catch((err) => console.log('me (expected error):', err.response?.data?.message));
  }, []);

  return <h1>MoniCraft</h1>;
}

export default App;
