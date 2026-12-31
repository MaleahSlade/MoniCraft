import { isVideo } from '../components/graphic/Media';

// The picture for the card: the one chosen for it, or else one from inside the page
export default function dftdPicture(content) {
  return [
    content.cardImage,
    content.mainImage.url,
    ...content.designs.map((d) => d.url),
    content.market.photo.url,
  ].find((url) => url && !isVideo(url)) ?? '';
}
