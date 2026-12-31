import { useEffect, useState } from 'react';
import { getDftd } from '../api/dftdApi';
import { DFTD_DEFAULTS } from '../constants/dftdContent';
import dftdUpgrade from '../utils/dftdUpgrade';

// The saved Designs From the Desk page, or the starting text if it has never been saved
export default function useDftd() {
  const [content, setContent] = useState(DFTD_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    getDftd()
      .then((saved) => {
        if (!ignore && saved) setContent(dftdUpgrade(saved));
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
