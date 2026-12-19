/** Image types the backend accepts for article covers */
export const COVER_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
/** Largest cover the backend accepts, in bytes (5 MB) */
export const MAX_COVER_BYTES = 5 * 1024 * 1024;

/** Why a picked file can't be a cover, or null when it can */
export function coverFileError(file: Pick<File, 'type' | 'size'>): string | null {
  if (!(COVER_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Choose a PNG, JPEG or WebP image.';
  }
  if (file.size > MAX_COVER_BYTES) {
    return 'The image must be 5 MB or smaller.';
  }
  return null;
}

/**
 * Turns a file address from the API into one the browser can load. The API
 * returns a full URL when files sit in a public bucket, and otherwise a path
 * such as /v1/files/covers/<id>.webp on the API's own origin.
 */
export function apiFileUrl(
  url: string,
  backendUrl: string = import.meta.env.VITE_BACKEND_URL ?? ''
): string {
  if (!url.startsWith('/')) return url;
  return `${backendUrl.replace(/\/+$/, '')}${url}`;
}
