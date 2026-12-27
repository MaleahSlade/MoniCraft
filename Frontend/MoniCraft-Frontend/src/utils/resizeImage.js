const isHeicFile = (file) => /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);

// Safari opens iPhone HEIC photos itself. Other browsers need them converted first
async function openPicture(file) {
  try {
    return await createImageBitmap(file);
  } catch (err) {
    if (!isHeicFile(file)) throw err;
    // The converter is large, so it is only downloaded when a HEIC photo needs it
    const { heicTo } = await import('heic-to');
    return createImageBitmap(await heicTo({ blob: file, type: 'image/jpeg', quality: 0.95 }));
  }
}

const MAX_BYTES = 5 * 1024 * 1024; // the same limit as the API

function draw(picture, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function hasTransparency(canvas) {
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) return true;
  }
  return false;
}

const toBlob = (canvas, type) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), type, 0.9)
  );

// Shrink a photo in the browser before upload, so the page stays fast.
// See-through pictures are saved as PNG to stay see-through; the rest as smaller JPEGs
export default async function resizeImage(file, maxSide = 2000) {
  const picture = await openPicture(file);
  let scale = Math.min(1, maxSide / Math.max(picture.width, picture.height));
  let canvas = draw(picture, scale);
  if (!hasTransparency(canvas)) return toBlob(canvas, 'image/jpeg');

  let blob = await toBlob(canvas, 'image/png');
  while (blob.size > MAX_BYTES) {
    scale *= 0.8; // PNGs are bigger, so shrink until it fits
    canvas = draw(picture, scale);
    blob = await toBlob(canvas, 'image/png');
  }
  return blob;
}
