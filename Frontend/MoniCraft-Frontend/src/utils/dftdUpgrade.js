import { isVideo } from '../components/graphic/Media';

const PLATFORMS = { tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube' };

// A page saved before videos had one list kept a list for each platform.
// Its videos move to the one list, and its still pictures to Market day.
export default function dftdUpgrade(saved) {
  if (Array.isArray(saved.videos)) return saved;
  const { channels = {}, ...page } = saved;
  const videos = [];
  const pictures = [];
  for (const [key, platform] of Object.entries(PLATFORMS)) {
    for (const item of channels[key] ?? []) {
      if (!item.url) continue;
      if (isVideo(item.url)) videos.push({ ...item, platform, caption: '' });
      else pictures.push(item);
    }
  }
  return {
    ...page,
    videos,
    market: { ...page.market, screenshots: [...page.market.screenshots, ...pictures] },
  };
}
