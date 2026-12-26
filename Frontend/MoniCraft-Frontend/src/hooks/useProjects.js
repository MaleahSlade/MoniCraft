import { useEffect, useState } from 'react';
import { getProjects } from '../api/projectsApi';

export default function useProjects(category) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // don't update state if the page was left before the answer arrived

    getProjects(category)
      .then((data) => {
        if (!ignore) setProjects(data);
      })
      .catch(() => {
        if (!ignore) setError('Could not load projects.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [category]);

  return { projects, setProjects, loading, error };
}