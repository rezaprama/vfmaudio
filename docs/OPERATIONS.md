# Operations

Canonical origin: `https://vfmaudio.rezaprama.com`. The existing `https://vfmaudio.rezaprama.workers.dev` origin remains available for compatibility. Repository: `rezaprama/vfmaudio`. Default branch: `codex/build-vfmaudio`.

## Local checks and deployment

Use Node.js 24 and npm. Authenticate Wrangler against the account that owns the domain and D1 database before remote operations.

```sh
npm ci
npm run cf:types
npm test
npm run sync:seed
npm run build
npx wrangler deploy --dry-run
npx wrangler deploy
```

`sync:seed` reads the public spreadsheet and writes `public/data/catalog.json` and ignored seed SQL. It does not change production D1. `build` generates the service worker from final asset contents, so changed assets receive a new shell-cache identifier.

Vite development proxies `/api` to `http://127.0.0.1:8787`. To prepare local D1:

```sh
npm run db:local
npm run sync:seed
npx wrangler d1 execute vfmaudio --local --file=.cache/seed.sql
npm run dev:worker
```

Managed Windows devices can block `workerd.exe` through Application Control. Preserve that policy. Frontend snapshot checks remain possible through Vite; verify backend behavior through an authorized Cloudflare deployment.

For a new account or fork, create a separate D1 database, update `wrangler.jsonc`, apply `migrations/0001_catalog.sql`, then seed that new database. Do not replace an existing production database with bootstrap SQL during routine syncs. `python scripts/verify-import.py` verifies seed SQL against the generated snapshot. Configure a domain the account owns before deploying the custom-domain route.

## The 14-day schedule

`src/lib/syncPolicy.ts` measures 14 days from `last_success_at`. The daily GitHub schedule, `17 0 * * *`, reads `/api/status` and checks that deadline. The importer is called only when due, or when an operator deliberately dispatches `force=true`. Month boundaries and leap days do not reset the interval.

The daily gate runs around 07.17 WIB. GitHub can delay scheduled runs; the deadline is not a guaranteed execution time. Success resets the interval even if content is unchanged. Failure does not advance it, allowing the next daily check to retry. Network and upstream transient failures receive at most three attempts with short backoff. Schema and authentication errors fail directly with the actual reason.

The UI marks data old after 16 days, allowing two days beyond the normal interval; a recorded sync error is visible immediately. Check, success, and content-change timestamps never claim to be the author's edit time.

```sh
gh workflow run sync.yml --repo rezaprama/vfmaudio -f force=true
```

Ordinary manual dispatch uses `force=false` and observes the interval. A monthly source-check record is written only after a real successful importer receipt. This maintains meaningful repository activity for GitHub's public-repository schedule policy. Failures do not fabricate successful records. This project does not use Cloudflare cron triggers.

## Credentials and API

Worker secret `SYNC_TOKEN` and Actions secret `VFMAUDIO_SYNC_TOKEN` must match. The browser never receives them. With Wrangler and GitHub CLI authenticated, this rotates both through stdin and runs an authorized import:

```sh
npm run sync:remote
```

The operator script creates its token in memory and allows only the project's two origins. For a fork, change the repository and allowed origins first. Never paste tokens into issues, command arguments, workflow output, or committed files.

| Endpoint | Behavior |
| --- | --- |
| `GET /api/catalog` | Catalog and status, ETag, five-minute response cache. |
| `GET /api/status` | Last check/success/change, next deadline, recent import history. |
| `POST /api/admin/sync` | Bearer token required. Returns a receipt or error detail and retryability. |

Token comparison uses hashes and `timingSafeEqual`. Workflow status and receipts are validated; HTML errors or malformed JSON cannot count as success.

## Source changes and recovery

In December 2026, Dongle DAC gained an **Amp chip** column. Positional mapping then read the wrong microphone column and stopped imports safely. The importer now resolves header names, distinguishes DAC and amplifier chips, rejects duplicate ambiguous fields, and treats missing optional features as unknown.

For a future failure, read Actions and `/api/status`, then inspect the affected tab's CSV headers. Update aliases and regression fixtures in `src/lib/source.ts` and `tests/source.test.ts`. Run tests and `sync:seed` before deployment. Keep identity, ambiguity, empty-tab, and count-drop validation enabled.

D1 stores `current` and `previous` snapshots. Replacement and status/history updates use a batch. Failed refreshes preserve current data. History is capped at 100 entries. Inspect both snapshots and their source times before an explicit rollback; bootstrap SQL is not a routine rollback mechanism.

## Installed app and offline copies

The PWA uses a standalone manifest, 192/512px icons, a maskable icon, and an Apple touch icon. Support depends on browser and OS; there are no store listings. Browser checks do not establish that installation on a physical phone has been tested.

The generated service worker precaches the shell, fonts, icons, manifest, and deployment catalog. `GET /api/catalog` is network-first. Successful responses are cached separately; fallback adds `X-VFMAUDIO-Cached: 1`, and the UI identifies stored data. Dates remain attached. Without a cached live catalog, the frontend can use the deployment snapshot.

The service worker never intercepts admin POSTs, other origins, or `/api/status`. Updates wait for the user's update action or the old tabs to close. Activation removes only obsolete app shell caches and preserves catalog data. `/sw.js` disables HTTP caching. Browser storage may be evicted; offline copies are not permanent backups.

Before release, run automated checks, Wrangler dry run, live API verification, and the four-block anti-slop gate. Record actual browser checks and device limitations in [VERIFICATION.md](VERIFICATION.md).
