# Release verification

Verified **5 December 2026**, Asia/Jakarta. Production: [vfmaudio.rezaprama.com](https://vfmaudio.rezaprama.com). Deployed Worker version: `2c87d269-b82d-4cf3-9d89-a31cc374ff73`. Runtime source commit: `22364b7`. The previous report is preserved in [the November archive](archive/VERIFICATION-2026-11-13.md).

## Import failure and repair

The failed workflow reported HTTP 502 without printing the importer's JSON detail. Production status identified `Struktur Dongle DAC berubah: kolom mic tidak cocok.` The source had inserted **Amp chip**, shifting the positional mapping for sound and microphone fields. Validation preserved the last good snapshot.

The importer now resolves named headers and accepts reordered columns, while rejecting missing identity fields and duplicate ambiguous fields. DAC chip and amplifier chip remain distinct. Missing optional features become unknown. Incomplete score components never produce a partial average.

Full imports become due 14 elapsed days after the last success. A daily status-only check at approximately 07.17 WIB enforces the deadline. Success resets the interval; failure does not. Manual `force=true` is available for deliberate repairs. The UI's old-data threshold is 16 days, and actual errors are shown immediately.

## Executed checks

| Check | Observed result |
| --- | --- |
| Automated tests | **59 passed** across parser/recommendation, source import, schedule/runner, and PWA tests. |
| Source regression | Covers the inserted Amp chip column, reordered columns, missing optional mic, duplicate ambiguous mic, and incomplete score components. |
| Schedule regression | Covers month/year/leap-day boundaries, the exact 14-day threshold, forced repair, status-only skip, retry limits, authentication, malformed status/receipts, and future timestamps. |
| PWA regression | Validates manifest/icon dimensions, explicit update activation, scoped cache cleanup, live catalog storage, marked offline fallback, server-error preservation, missing offline data, and excluded admin/status/cross-origin requests. |
| Live source seed | All 20 tabs imported successfully, producing **736 products**. The title read `Kitab Audio Fernanda Gunsan \| Update 19-11 -26`; this is source text, not a verified edit time. |
| Seed SQL round trip | `python scripts/verify-import.py` passed with 736 products; every SQL statement remained below 100KB. Bootstrap SQL was not applied to production. |
| Build | Generated Cloudflare types, native Node.js 24 runner import, TypeScript, Vite, and service-worker build passed. The service worker precaches 34 resources. |
| Cloudflare | Wrangler dry run and actual custom-domain deployment succeeded with D1 and asset bindings. |
| GitHub CI | [Checks run](https://github.com/rezaprama/vfmaudio/actions/runs/47498297987) passed npm ci, types, all tests, native TypeScript import, build, and Wrangler dry run on Ubuntu/Node.js 24. |
| Actual importer | [Forced repair run](https://github.com/rezaprama/vfmaudio/actions/runs/47498325611) succeeded with 736 products and a real monthly receipt commit. |
| Deadline enforcement | [Ordinary dispatch](https://github.com/rezaprama/vfmaudio/actions/runs/47498589720) succeeded with `Belum jatuh tempo`, skipped the receipt step, and left the import timestamp unchanged. |
| Production D1/API | `/api/catalog` returned HTTP 200, 736 products, and mode `live`. `/api/status` returned `last_error: null`, interval 14, and a next deadline exactly 14 days after success. |
| HTTP behavior | Conditional catalog GET returned 304. Unauthenticated admin POST returned 401. Manifest and service worker returned 200 with correct types; `/sw.js` returned `no-cache, no-store, must-revalidate`. |

The verified success timestamp is `2026-12-05T08:17:32.658Z` (**5 December, 15.17 WIB**). The next deadline is `2026-12-19T08:17:32.658Z` (**19 December, 15.17 WIB**). The next daily check after that deadline is normally **20 December, 07.17 WIB**; GitHub scheduling can delay it.

## Recorded production browser checks

The production browser showed 736 products in 20 categories and the successful import time. The Rp1 million / Zoom / music preset applied its constraints and showed eight candidates with unknown facts still identified. The source section displayed the 14-day policy and the next deadline. The previous full control-family checks remain in the dated November archive; this release specifically rechecked the changed paths below.

| Interaction | Observed result |
| --- | --- |
| Assessment disclosure | Opened and closed “Cara vfmaudio menyusun pilihan”; thresholds and unknown-data explanations remained readable. |
| Installation entry | “Pasang vfmaudio” opened the native dialog. The shortcut and section target exist. |
| Device guides | Desktop instructions appeared initially; Android and iPhone/iPad controls switched to the corresponding instructions and selected states. |
| Offline readiness | The registered service worker caused the visible stored-shell readiness message to appear. No native install prompt was offered by the in-app test browser. |
| Dialog dismissal | Escape and the close button dismissed the dialog. Focus returned to the install entry. |
| Themes | Both light and dark rendered, including the installation dialog. The tab was returned to light. |
| Responsive page | At 320, 375, 768, and 1440px, document/body widths did not exceed the viewport. |
| Responsive dialog | At 320, 375, and 768px, the dialog stayed inside the viewport and scrolled internally. All three device controls measured 44px high. |
| Console | No warning or error entries were observed after these production interactions. |
| Cleanup | Temporary viewport override was reset; the final canonical-domain tab remains available. |

Desktop and mobile-installation screenshots were recorded in ignored `.cache/qa-2026-12-05/`. Offline request handling was exercised by automated service-worker tests; this does not claim a physical phone airplane-mode test.

## Anti-slop Delivery Gate

Mode: during, owner session choice. Direction: editorial audio, recorded in DESIGN.md before the original implementation. ENERGY 2 / RHYTHM 2 / MOTION 1.

### Block 1: Hard Gate, PASS

- R-02 PASS: changed authored product copy contains no em dash; imported fields retain source text.
- R-03 PASS: page widths at 320/375/768/1440px and dialog widths at 320/375/768px fit; new device controls measure 44px high.
- R-17 PASS: production count comes from 736 imported records; source scores and price labels retain provenance.
- R-18 PASS: no testimonials, fictional people, or invented adoption figures.
- R-23 PASS: install icons reuse the existing text wordmark and owner-selected palette for the requested app; no invented mascot or product photograph.
- R-24 PASS: existing anchors remain present; installation shortcut targets the real `pasang` section.
- R-25 PASS: unchanged theme tokens retain measured contrast: muted text 5.70:1 light and 8.22:1 dark; primary-button pairings 6.44:1 light and 7.92:1 dark. New copy uses these tokens.
- R-26 PASS: preset, disclosure, theme, install entry, guide switching, close, and Escape produced visible results; existing control-family checks are archived.
- R-27 PASS: loading/error/empty states remain implemented and previously exercised; offline and missing-cache behavior have regression tests.
- R-28 PASS: no template FAQ was added.
- R-32 PASS: native buttons/dialog/disclosure remain keyboard-operable; Escape dismissal and focus return were observed.
- R-33 PASS: features are authored in source; the build generates a separate service-worker asset without patching UI or CSS.
- R-34 PASS: both complete themes and the new modal were rendered.
- R-35 PASS: build, production deployment, changed-path click-through, and recorded limits are documented above.
- R-36 PASS: no store listing, phone-device test, certification, performance score, or universal audio-quality claim is fabricated.
- R-37 PASS: owner direction and mode are preserved in DESIGN.md and AGENTS.md.
- R-38 PASS: catalog facts come from source rows; missing fields remain unknown.
- R-39 PASS: new controls have native semantics, names, pointer/hover/focus states, and sufficient targets; reduced-motion CSS, document language, title, and zoomable viewport remain present.
- R-40 PASS: text-based UI has no unsized media or new third-party blocking script; fonts are self-hosted; no unmeasured performance figures are reported.

### Block 2: Purpose-Gate, PASS

- R-01 PASS: paper, ink, and orange follow the owner's written direction; no gradient or glow.
- R-04 PASS: Phosphor mobile/download icons describe real install actions; existing functional icons remain.
- R-06 PASS: Instrument Serif and DM Sans retain the documented reference-book identity and dense-control legibility.
- R-07 PASS: no decorative grid or dot background.
- R-08 PASS: external-link arrows retain their navigation purpose; installation controls use explicit words.
- R-09 PASS: evidence states remain factual; no promotional badges were introduced.
- R-10 PASS: no glassmorphism.
- R-12 PASS: modal shadow conveys elevation; catalog and install sections remain flat.
- R-13 PASS: no glow effects.
- R-14 PASS: shared result rows support comparison; installation uses a compact text-and-action section rather than feature cards.
- R-19 PASS: short input feedback and reduced-motion overrides remain; no continuous animation.
- R-22 PASS: no generic illustration.

### Block 3: Liveliness, PASS

- PASS: ENERGY 2 / RHYTHM 2 / MOTION 1 are explicit in DESIGN.md.
- PASS: restrained motion and varying section proportions match those dials.
- PASS: the needs input and ranked result titles remain the main focal points.
- PASS: whitespace separates requests, evidence, methodology, installation, and source status.
- PASS: orange emphasizes the primary action and selected controls.
- PASS: editorial typography, rank numerals, and fine rules repeat the reference-book identity.
- PASS: the original Design Read precedes implementation and remains recorded in DESIGN.md.

### Block 4: Craftsmanship and Quality Locks, PASS

- C-1 / R-31 PASS: DESIGN.md explains type, palette, spacing, rows, install icon reuse, and native-dialog composition.
- C-2 PASS: changed controls have observed results; the browser decides whether a native installation prompt is available.
- C-3 / R-05 PASS: the install section serves the owner's app request and follows the search/reference flow.
- C-4 PASS: both themes, four page widths, three dialog widths, Escape, and cached-data failure cases were checked within the stated limits.
- C-5 PASS: source-backed facts and explicit device-test limits distinguish evidence from claims.
- R-11 PASS: 4px controls and 8px panels retain purposeful radius variation.
- R-15 PASS: actions use concrete labels, including “Pasang vfmaudio” and “Tutup dialog”.
- R-16 PASS: new product copy uses ordinary listening and installation language without generic AI marketing claims.
- R-20 PASS: audio constraints, exact source rows, and the editorial reference identity remain product-specific.
- R-21 PASS: working light/dark choice remains available; final tab returned to light.
- R-29 PASS: warm neutral tokens and one orange accent remain consistent across themes.
- R-30 PASS: the changes do not reproduce a named commercial interface.

## Limits

Installation on physical Android/iOS devices and native browser prompts were not tested. Service-worker offline behavior is covered by automated tests, with production registration observed in the browser. No App Store or Play Store release is claimed. Lighthouse and Core Web Vitals were not measured.

The parser remains rule-based and Indonesian-focused; documentation is available in Indonesian and English. Accessory reserves remain estimates, prices remain source references, and GitHub schedules can be delayed. New or ambiguous source headers can still require a deliberate alias update; retaining the last good data is intentional.
