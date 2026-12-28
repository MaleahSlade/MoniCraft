import { isVideo } from '../components/graphic/Media';

// The pictures for the PCAPP card: the ones chosen for it, or else ones from inside the page
export default function pcappPictures(content) {
  const usable = (list) => list.filter((url) => url && !isVideo(url)).slice(0, 4);
  const chosen = usable(content.cardImages ?? []);
  return chosen.length > 0
    ? chosen
    : usable([content.mainImage, ...content.campaign.posts.map((p) => p.image)]);
}
