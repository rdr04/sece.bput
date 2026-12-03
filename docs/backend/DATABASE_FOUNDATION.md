# Database foundation

Migration 202611280001 creates profiles, student_eligibility, student_profiles, faculty_profiles, academic_sessions, roles, permissions, role_permissions, user_roles, council_appointments, council_invitations, audit_logs, security_events, app_configurations, feature_flags, outbox_events, background_jobs and member_imports. UUID identity references auth.users; registration is text; timestamps are timestamptz. Constraints enforce uniqueness and bounded job states. Deletion of identity-linked history is restricted, with archived account status; institutional erasure/retention policy must precede real records.

Migration 202611280002 validates Council role/appointment ownership and designation; job completion requires matching unexpired lease token, retries back off and exhausted jobs become dead letters. A crashed final-attempt lease still requires a maintenance sweep; no worker runs yet.

Every application table has RLS. Anonymous users have no private table grants. Authenticated users can select only their own profile; other table operations are closed. Role grants and invitation reads are closed. Audit/security events reject update/delete/truncate. has_permission checks active account, exact permission, role validity and linked appointment validity. No wildcard permissions. Module-level ownership, department and approval decisions are deferred and must fail closed.

Council appointments constrain seats 1..14 and enforce one active seat/member per academic session. Seat distribution per designation requires institutional confirmation. Eight-character executive IDs use approved designation prefix and cryptographic random suffix, plus database uniqueness. IDs are not credentials.

Storage: public-media supports approved images only; private-documents and temporary-imports are private. No browser upload/read policies grant private object access. Public bucket downloads are inherently public: upload only already-approved public content. Other categories stay unprovisioned until module-specific access policies exist.

SQL policy tests are provided but have not executed without Docker. No production migration has run. Types generation must follow successful migration: npm run db:types. Do not claim hand-authored types are database-generated.
