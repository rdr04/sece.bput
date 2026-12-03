# Architecture

Next.js App Router / TypeScript modular monolith. Existing frontend features, root document boundaries, routes and assets remain. `backend/` holds server-only policy, identity and HTTP code; `shared/` holds non-secret schemas; `src/services` and `src/lib/supabase` hold browser-safe clients; `supabase/migrations` owns the database. Only health and readiness endpoints exist under /api/v1. No placeholder application APIs.

Supabase Auth owns auth.users, passwords and sessions. profiles.id is the permanent internal UUID referencing auth.users. Student registration text, executive UID and future NFC credentials are separate identifiers. A student retains the same UUID when appointed. No registration/name-only activation and no open signups. Student eligibility must precede institutional identity verification and activation in Phase 02.

No Redis, Kafka or microservices. PostgreSQL transactional functions are the mutation boundary; application writes are currently denied. Jobs use bounded SKIP LOCKED claiming, leases and attempt caps; no external delivery worker runs. Edge Functions configuration exists, but no fake deployed function is claimed. Realtime is not subscribed; no polling.

Dependencies: @supabase/supabase-js, zod, server-only; Supabase CLI dev dependency. htmltojsx removed as obsolete vulnerable one-time tooling. Existing package lock is authoritative. Official references: https://supabase.com/docs/guides/local-development and https://supabase.com/docs/reference/javascript/auth-getuser ; Next.js route/proxy/server-only/instrumentation docs were read from the installed package before changes.

Service-role credentials are not required by these HTTP endpoints and no admin client exists. Future workers need narrowly controlled server-side credentials. Browser identity must be verified via Auth getUser, account status and database permission lookup; merely decoding a JWT or reading localStorage is insufficient. Resource, department and approval guards must supplement coarse permission checks.

Not complete: generated database types require running local DB; full typed query coverage, distributed rate limiting, business idempotency transactions, upload/signing services, full audit mutation APIs, actual Auth, NFC, publishing and delivery. These must not be represented as operational modules.
