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

// Shrink a photo in the browser before upload, so the page stays fast
export default async function resizeImage(file, maxSide = 2000) {
  const picture = await openPicture(file);
  const scale = Math.min(1, maxSide / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // see-through areas become white, not black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/jpeg', 0.9)
  );
}
