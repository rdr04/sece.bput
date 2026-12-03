-- Validate cross-table Council role assignments even through privileged future code.
create function public.validate_role_assignment() returns trigger language plpgsql set search_path='' as $$
declare code text; designation text; owner_id uuid;
begin
 select r.code into code from public.roles r where r.id=new.role_id;
 if code in ('GS','JS','SH','TS','TR','EC','PM','DD') then
  if new.appointment_id is null then raise exception 'Council role requires appointment'; end if;
  select a.designation,a.user_id into designation,owner_id from public.council_appointments a where a.id=new.appointment_id;
  if designation<>code or owner_id<>new.user_id then raise exception 'Appointment does not match role identity'; end if;
 elsif new.appointment_id is not null then raise exception 'Non-Council role cannot reference appointment';
 end if;
 return new;
end $$;
create trigger validate_role before insert or update on public.user_roles for each row execute function public.validate_role_assignment();
create function public.finish_job(job_id uuid, token uuid, succeeded boolean, error_code text default null) returns boolean language plpgsql security definer set search_path='' as $$
declare affected integer;
begin
 update public.background_jobs set state=case when succeeded then 'completed' when attempts>=max_attempts then 'dead_letter' else 'retry_scheduled' end, available_at=now()+make_interval(secs=>least(3600,power(2,attempts)::integer)),lease_until=null,lease_token=null,last_error_code=case when succeeded then null else left(error_code,64) end where id=job_id and lease_token=token and state='processing' and lease_until>now();
 get diagnostics affected=row_count;return affected=1;
end $$;
revoke all on function public.finish_job(uuid,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.finish_job(uuid,uuid,boolean,text) to service_role;
