import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const template = readFileSync('src/pwa/sw-template.js', 'utf8');
function harness() {
  const handlers: Record<string, (event: any) => void> = {};
  const entries = new Map<string, Map<string, Response>>();
  const cache = (name: string) => {
    if (!entries.has(name)) entries.set(name, new Map());
    const store = entries.get(name)!;
    return { match: async (key: string) => store.get(key)?.clone(), put: async (key: string, response: Response) => { store.set(key, response.clone()); }, addAll: vi.fn(async () => {}) };
  };
  const fetcher = vi.fn(async (_request: unknown): Promise<Response> => new Response('network'));
  const claim = vi.fn(async () => {});
  const skipWaiting = vi.fn(async () => {});
  runInNewContext(template.replace('__STATIC_CACHE__', 'vfmaudio-shell-current').replace('__PRECACHE__', JSON.stringify(['/', '/assets/app.js'])), {
    self: { addEventListener: (type: string, fn: (event: any) => void) => { handlers[type] = fn; }, location: { origin: 'https://vfmaudio.rezaprama.com' }, clients: { claim }, skipWaiting },
    caches: { open: async (name: string) => cache(name), keys: async () => [...entries.keys()], delete: async (name: string) => entries.delete(name) },
    fetch: fetcher, URL, Response, Headers,
  });
  async function dispatch(type: string, extra = {}) {
    const pending: Promise<unknown>[] = [];
    let response: Promise<Response> | undefined;
    handlers[type]({ ...extra, waitUntil: (work: Promise<unknown>) => pending.push(work), respondWith: (work: Promise<Response>) => { response = work; } });
    const result = response ? await response : undefined;
    await Promise.all(pending);
    return result;
  }
  const request = (path: string, method = 'GET', mode = 'cors') => ({ url: `https://vfmaudio.rezaprama.com${path}`, method, mode });
  return { cache, entries, fetcher, claim, skipWaiting, dispatch, request };
}

describe('installable app and offline data boundaries', () => {
  it('provides standalone manifest and real PNG icons at declared sizes', () => {
    const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
    expect(manifest.display).toBe('standalone'); expect(manifest.scope).toBe('/');
    expect(manifest.start_url).toBe('/?source=pwa');
    for (const icon of manifest.icons) {
      const bytes = readFileSync(`public${icon.src}`);
      expect(bytes.subarray(1, 4).toString()).toBe('PNG');
      expect(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`).toBe(icon.sizes);
    }
    expect(manifest.icons.some((icon: { purpose: string }) => icon.purpose === 'maskable')).toBe(true);
  });
  it('precaches the shell and keeps activation under user control', async () => {
    const h = harness(); await h.dispatch('install'); expect(h.skipWaiting).not.toHaveBeenCalled();
    await h.dispatch('message', { data: { type: 'SKIP_WAITING' } }); expect(h.skipWaiting).toHaveBeenCalledOnce();
  });
  it('removes only old app shells and preserves catalog and unrelated caches', async () => {
    const h = harness();
    for (const key of ['vfmaudio-shell-old', 'vfmaudio-shell-current', 'vfmaudio-catalog-v1', 'another-app']) h.cache(key);
    await h.dispatch('activate');
    expect([...h.entries.keys()]).toEqual(['vfmaudio-shell-current', 'vfmaudio-catalog-v1', 'another-app']); expect(h.claim).toHaveBeenCalledOnce();
  });
  it('stores a successful live catalog and marks its offline fallback explicitly', async () => {
    const h = harness(); h.fetcher.mockResolvedValueOnce(new Response('{"products":[1]}', { headers: { 'Content-Type': 'application/json', 'Content-Encoding': 'gzip', 'Content-Length': '99' } }));
    const live = await h.dispatch('fetch', { request: h.request('/api/catalog') }); expect(live?.headers.get('X-VFMAUDIO-Cached')).toBeNull();
    h.fetcher.mockRejectedValueOnce(new TypeError('offline'));
    const stored = await h.dispatch('fetch', { request: h.request('/api/catalog') });
    expect(stored?.headers.get('X-VFMAUDIO-Cached')).toBe('1'); expect(stored?.headers.get('Content-Encoding')).toBeNull(); expect(stored?.headers.get('Content-Length')).toBeNull();
    expect(await stored?.json()).toEqual({ products: [1] });
  });
  it('retains last good data on server failure and never caches the failure', async () => {
    const h = harness(); await h.cache('vfmaudio-catalog-v1').put('/api/catalog', new Response('good'));
    h.fetcher.mockResolvedValue(new Response('failure', { status: 502 }));
    expect(await (await h.dispatch('fetch', { request: h.request('/api/catalog') }))?.text()).toBe('good');
    expect(await (await h.cache('vfmaudio-catalog-v1').match('/api/catalog'))?.text()).toBe('good');
  });
  it('returns an explicit error when offline without stored catalog', async () => {
    const h = harness(); h.fetcher.mockRejectedValue(new TypeError('offline'));
    const response = await h.dispatch('fetch', { request: h.request('/api/catalog') }); expect(response?.status).toBe(503);
  });
  it('never intercepts authenticated requests, status, or other origins', async () => {
    const h = harness();
    for (const request of [h.request('/api/admin/sync', 'POST'), h.request('/api/status'), { ...h.request('/api/catalog'), url: 'https://example.com/api/catalog' }]) {
      expect(await h.dispatch('fetch', { request })).toBeUndefined();
    }
    expect(h.fetcher).not.toHaveBeenCalled(); expect(h.entries.size).toBe(0);
  });
  it('serves the stored shell for offline navigation and handles missing shell', async () => {
    const h = harness(); h.fetcher.mockRejectedValue(new TypeError('offline'));
    const event = { request: h.request('/', 'GET', 'navigate') };
    expect((await h.dispatch('fetch', event))?.status).toBe(503);
    await h.cache('vfmaudio-shell-current').put('/', new Response('<main>vfmaudio</main>'));
    expect(await (await h.dispatch('fetch', event))?.text()).toContain('vfmaudio');
  });
});
