import { useEffect, useState } from 'react';
import { getPcapp } from '../api/pcappApi';
import { PCAPP_DEFAULTS } from '../constants/pcappContent';

// A page saved before the platform posts and story were added gets the new starting posts.
// Pictures and captions already saved are kept.
function upToDate(saved) {
  if (saved.campaign.account) return saved;
  const start = PCAPP_DEFAULTS.campaign;
  const { account, feedNote, storyDay, story, posts } = start;
  const own = (saved.campaign.posts ?? []).filter((p) => p.image || p.caption);
  return {
    ...saved,
    campaign: { ...saved.campaign, account, feedNote, storyDay, story, posts: [...posts, ...own] },
  };
}

// The saved PCAPP page, or the starting text if it has never been saved
export default function usePcapp() {
  const [content, setContent] = useState(PCAPP_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    getPcapp()
      .then((saved) => {
        if (!ignore && saved) setContent(upToDate(saved));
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
