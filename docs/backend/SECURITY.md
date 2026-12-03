# Security audit — Phase 00 / 01

Status: local foundation implemented in part; NOT approved for production or Phase 02. Findings below distinguish evidence from unverified exposure. No real accounts, messages, payments or remote migrations were performed.

## Scope and limitations
Inspected repository layout, source routes, configuration, all nine named runtime controllers, CSV contents, public asset inventory, installed dependencies and production browser artifacts. Automated text scanning covers repository text, including the reference tree. Binary images are hashed and inventoried; image metadata/OCR and institutional publication consent have not been exhaustively verified. `dist/` was absent. Next.js 16.4.6 App Router is the actual framework. This directory has no `.git`; tracked files, past commits, remotes, deployed copies, CDN caches and revocation history cannot be verified. No deployment URL or institutional data authority was supplied. Existing `.next/dev` content is a local development artifact and must never be deployed.

## Findings and applied changes
| File / surface | Evidence and vulnerability | Severity | Applied fix / remaining risk |
|---|---|---|---|
| public/runtime/student.js (now src/features/legacy-demo/student.js) | CONFIRMED: any six digits accepted, nonempty password accepted, eligibility and activation decided locally, forged sessionStorage identity, no institutional email verification | Critical if used for production identity | Removed from public; development-only allowlisted route; production workspace requests fail closed. Eligibility condition preserved. Real Auth/activation explicitly deferred. |
| public/runtime/academic.js (now legacy-demo) | CONFIRMED: editable localStorage membership, transfers, audit history and eligibility | High if treated as authority | Development isolation; new database private records deny application writes. Browser data remains fictional and untrusted. |
| public/runtime/software.js (now legacy-demo) | CONFIRMED: simulated administrative writes, CSV import, direct publishing and role capabilities are browser-controlled | Critical if connected to real data | Development isolation; no backend mutation endpoints or default permission grants. Future operations require resource and approval checks. |
| src/features/workspaces/{services,fixtures,preferences}.dev.ts | CONFIRMED: identity/appointments and workspace switching are local simulations, including Faculty/HOD/Council | High if used as authorization | Existing dynamic development route guards retained; production /dev blocked by proxy. These are not backend role enforcement. |
| src/components/RootDocument.tsx | CONFIRMED: conditional rendering alone left onboarding demo code in production client chunks | Medium | Conditional development-only import added; final bundle recheck required. |
| public/samples/2026-BTech-Batch.csv and 2026-Dual-Batch.csv | CONFIRMED fictional: four DEMO-prefixed records, Sample names, registration/name columns only | Informational | Retained exact templates; scanner rejects non-fictional rows. No real records were found requiring quarantine. Historical versions remain unknown. |
| src/features/website/sections/ExecutiveCouncilSection.tsx | Public-facing HOD name and proposed role list | Potential privacy/publication approval risk | Preserved public website; institution must confirm published name/role accuracy and consent. Not classified as a secret credential. |
| legacy student profile URL and HTML sinks | POTENTIAL unsafe URL schemes / stored DOM injection through local edits; no exploit proof executed | Medium | Isolated to development. Before reusing with real data, validate URL schemes and replace unsafe HTML interpolation. |
| public/runtime/bridge.js | CONFIRMED converts source attributes into inline handlers; incompatible with a strict script CSP | Medium defense-in-depth gap | Existing behavior preserved; migrate inline handlers before strict CSP rollout. Baseline CSP is not a complete XSS defense. |
| package-lock.json, htmltojsx dependency | CONFIRMED 14 dependency advisories including 2 critical in obsolete generator dependency tree | High/Critical dependency findings; production reachability not established | Removed htmltojsx and retired destructive one-time generator. npm uninstall reported zero advisories afterward. |
| scripts/migrate.mjs | CONFIRMED regeneration could overwrite maintained UI and restore public demo runtime | Medium | Retired with explicit error; maintained components are authoritative. |
| .env.example / configuration | No actual secrets found by current pattern scan | No confirmed credential incident | Added validated configuration and forbidden public-secret names. Pattern scanning is not proof of absence. |
| Git/history/deployments/cached copies | UNVERIFIED: no .git or deployment access | Unknown | Obtain repository history and deployment inventory; run history scan, inspect past assets and invalidate caches if exposure is found. |
| docs/source-integrity.json vs SECE-Final-UI/academic.js | CONFIRMED verification mismatch | Review required | No reference files were modified during this work; baseline provenance cannot be reconstructed without Git. Do not silently update baseline. |

## Individual runtime classification
| Controller | Classification | Decision |
|---|---|---|
| academic.js | Frontend demo application logic; simulations of server-only eligibility, membership, audit and transfers | Development-only legacy adapter; domain types already exist in features/academic |
| bridge.js | Public presentation/navigation glue | Retained public; inline handler migration outstanding |
| cards.js | Public presentation logic, proposed role labels; no authorization authority | Retained public |
| motion.js | Public animation/presentation logic | Retained public to preserve timing and GSAP interactions |
| software.js | Frontend application logic; simulated privileged business and authorization logic | Development-only; no real operations |
| student-agents.js | Frontend presentation (12-agent construction) | Development-only with student surface; animation preserved |
| student.js | Frontend application, simulated authentication and eligibility logic | Development-only; production authentication not implemented |
| tables.js | Frontend table filtering/sorting/pagination | Development-only with dashboard dependency |
| website.js | Public website presentation/interactions | Retained public; no move merely to imply secrecy |
No runtime module becomes confidential by moving into src. Privileged new modules use server-only imports; database enforcement is mandatory.

## Credential rotation
No confirmed live secret values were identified, so no specific credential can currently be named for rotation. Do not interpret this as historical clearance. If history/deployment scans identify Supabase secret/service-role, database, email, payment, NFC or private signing keys, revoke/rotate through the owning provider, invalidate relevant sessions, review logs and purge old deployment artifacts. Never paste values into reports.

## Zero-trust public policy
Only reviewed public assets may be added to docs/backend/public-assets.json. Approval is a human content/provenance review followed by `node scripts/approve-public-assets.mjs`, not a security bypass. Do not automatically regenerate this manifest in CI. No real CSVs, exports, secrets, backups, source maps or private documents may enter public. Hash approval does not establish image consent or vendor safety. Managed content must later use authorized APIs and storage.

## Changed files and checks
Five controllers relocated to src/features/legacy-demo with unchanged behavior; Runtime URLs updated; development-only route and production proxy added; RootDocument conditional import; guitar event-map typing repaired. New backend config/HTTP/identity/permissions/Council UID/import-policy modules, shared validation, browser Supabase/API clients, migrations, SQL tests, configuration, CI and this documentation. package.json/lockfile, tsconfig, .env.example and .gitignore updated. No redesign or live integrations.

Security check: public hashes + fictional CSV rules + sensitive-extension checks + secret patterns + production browser artifact scan. GitHub Actions additionally runs gitleaks history scan, npm audit, types, lint, tests, local migration/reset/RLS checks and build. Require the CI status in branch protection and Vercel deployment policy; a workflow alone cannot enforce external deployment settings. No automatic remote migration job exists.

See TESTING.md for actual verification and known blockers. Do not deploy the development server or raw repository.
