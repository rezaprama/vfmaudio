export const SYNC_INTERVAL_DAYS = 14;
export const SYNC_INTERVAL_MS = SYNC_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
export const SYNC_CHECK_CRON = '17 0 * * *';
export const SYNC_STALE_AFTER_MS = (SYNC_INTERVAL_DAYS + 2) * 24 * 60 * 60 * 1000;

export function nextSyncAt(lastSuccessAt: string | null): string | null {
  if (!lastSuccessAt) return null;
  const time = Date.parse(lastSuccessAt);
  if (!Number.isFinite(time)) throw new Error('Waktu sinkronisasi terakhir tidak valid.');
  return new Date(time + SYNC_INTERVAL_MS).toISOString();
}

export function syncIsDue(lastSuccessAt: string | null, now = Date.now()): boolean {
  const next = nextSyncAt(lastSuccessAt);
  return next === null || now >= Date.parse(next);
}
