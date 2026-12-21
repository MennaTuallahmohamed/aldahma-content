# Vercel preview deployment — Aldahma Content Studio

This patch is based on the supplied current visual editor commit 7b369939201352a7e4ac1888f3c9b4c7ebbae389. It preserves the frontend design and database content; changes only routing, serverless sessions/concurrency and media uploads.

## Install
Stop the local server. Extract the patch to a folder separate from the current project. Run UPDATE-VERCEL.ps1 from that folder. The script checks the exact source commit and any uncommitted changes to affected files, backs up existing changed files and copies only the patch files. It does not touch storage. Run npm.cmd test and npm.cmd run build.

## Database
In the existing Supabase project's SQL Editor, run deploy/vercel.sql once. It is additive and safe to run again. It adds a revision counter, server-only sessions and rate limits. Existing accounts, draft, published content and uploads stay in place. Do not run the old migration script again. Never copy service keys to the Git repo or to a VITE_* variable. The cloud adapter supports the new sb_secret keys (recommended) and the legacy JWT key. Revoke any exposed legacy key and signing key following official Supabase instructions; change the test creator password before sharing publicly.

## Push
Inspect git status. Add only the patch files: api/dispatch.js, deploy/vercel.sql, server/cloud.mjs, server/store.mjs, server/index.mjs, src/admin/media.js, src/admin/Collections.jsx, test/vercel.test.mjs, vercel.json, README-VERCEL.md. Commit and push to the already created private repository. No personal data, storage or secret keys belong in GitHub.

## Deploy preview
Vercel: import private GitHub repository, framework Vite, build npm run build, output dist. Set server-side environment (Production or Preview as appropriate):
- SUPABASE_URL: project URL
- SUPABASE_SERVICE_ROLE_KEY: new sb_secret key preferred
- DAHMA_SERVERLESS: 1
- DAHMA_SECURE_COOKIE: 1
Do not set VITE_ for private keys. Keep all keys out of chat and screenshots. Vercel Hobby is only for personal/noncommercial use; do not use it as the company's production hosting. A card-free commercial alternative or appropriate plan is needed for production.

## Verify
Open /api/health on the generated domain and expect {"ok":true,"storage":"cloud","serverless":true}. Open /#/admin, log in, change a draft, confirm visitors cannot see it; publish, verify another device sees the change. Upload image/video and verify playback; try image studio and save an edited copy. Check that logout revokes access and reloading still shows published data. Scheduled publishing executes on the first content request after the scheduled time; there is no always-running cron in serverless mode. Automatic physical deletion of unreferenced media is disabled in serverless mode to avoid races; no media is lost, but remove unused files through a reviewed maintenance process. Existing cloud bucket file limit 45 MB. Images up to 12 MB. Direct uploads are short-lived per-file signed URLs, not public API credentials. Actual Supabase and Vercel deployment has not been tested here: automated local and mocked-cloud tests passed; run the online checks above before delivery.
