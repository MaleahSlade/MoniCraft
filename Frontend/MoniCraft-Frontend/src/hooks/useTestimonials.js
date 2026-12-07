import { useEffect, useState } from 'react';
import { getTestimonials } from '../api/testimonialsApi';

export default function useTestimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    getTestimonials()
      .then((data) => {
        if (!ignore) setTestimonials(data);
      })
      .catch(() => {
        if (!ignore) setError('Could not load testimonials.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return { testimonials, loading, error };
}