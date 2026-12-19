/** Side of the square picture sent to the server, in pixels */
export const AVATAR_SIZE = 256;

const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not read the picture'))),
      type,
      quality
    )
  );

/**
 * Crops a picture to its centre square and shrinks it to 256 px WebP (PNG
 * where the browser cannot write WebP), so uploads stay a few KB.
 */
export async function shrinkAvatar(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not read the picture');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_SIZE,
    AVATAR_SIZE
  );
  bitmap.close();
  const webp = await canvasToBlob(canvas, 'image/webp', 0.86);
  return webp.type === 'image/webp' ? webp : canvasToBlob(canvas, 'image/png');
}
