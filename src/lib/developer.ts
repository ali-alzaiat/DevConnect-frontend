/**
 * Address of the MCP endpoint: the API's /mcp route. Falls back to the page's
 * own origin when the API is served from the same host (no VITE_BACKEND_URL).
 */
export const getMcpUrl = (backendUrl: string | undefined, pageOrigin: string): string =>
  `${(backendUrl || pageOrigin).replace(/\/+$/, '')}/mcp`;
