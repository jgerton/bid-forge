// @vitest-environment node
import { describe, it, expect } from 'vitest';

describe('Vite configuration', () => {
  it('uses port 5050 for dev server', async () => {
    const { default: config } = await import('../vite.config');
    const resolved = config as { server: { port: number; proxy: Record<string, unknown> } };
    expect(resolved.server.port).toBe(5050);
  });

  it('proxies /api to backend on port 5051', async () => {
    const { default: config } = await import('../vite.config');
    const resolved = config as {
      server: { port: number; proxy: Record<string, { target: string; changeOrigin: boolean }> };
    };
    expect(resolved.server.proxy['/api']).toBeDefined();
    expect(resolved.server.proxy['/api'].target).toBe('http://localhost:5051');
    expect(resolved.server.proxy['/api'].changeOrigin).toBe(true);
  });
});
