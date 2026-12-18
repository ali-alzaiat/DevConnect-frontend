import { describe, expect, it } from 'vitest';
import { getMcpUrl } from './developer';

describe('getMcpUrl', () => {
  it('uses the API address and drops trailing slashes', () => {
    expect(getMcpUrl('https://api.devconnect.dev/', 'https://app.devconnect.dev')).toBe(
      'https://api.devconnect.dev/mcp'
    );
  });

  it('falls back to the page origin', () => {
    expect(getMcpUrl(undefined, 'http://localhost:5173')).toBe('http://localhost:5173/mcp');
    expect(getMcpUrl('', 'http://localhost:5173')).toBe('http://localhost:5173/mcp');
  });
});
