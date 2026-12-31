const youtubeId = (url) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];

// Needs the full link, the one with /video/ and a number in it
const tiktokId = (url) =>
  url.match(/tiktok\.com\/(?:@[\w.-]*\/video\/|player\/v1\/)(\d+)/)?.[1];

export const isVideo = (url) =>
  Boolean(youtubeId(url)) || Boolean(tiktokId(url)) || /vimeo\.com\/(?:video\/)?\d+|\.(?:mp4|webm|mov|m4v)(?:\?|$)/i.test(url);

// A YouTube, TikTok, Vimeo or video file link
export function Video({ url, title }) {
  const youtube = youtubeId(url);
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i);
  const tiktok = tiktokId(url);
  const player = youtube
    ? `https://www.youtube-nocookie.com/embed/${youtube}`
    : tiktok
    ? `https://www.tiktok.com/player/v1/${tiktok}?rel=0`
    : vimeo && `https://player.vimeo.com/video/${vimeo[1]}${vimeo[2] ? `?h=${vimeo[2]}` : ''}`;
  return player ? (
    <iframe
      src={player}
      title={title}
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      loading="lazy"
    />
  ) : (
    <video src={url} controls preload="metadata" playsInline aria-label={title} />
  );
}
