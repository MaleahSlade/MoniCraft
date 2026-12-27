import { useEffect, useState } from 'react';
import { getPcapp } from '../api/pcappApi';
import { PCAPP_DEFAULTS } from '../constants/pcappContent';

// The saved PCAPP page, or the starting text if it has never been saved
export default function usePcapp() {
  const [content, setContent] = useState(PCAPP_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    getPcapp()
      .then((saved) => {
        if (!ignore && saved) setContent(saved);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return { content, setContent, loading, failed };
}
