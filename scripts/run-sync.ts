import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { nextSyncAt, syncIsDue } from '../src/lib/syncPolicy.ts';

export const SYNC_ORIGIN = 'https://vfmaudio.rezaprama.com';
type Fetch = typeof fetch;
interface Receipt { changed: boolean; count: number; checkedAt: string }
interface Status { state: { last_success_at: string | null } | null }

export class SyncRequestError extends Error {
  readonly retryable: boolean;
  constructor(message: string, retryable: boolean) { super(message); this.retryable = retryable; }
}

export async function requestJson(path: string, token?: string, fetcher: Fetch = fetch): Promise<unknown> {
  let response: Response;
  try {
    response = await fetcher(new URL(path, SYNC_ORIGIN), {
      method: token ? 'POST' : 'GET', redirect: 'error',
      headers: { Accept: 'application/json', 'User-Agent': 'vfmaudio-sync/1.0 (+https://github.com/rezaprama/vfmaudio)', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(token ? 240_000 : 30_000),
    });
  } catch {
    throw new SyncRequestError('Koneksi ke vfmaudio terputus atau melewati batas waktu.', true);
  }
  const raw = (await response.text()).slice(0, 65_536);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { body = null; }
  if (!response.ok) {
    const data = body && typeof body === 'object' ? body as Record<string, unknown> : {};
    const detail = String(data.detail ?? data.error ?? `Respons HTTP ${response.status} tidak berisi JSON.`).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 500);
    const retryable = typeof data.retryable === 'boolean' ? data.retryable : [408, 429, 500, 502, 503, 504].includes(response.status);
    throw new SyncRequestError(`HTTP ${response.status}: ${detail}`, retryable);
  }
  if (!body || typeof body !== 'object') throw new SyncRequestError('Respons vfmaudio bukan JSON yang valid.', false);
  return body;
}

export function validReceipt(value: unknown): value is Receipt {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Receipt>;
  return typeof item.changed === 'boolean' && typeof item.count === 'number' && Number.isInteger(item.count) && item.count > 0 && typeof item.checkedAt === 'string' && Number.isFinite(Date.parse(item.checkedAt));
}

export async function runSync({ force = false, fetcher = fetch, now = Date.now(), pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)) } = {}) {
  const retry = async (path: string, token?: string) => {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { return await requestJson(path, token, fetcher); }
      catch (error) {
        if (!(error instanceof SyncRequestError) || !error.retryable || attempt === 3) throw error;
        console.warn(`Gangguan sementara pada percobaan ${attempt}; mencoba lagi.`);
        await pause(attempt * 5_000);
      }
    }
    throw new Error('Permintaan tidak selesai.');
  };
  const data = await retry('/api/status') as Status;
  if (!('state' in data) || (data.state !== null && (typeof data.state !== 'object' || !('last_success_at' in data.state) || (data.state.last_success_at !== null && typeof data.state.last_success_at !== 'string')))) throw new SyncRequestError('Status jadwal tidak valid. Pemeriksaan tidak dianggap berhasil.', false);
  const lastSuccess = data.state?.last_success_at ?? null;
  if (lastSuccess && Date.parse(lastSuccess) > now + 5 * 60 * 1000) throw new SyncRequestError('Waktu sinkronisasi berada di masa depan. Periksa jam server.', false);
  if (!force && !syncIsDue(lastSuccess, now)) return { synced: false as const, nextSyncAt: nextSyncAt(lastSuccess), receipt: null };
  const token = process.env.VFMAUDIO_SYNC_TOKEN;
  if (!token) throw new SyncRequestError('VFMAUDIO_SYNC_TOKEN belum diatur.', false);
  const receipt = await retry('/api/admin/sync', token);
  if (!validReceipt(receipt)) throw new SyncRequestError('Importer tidak memberikan bukti sinkronisasi yang valid.', false);
  return { synced: true as const, nextSyncAt: nextSyncAt(receipt.checkedAt), receipt };
}

async function main() {
  const result = await runSync({ force: process.env.FORCE_SYNC === 'true' });
  if (result.receipt) {
    const receiptPath = process.env.SYNC_RECEIPT_PATH ?? '.cache/sync-result.json';
    await mkdir(dirname(receiptPath), { recursive: true });
    await writeFile(receiptPath, JSON.stringify(result.receipt));
  }
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `synced=${result.synced}\n`);
  const message = result.synced ? `Sinkronisasi berhasil: ${result.receipt.count} produk. Pemeriksaan penuh berikutnya setelah ${result.nextSyncAt}.` : `Belum jatuh tempo. Data terakhir dipertahankan. Sinkronisasi berikutnya setelah ${result.nextSyncAt}.`;
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `## Kitab Audio\n\n${message}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  void main().catch(error => {
    const token = process.env.VFMAUDIO_SYNC_TOKEN;
    let message = error instanceof Error ? error.message : 'Sinkronisasi gagal.';
    if (token) message = message.replaceAll(token, '[REDACTED]');
    console.error(`Sinkronisasi gagal: ${message}`);
    process.exitCode = 1;
  });
}
