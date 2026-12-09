# Production release — 2 December 2026

Backend, website and Admin were deployed at the user's request. Mobile app packages were not built or uploaded. No Git commands were used; this release contains the current local source working copies.

## Release and rollback locations

- Server: `195.35.7.10`.
- Release: `/var/www/revive-readings/releases/20261202-rr01/`, containing `backend`, `web` and `admin` siblings.
- Existing service paths remain `/var/www/revive-readings/revive-readings-backend`, `revive-readings` and `revive-readings-admin`; they now link to the corresponding release directories.
- PM2 names remain `revive-readings-backend` (5501) and `revive-readings` (5500). Nginx serves Admin's `build` directory.
- Previous source, builds and env files are preserved at `/var/www/revive-readings/releases/previous-20261202-rr01/`. Retain this rollback copy.
- Uploaded media is preserved at `/var/www/revive-readings/shared/backend-uploads`, linked from both backend releases.
- Private scripts, logs, source manifest, before/after API summaries and verification results are under `/root/rr-production-20261202/`. Do not publish these private artifacts.
- Uploaded archive SHA-256: `22f7c2640cde2e7d8c580965ef3fa543c25e4dda1d92ec44c1c054003c4a659c`. Verified source hashes: Backend 252 files, Web 206 files, Admin 153 files. Local env files, Git metadata, tests, dependencies, generated builds and uploads were excluded from this source archive.

## Production env handling

Existing server env files supplied the production secrets. Development env files were not copied over them; required new infrastructure settings were merged separately.

- Backend explicitly uses production NODE_ENV, application, DB, URL and payment targets. The selected database remains `revivereadings`.
- Existing JWT, refresh-token and live gateway secrets were compared and preserved.
- Debug is OFF and production OTP debug responses are disabled.
- SMS, WhatsApp and email flags explicitly enable the existing configured production channels. No test message was sent.
- Redis PING passed. Production uses isolated prefixes `revivereadings:production` and `revivereadings:production:bullmq` so development workers cannot share its notification queue namespace.
- The notification worker is enabled inside Backend. One active worker was verified; waiting, active, delayed and failed job counts were zero at inspection.
- Web/Admin use the production API; the website URL uses `https://www.revivereadings.com`.
- All three env files have mode 600. Admin public build directories/files use 755/644 respectively.

## Build and switch

Dependencies were installed from the uploaded lockfiles using `npm ci --no-audit --no-fund` in isolated release directories. Backend syntax checks passed. The Next production build compiled and generated 43 static pages. Admin compiled with existing lint warnings. Its compiled production API base was checked before switching.

The first cutover failed its Admin HTTP check because public build files inherited restrictive permissions. The failure handler restored the previous services. Public build permissions were corrected, Nginx user readability was checked, and the second cutover completed successfully. Existing hashed frontend assets were retained for already-open browser tabs. PM2 state was saved. The temporary preview server was stopped afterward.

## Live verification

- Website `/`, `/consultants`, `/expertise`, `/appointments`, `/blogs`, `/reports`, `/robots.txt`, `/sitemap.xml` and `/llms.txt`: HTTP 200.
- Admin `/`, `/login`, `/master/reports` and compiled CSS/JS entrypoints: HTTP 200.
- Non-www redirects to the canonical www host.
- Backend root, API health, consultant/blog/report catalogs, platform settings and appointment plans: HTTP 200.
- Public consultant/blog nested response keys and unpaginated record counts matched captured pre-deployment responses. Reports still return an array of all 18 records without pagination inputs; `page=1&limit=10` returns 10 records plus pagination metadata.
- Wallet requests without authentication return HTTP 401, with and without pagination inputs.
- Public Socket.IO polling handshake succeeded.
- Backend and Web resolved to the new release and remained online. Neither error log was written after its final process start at inspection.
- Production database PING succeeded. No ongoing consultation records were present at preflight inspection.

These checks do not establish real OTP delivery, payment completion, notification delivery, authenticated dashboard actions or consultation media. The exact published old APK was not tested on a device. Old-client source contracts and new pagination passed isolated checks before release; the user's live acceptance pass should exercise both the installed old app and the updated app.

## Authorized XXX customer-name migration

After release, the user explicitly requested the legacy name migration on the live DB. The existing `scripts/maintenance/anonymous-customer-names.js` was previewed and run with `--apply` using production configuration. Its case-insensitive `^xxx` filter matched 208 customer records in `revivereadings.customers`; all 208 were changed to the shared constant `anonymous`.

A private targeted backup of original IDs/names and hashes of the other fields was saved before applying at `/root/rr-production-20261202/migrations/xxx-customer-names-before-1796158673929.ejson` (mode 600). Verification confirmed all selected records now have the expected name, zero XXX-prefix names remain, and every other field's hash is unchanged. A private result summary is beside the backup in `xxx-customer-names-result.json`. No server restart was needed.
