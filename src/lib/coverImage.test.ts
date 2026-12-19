import { describe, expect, it } from 'vitest';
import { MAX_COVER_BYTES, apiFileUrl, coverFileError } from './coverImage';

describe('coverFileError', () => {
  it('accepts PNG, JPEG and WebP up to 5 MB', () => {
    expect(coverFileError({ type: 'image/png', size: 1000 })).toBeNull();
    expect(coverFileError({ type: 'image/webp', size: MAX_COVER_BYTES })).toBeNull();
  });

  it('refuses other types and large files', () => {
    expect(coverFileError({ type: 'image/svg+xml', size: 10 })).toMatch(/PNG, JPEG or WebP/);
    expect(coverFileError({ type: 'image/jpeg', size: MAX_COVER_BYTES + 1 })).toMatch(/5 MB/);
  });
});

describe('apiFileUrl', () => {
  it('puts API paths on the backend origin', () => {
    expect(apiFileUrl('/v1/files/covers/a.png', 'http://api.test/')).toBe(
      'http://api.test/v1/files/covers/a.png'
    );
  });

  it('keeps full URLs as they are', () => {
    expect(apiFileUrl('https://cdn.test/covers/a.png', 'http://api.test')).toBe(
      'https://cdn.test/covers/a.png'
    );
  });
});
