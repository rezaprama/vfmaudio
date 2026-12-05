import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextSyncAt, syncIsDue, SYNC_STALE_AFTER_MS } from '../src/lib/syncPolicy';
import { runSync } from '../scripts/run-sync';

const now = Date.parse('2026-12-05T01:00:00Z');
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
const status = (last: string | null) => json({ state: { last_success_at: last } });
const receipt = { changed: true, count: 736, checkedAt: '2026-12-05T01:00:00Z' };
function fakeFetch(responses: (Response | Error)[]) {
  const calls: { url: string; method: string; authorization: string | null }[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    calls.push({ url: String(input), method: init?.method ?? 'GET', authorization: new Headers(init?.headers).get('Authorization') });
    const response = responses.shift();
    if (response instanceof Error) throw response;
    if (!response) throw new Error('Unexpected test request.');
    return response;
  };
  return { fetcher, calls };
}

describe('14-day sync policy', () => {
  afterEach(() => vi.unstubAllEnvs());
  it.each([
    ['2026-11-25T04:00:00Z', '2026-12-09T04:00:00.000Z'],
    ['2026-12-25T04:00:00Z', '2027-01-08T04:00:00.000Z'],
    ['2028-02-20T04:00:00Z', '2028-03-05T04:00:00.000Z'],
  ])('keeps a 14-day interval across month/year/leap-day boundaries from %s', (last, next) => expect(nextSyncAt(last)).toBe(next));
  it('runs at exactly 14 elapsed days, never one millisecond early', () => {
    const last = '2026-11-21T01:00:00Z';
    expect(syncIsDue(last, now - 1)).toBe(false); expect(syncIsDue(last, now)).toBe(true);
  });
  it('does not mark normally scheduled data stale after one day', () => expect(SYNC_STALE_AFTER_MS).toBe(16 * 24 * 60 * 60 * 1000));
  it('only reads status before the deadline and never calls the importer', async () => {
    const mock = fakeFetch([status('2026-12-04T01:00:00Z')]);
    expect((await runSync({ ...mock, now })).synced).toBe(false);
    expect(mock.calls).toHaveLength(1); expect(mock.calls[0].authorization).toBeNull();
  });
  it('runs when due and carries authentication only on the importer request', async () => {
    vi.stubEnv('VFMAUDIO_SYNC_TOKEN', 'test-secret');
    const mock = fakeFetch([status('2026-11-21T01:00:00Z'), json(receipt)]);
    expect((await runSync({ ...mock, now })).synced).toBe(true);
    expect(mock.calls.map(call => call.method)).toEqual(['GET', 'POST']);
    expect(mock.calls[0].authorization).toBeNull(); expect(mock.calls[1].authorization).toBe('Bearer test-secret');
  });
  it('allows a deliberate manual repair before the deadline', async () => {
    vi.stubEnv('VFMAUDIO_SYNC_TOKEN', 'test-secret');
    const mock = fakeFetch([status('2026-12-04T01:00:00Z'), json(receipt)]);
    expect((await runSync({ ...mock, now, force: true })).synced).toBe(true);
  });
  it('reports a schema problem directly, without useless retries', async () => {
    vi.stubEnv('VFMAUDIO_SYNC_TOKEN', 'test-secret');
    const mock = fakeFetch([status(null), json({ detail: 'Struktur Dongle DAC ambigu: lebih dari satu kolom mic.', retryable: false }, 502)]);
    await expect(runSync({ ...mock, now })).rejects.toThrow('Struktur Dongle DAC ambigu');
    expect(mock.calls).toHaveLength(2);
  });
  it('retries a transient upstream failure and accepts only a valid final receipt', async () => {
    vi.stubEnv('VFMAUDIO_SYNC_TOKEN', 'test-secret');
    const mock = fakeFetch([status(null), json({ detail: 'Sumber HTTP 503', retryable: true }, 502), json(receipt)]);
    const pause = vi.fn(async () => {});
    expect((await runSync({ ...mock, now, pause })).synced).toBe(true);
    expect(pause).toHaveBeenCalledWith(5000); expect(mock.calls).toHaveLength(3);
  });
  it('stops after three transient failures', async () => {
    const mock = fakeFetch([new TypeError('network'), new TypeError('network'), new TypeError('network')]);
    await expect(runSync({ ...mock, now, pause: async () => {} })).rejects.toThrow('Koneksi');
    expect(mock.calls).toHaveLength(3);
  });
  it('does not retry bad credentials or count an error as a successful receipt', async () => {
    vi.stubEnv('VFMAUDIO_SYNC_TOKEN', 'test-secret');
    const mock = fakeFetch([status(null), json({ error: 'Akses ditolak.' }, 401)]);
    await expect(runSync({ ...mock, now })).rejects.toThrow('HTTP 401'); expect(mock.calls).toHaveLength(2);
    const missing = fakeFetch([status(null), json({ changed: false, count: 736 })]);
    await expect(runSync({ ...missing, now })).rejects.toThrow('bukti sinkronisasi');
  });
  it('rejects malformed or future schedule timestamps instead of claiming a skip succeeded', async () => {
    const bad = fakeFetch([json({ state: {} })]);
    await expect(runSync({ ...bad, now })).rejects.toThrow('Status jadwal');
    const future = fakeFetch([status('2027-01-01T00:00:00Z')]);
    await expect(runSync({ ...future, now })).rejects.toThrow('masa depan');
  });
});
