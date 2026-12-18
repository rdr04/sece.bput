begin;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete restrict,
 status text not null default 'pending' check(status in ('pending','active','suspended','alumni','archived')),
 display_name text not null, department text not null default 'ECE',
 onboarding_status text not null default 'pending' check(onboarding_status in ('pending','in_progress','completed')),
 onboarding_step integer not null default 0 check(onboarding_step >= 0), onboarding_version integer not null default 1,
 onboarding_completed_at timestamptz, preferences jsonb not null default '{}', created_at timestamptz not null default now()
);
create table public.academic_sessions(id uuid primary key default gen_random_uuid(), name text unique not null, starts_on date not null, ends_on date not null check(ends_on > starts_on));
create table public.member_imports(id uuid primary key default gen_random_uuid(), actor_id uuid references public.profiles on delete restrict, object_path text unique not null, checksum text not null, status text not null default 'pending' check(status in ('pending','validated','applied','rejected')), created_at timestamptz not null default now());
create table public.student_eligibility(id uuid primary key default gen_random_uuid(), registration_number text unique not null check(length(registration_number) between 1 and 64), verified_email text unique, full_name text not null, import_id uuid references public.member_imports on delete restrict, status text not null default 'eligible' check(status in ('eligible','claimed','revoked')), claimed_by uuid unique references public.profiles on delete restrict, created_at timestamptz not null default now());
create table public.student_profiles(id uuid primary key references public.profiles on delete restrict, eligibility_id uuid unique not null references public.student_eligibility on delete restrict, academic_session_id uuid references public.academic_sessions, programme text not null check(programme in ('BTECH','DUAL')), created_at timestamptz not null default now());
create table public.faculty_profiles(id uuid primary key references public.profiles on delete restrict, institutional_email text unique not null, created_at timestamptz not null default now());
create table public.roles(id uuid primary key default gen_random_uuid(), code text unique not null, name text not null);
create table public.permissions(id uuid primary key default gen_random_uuid(), code text unique not null check(code ~ '^[a-z]+\.[a-z_]+$'));
create table public.role_permissions(role_id uuid references public.roles on delete restrict, permission_id uuid references public.permissions on delete restrict, primary key(role_id,permission_id));
create table public.council_appointments(id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles on delete restrict, session_id uuid not null references public.academic_sessions on delete restrict, seat integer not null check(seat between 1 and 14), designation text not null check(designation in ('GS','JS','SH','TS','TR','EC','pm','DD')), executive_uid text unique not null check(executive_uid ~ '^(GS|JS|SH|TS|TR|EC|pm|DD)[A-Z0-9]{6}$' and left(executive_uid,2)=designation), starts_at timestamptz not null, ends_at timestamptz not null check(ends_at>starts_at), revoked_at timestamptz, created_at timestamptz not null default now());
create unique index council_active_seat on public.council_appointments(session_id,seat) where revoked_at is null;
create unique index council_active_member on public.council_appointments(session_id,user_id) where revoked_at is null;
create table public.user_roles(id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles on delete restrict, role_id uuid not null references public.roles on delete restrict, appointment_id uuid references public.council_appointments on delete restrict, starts_at timestamptz not null default now(), expires_at timestamptz, revoked_at timestamptz, check(expires_at is null or expires_at>starts_at), unique(user_id,role_id));
create table public.council_invitations(id uuid primary key default gen_random_uuid(), appointment_id uuid unique not null references public.council_appointments on delete restrict, verified_email text not null, token_digest text unique not null, expires_at timestamptz not null, consumed_at timestamptz, revoked_at timestamptz, created_at timestamptz not null default now());
create table public.audit_logs(id uuid primary key default gen_random_uuid(), actor_id uuid references public.profiles on delete restrict, actor_role text, action text not null, resource_type text not null, resource_id text, previous_state jsonb, updated_state jsonb, request_id uuid not null, result text not null check(result in ('success','failure')), created_at timestamptz not null default now());
create table public.security_events(id uuid primary key default gen_random_uuid(), actor_id uuid references public.profiles on delete restrict, action text not null, request_id uuid not null, result text not null, created_at timestamptz not null default now());
create table public.app_configurations(key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table public.feature_flags(key text primary key, enabled boolean not null default false, updated_at timestamptz not null default now());
create table public.outbox_events(id uuid primary key default gen_random_uuid(), event_type text not null, payload jsonb not null default '{}', idempotency_key text unique not null, created_at timestamptz not null default now(), dispatched_at timestamptz);
create table public.background_jobs(id uuid primary key default gen_random_uuid(), event_id uuid unique references public.outbox_events on delete restrict, kind text not null, payload jsonb not null default '{}', state text not null default 'pending' check(state in ('pending','processing','completed','failed','retry_scheduled','dead_letter')), attempts integer not null default 0 check(attempts>=0), max_attempts integer not null default 5 check(max_attempts between 1 and 10), available_at timestamptz not null default now(), lease_until timestamptz, lease_token uuid, last_error_code text, idempotency_key text unique not null, created_at timestamptz not null default now());
create index job_claim on public.background_jobs(state,available_at);
create index audit_resource on public.audit_logs(resource_type,resource_id,created_at);
create index eligibility_import on public.student_eligibility(import_id);
create index appointment_user on public.council_appointments(user_id);
create index user_roles_user on public.user_roles(user_id);
-- Closed initial API surface: no application writes, including roles and invitations.
do $$ declare t text; begin
 foreach t in array array['profiles','academic_sessions','member_imports','student_eligibility','student_profiles','faculty_profiles','roles','permissions','role_permissions','council_appointments','user_roles','council_invitations','audit_logs','security_events','app_configurations','feature_flags','outbox_events','background_jobs'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 end loop;
end $$;
grant select on public.profiles to authenticated;
create policy own_profile on public.profiles for select to authenticated using(id=(select auth.uid()));
create function public.has_permission(requested text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p join public.user_roles ur on ur.user_id=p.id join public.role_permissions rp on rp.role_id=ur.role_id join public.permissions perm on perm.id=rp.permission_id
 where p.id=auth.uid() and p.status='active' and perm.code=requested and ur.revoked_at is null and ur.starts_at<=now() and (ur.expires_at is null or ur.expires_at>now()) and (ur.appointment_id is null or exists(select 1 from public.council_appointments ca where ca.id=ur.appointment_id and ca.user_id=p.id and ca.revoked_at is null and ca.starts_at<=now() and ca.ends_at>now())));
$$;
revoke all on function public.has_permission(text) from public,anon;
grant execute on function public.has_permission(text) to authenticated;
create function public.foundation_ready() returns boolean language sql stable set search_path='' as $$ select exists(select 1 from pg_catalog.pg_class where oid='public.profiles'::regclass); $$;
revoke all on function public.foundation_ready() from public;
grant execute on function public.foundation_ready() to anon,authenticated;
create function public.reject_audit_mutation() returns trigger language plpgsql set search_path='' as $$ begin raise exception 'Audit history is append-only'; end $$;
create trigger audit_immutable before update or delete or truncate on public.audit_logs for each statement execute function public.reject_audit_mutation();
create trigger security_immutable before update or delete or truncate on public.security_events for each statement execute function public.reject_audit_mutation();
create function public.claim_jobs(batch_size integer default 10) returns setof public.background_jobs language sql security definer set search_path='' as $$
 update public.background_jobs set state='processing', attempts=attempts+1, lease_until=now()+interval '60 seconds',lease_token=gen_random_uuid() where id in (select id from public.background_jobs where attempts<max_attempts and ((state in ('pending','retry_scheduled') and available_at<=now()) or (state='processing' and lease_until<now())) order by available_at for update skip locked limit least(greatest(batch_size,1),25)) returning *;
$$;
revoke all on function public.claim_jobs(integer) from public,anon,authenticated;
grant execute on function public.claim_jobs(integer) to service_role;
-- Private defaults; publishing and upload policies require dedicated future modules.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('public-media','public-media',true,5242880,array['image/png','image/jpeg','image/webp']),
('private-documents','private-documents',false,5242880,array['application/pdf']),
('temporary-imports','temporary-imports',false,5242880,array['text/csv']);
insert into public.roles(code,name) values ('STUDENT','Student'),('FACULTY','Faculty'),('GS','General Secretary'),('JS','Joint Secretary'),('SH','Software Head'),('TS','Technical Secretary'),('TR','Treasurer'),('EC','Event Coordinator'),('pm','Publicity Coordinator'),('DD','Design Coordinator'),('HOD','Head of Department');
insert into public.permissions(code) values ('identity.read_self'),('members.import'),('cms.publish'),('blog.submit'),('blog.approve'),('blog.publish'),('audit.read'),('security.review');
-- No grants until scoped governance workflows are implemented and tested.
commit;
