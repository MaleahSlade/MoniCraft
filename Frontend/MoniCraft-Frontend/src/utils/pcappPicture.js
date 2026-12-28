import { isVideo } from '../components/graphic/Media';

// The picture for the PCAPP banner: the one chosen for it, or else one from inside the page
export default function pcappPicture(content) {
  return [
    ...(content.cardImages ?? []),
    content.mainImage,
    ...content.campaign.posts.map((p) => p.image),
  ].find((url) => url && !isVideo(url)) ?? '';
}
