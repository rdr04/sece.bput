# API conventions

GET /api/v1/health returns 200 success envelope. GET /api/v1/ready checks a minimal PostgreSQL RPC via the Supabase data API with a 3-second timeout; disabled/unreachable backend returns generic 503. It does not test every Storage/Auth subsystem. Both use no-store, generated request IDs and generic errors with no infrastructure diagnostics.

Shared JSON body validation enforces allowed Origin, JSON type and a streamed 64 KiB limit. Origin checks are not authentication. Authentication context verifies bearer tokens remotely and active profile state. Permission guard uses exact database permission names; resource/department/approval checks remain required. No mutation route uses unfinished guards.

Pagination schema bounds limits to 1..100 with UUID cursors; future queries must use stable indexed ordering and ownership filters. Standard errors are {success:false,error:{code,message},meta:{requestId}}. Structured logging allowlists requestId/code/status/durationMs only. Do not log bodies, tokens, OTPs or raw errors.

Before exposing mutations: implement durable per-identity rate limits, CSRF/session strategy, atomic idempotency keys and business+audit+outbox transactions, timeout and retry semantics. No in-memory rate limiter is presented as distributed protection. Health endpoints also require deployment edge rate limits before public rollout.
