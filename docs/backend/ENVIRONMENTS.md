# Environments

Local: APP_ENV=local, loopback Supabase, synthetic records, Inbucket mail capture, no external notifications. BACKEND_ENABLED=false lets the existing public website run without backend credentials; readiness returns 503. Enable only after local database setup.

Staging: distinct Supabase project and HTTPS frontend, synthetic data only, separate provider test credentials. Production: institution-approved project and HTTPS origin, protected secrets, access reviews, backups and monitoring. Never reuse production URLs or credentials locally. Code rejects local/hosted URL mismatch, but cannot distinguish two hosted projects without operator-controlled deployment environment settings. Register allowed project refs in CI before hosted rollout.

.env.example lists browser URL/publishable key, APP_ENV, APP_BASE_URL, API_BASE_URL, allowed origins and log level. Only NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belong in browser bundles. API_BASE_URL is reserved; the client currently uses same-origin /api/v1. No service-role secret is currently needed. Missing backend-enabled configuration fails startup validation without logging values. Real .env files are Git-ignored. Set hosted configuration in the platform secret store.
