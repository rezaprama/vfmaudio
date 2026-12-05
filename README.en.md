# vfmaudio

**Find audio gear that fits your budget and the way you listen.**

[Open vfmaudio](https://vfmaudio.rezaprama.com) · [Bahasa Indonesia](README.md) / **English** · [Original Kitab Audio](https://docs.google.com/spreadsheets/d/1KXDCrMErS1ZjjJhxjTYqNax1bjWWl4peXv0eaLMlxVc/edit)

[![Checks](https://github.com/rezaprama/vfmaudio/actions/workflows/checks.yml/badge.svg)](https://github.com/rezaprama/vfmaudio/actions/workflows/checks.yml) [![Sync Kitab Audio](https://github.com/rezaprama/vfmaudio/actions/workflows/sync.yml/badge.svg)](https://github.com/rezaprama/vfmaudio/actions/workflows/sync.yml)

vfmaudio turns **Kitab Audio by Fernanda Gunsan** into an explorable buying reference. Describe your budget, product type, connections, and listening needs. The app turns supported requests into visible, editable filters. Every product links to its source row; full reviews and shopping links remain in the author's spreadsheet.

> Budget 1 juta, IEM atau headphone wireless, USB-C dan 3.5 mm, mic untuk Zoom, buat musik.

This asks for IEMs or wireless headphones within Rp1 million, USB-C, 3.5 mm, a microphone for Zoom, and music playback. The interface and parser currently focus on Indonesian, with common English audio terms. Prices are in Indonesian rupiah. This document provides an English introduction; the interface has not been fully translated.

**Different ears, different tastes.** Reviews help narrow the field. Fit, comfort, and the sound you enjoy still deserve a personal listen. You pay for it; you are the one who will hear it.

## Make a useful shortlist

- Describe your needs in Indonesian or use manual filters. Parsing uses inspectable rules without an LLM service. Unsupported requirements are flagged.
- Set a budget and optional accessory reserve. The reserve is your estimate, not a quoted bundle price or proof of compatibility.
- Inspect the evidence. Missing information stays **not recorded**. Strict mode keeps candidates whose recorded facts meet every selected requirement.
- Compare up to three products, share a filter URL, and open the original source row before buying. Visitors do not need an account.

## Read scores in context

Categories remain separate, including open-back and closed-back headphones. Value grades come from the source. Sound scores are compared within the same group. Derived averages require every component to be present and valid.

USB-C charging **does not establish USB audio support**. Connector variants do not establish that one unit supports both connectors. A wireless microphone rating does not establish wired microphone support. Missing information never becomes a feature promise.

The meeting filter uses a minimum microphone grade of A or 7.5/10. The music threshold is adjustable. These are filtering rules, not audiophile certification or independent lab results. Prices are spreadsheet references; confirm current price, variant, warranty, and compatibility with the seller.

## Install the app

vfmaudio is a **Progressive Web App (PWA)**. Open [vfmaudio.rezaprama.com](https://vfmaudio.rezaprama.com) and choose **Pasang vfmaudio** for device instructions.

| Device | Installation |
| --- | --- |
| Android | Chrome: three-dot menu, then Install app or Add to Home screen. |
| iPhone / iPad | Safari: Share, Add to Home Screen, then enable Open as Web App if offered. |
| Laptop / desktop | Chrome or Edge: address-bar installation icon. Supported Safari on Mac: File, Add to Dock. |

Menu names depend on browser language and version. Stored page and catalog copies remain readable offline with their check time visible. Reconnect for fresh data. Installation is through the browser; this project has not published Play Store or App Store listings.

## Data and updates

The spreadsheet is read-only. CSV exports from 20 tabs are normalized into a validated **Cloudflare D1** snapshot. A Cloudflare Worker serves the catalog, so searches do not download Google Sheets each time. Excel could also supply an importer; an Excel file itself is not the website's database server.

**Full imports become due 14 days after the last successful import.** GitHub Actions checks the deadline daily at approximately **00:17 UTC / 07:17 WIB**. Before the deadline, the job exits without calling the importer. Scheduled runs can be delayed; a due import runs on the next check. The app's check time is separate from the author's edit time.

The importer resolves header names and validates identity fields, ambiguity, empty tabs, response limits, and per-tab product-count drops greater than 25%. Every tab must pass before atomic replacement. Failures retain the last good snapshot and expose the reason. Missing optional features remain unknown.

Full reviews and affiliate links are not copied. The catalog retains structured facts and tab/row provenance. vfmaudio is independent and does not claim affiliation with or endorsement by the author of Kitab Audio.

## Development and contribution

Use **Node.js 24**, npm, and Wrangler for the Cloudflare backend.

```sh
npm ci
npm run cf:types
npm test
npm run build
npm run dev
```

Vite proxies `/api` to the local Worker on port 8787. Without a backend, the frontend can use its deployment snapshot with a visible notice. See the [operations guide](docs/OPERATIONS.md) for D1, seed imports, secrets, deployment, and recovery. `npm run sync:seed` updates the local snapshot without modifying the source or production database. Sync refreshes D1 without rebuilding the frontend. Admin tokens remain in server-side secrets.

Use [GitHub Issues](https://github.com/rezaprama/vfmaudio/issues) for bugs. Include the filter URL, request text, expected result, and source row when relevant. Do not include tokens or personal information. Editorial corrections belong with the source author; this project maintains importing and presentation.

Pull requests should explain observable changes and validation. Preserve provenance, unknown values, and category boundaries. Read [AGENTS.md](AGENTS.md), [DESIGN.md](DESIGN.md), and the [verification record](docs/VERIFICATION.md) before changing user flows.

The editorial design uses warm paper, dark ink, and orange. [Anti-slop](https://github.com/miqdadbadjuber/anti-slop) rules apply during design and development. Upstream and license details are in [anti-slop/UPSTREAM.md](anti-slop/UPSTREAM.md).
