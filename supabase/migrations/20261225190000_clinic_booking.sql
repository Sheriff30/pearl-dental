-- Pearl Dental, a dental clinic, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists clinic;
create extension if not exists btree_gist with schema extensions;
grant usage on schema clinic to anon, authenticated, service_role;

create table clinic.services (
  id text primary key,
  minutes integer not null check (minutes > 0 and minutes % 30 = 0),
  price integer not null check (price >= 0),
  position integer not null
);
insert into clinic.services (id, minutes, price, position) values
  ('checkup', 30, 300, 1), ('cleaning', 60, 750, 2), ('filling', 60, 900, 3), ('root-canal', 90, 2800, 4), ('crown', 60, 3500, 5),
  ('extraction', 30, 600, 6), ('implant', 90, 14000, 7), ('whitening', 60, 3800, 8), ('braces', 30, 400, 9), ('kids', 30, 350, 10);

create table clinic.doctors (
  id text primary key,
  position integer not null
);
insert into clinic.doctors (id, position) values ('omar', 1), ('karim', 2), ('yassin', 3), ('tarek', 4);

create table clinic.doctor_services (
  doctor_id text not null references clinic.doctors (id) on delete cascade,
  service_id text not null references clinic.services (id) on delete cascade,
  primary key (doctor_id, service_id)
);
create index doctor_services_service_id_idx on clinic.doctor_services (service_id);
insert into clinic.doctor_services (doctor_id, service_id) values
  ('omar', 'checkup'), ('omar', 'cleaning'), ('omar', 'crown'), ('omar', 'whitening'),
  ('karim', 'checkup'), ('karim', 'filling'), ('karim', 'root-canal'), ('karim', 'extraction'),
  ('yassin', 'checkup'), ('yassin', 'cleaning'), ('yassin', 'braces'), ('yassin', 'kids'),
  ('tarek', 'checkup'), ('tarek', 'crown'), ('tarek', 'extraction'), ('tarek', 'implant');

-- One stretch of work a day, in Cairo time. No row: the doctor is off. 0 is Sunday.
create table clinic.working_hours (
  doctor_id text not null references clinic.doctors (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens time not null,
  closes time not null,
  primary key (doctor_id, weekday),
  check (closes > opens and extract(minute from opens) in (0, 30) and extract(minute from closes) in (0, 30))
);
insert into clinic.working_hours (doctor_id, weekday, opens, closes)
select d, w, o::time, c::time from (values
  ('omar', '{6,0,2,4}'::int[], '14:00', '21:00'), ('karim', '{6,0,1,2,3}', '12:00', '19:00'),
  ('yassin', '{0,1,3,4}', '13:00', '20:00'), ('tarek', '{6,1,3,4}', '16:00', '22:00')
) as h (d, days, o, c), unnest(days) as w;

create table clinic.days_off (
  doctor_id text not null references clinic.doctors (id) on delete cascade,
  day date not null,
  primary key (doctor_id, day)
);

create table clinic.staff (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table clinic.appointments (
  id uuid primary key,
  number bigint generated always as identity (start with 101) unique,
  -- Null for someone who booked without an account.
  user_id uuid references auth.users (id) on delete set null,
  doctor_id text not null references clinic.doctors (id),
  service_id text not null references clinic.services (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  note text not null default '' check (char_length(note) <= 500),
  -- Where it hurts, in the dentists' own numbering (FDI).
  tooth smallint check (tooth is null or (tooth / 10 between 1 and 4 and tooth % 10 between 1 and 8)),
  price integer not null,
  status text not null default 'booked' check (status in ('booked', 'confirmed', 'done', 'missed', 'cancelled')),
  created_at timestamptz not null default now(),
  -- The rule no race can get past: one doctor, one patient at a time.
  constraint one_patient_at_a_time exclude using gist (
    doctor_id extensions.gist_text_ops with =, tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelled')
);
create index appointments_user_id_idx on clinic.appointments (user_id, starts_at desc);
create index appointments_starts_at_idx on clinic.appointments (starts_at);
create index appointments_phone_idx on clinic.appointments (phone, starts_at);
create index appointments_service_id_idx on clinic.appointments (service_id);
create index appointments_created_at_idx on clinic.appointments (created_at);

alter table clinic.services enable row level security;
alter table clinic.doctors enable row level security;
alter table clinic.doctor_services enable row level security;
alter table clinic.working_hours enable row level security;
alter table clinic.days_off enable row level security;
alter table clinic.staff enable row level security;
alter table clinic.appointments enable row level security;

create function clinic.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from clinic.staff s where s.user_id = (select auth.uid()));
$$;

grant select on clinic.services, clinic.doctors, clinic.doctor_services, clinic.working_hours to anon, authenticated;
grant select on clinic.days_off, clinic.staff, clinic.appointments to authenticated;
create policy "Anyone can see the services" on clinic.services for select to anon, authenticated using (true);
create policy "Anyone can see the doctors" on clinic.doctors for select to anon, authenticated using (true);
create policy "Anyone can see who does what" on clinic.doctor_services for select to anon, authenticated using (true);
create policy "Anyone can see the hours" on clinic.working_hours for select to anon, authenticated using (true);
create policy "Staff see days off" on clinic.days_off for select to authenticated using ((select clinic.is_staff()));
create policy "Staff see that they are staff" on clinic.staff for select to authenticated using (user_id = (select auth.uid()));
create policy "Patients see their own, staff see all" on clinic.appointments for select to authenticated
  using (user_id = (select auth.uid()) or (select clinic.is_staff()));

-- Every start a doctor could still take, for one service. Tells nobody who the others are.
create function clinic.free_slots(service text, day_from date, day_to date) returns table (doctor_id text, starts_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select h.doctor_id, slot.starts_at
  from clinic.services s
  join clinic.doctor_services ds on ds.service_id = s.id
  join clinic.working_hours h on h.doctor_id = ds.doctor_id
  cross join lateral generate_series(day_from, least(day_to, day_from + 31), interval '1 day') as d (day)
  cross join lateral generate_series(d.day::date + h.opens, d.day::date + h.closes - make_interval(mins => s.minutes), interval '30 minutes') as l (local)
  cross join lateral (select l.local at time zone 'Africa/Cairo' as starts_at) slot
  where s.id = service
    and extract(dow from d.day) = h.weekday
    and slot.starts_at > now() + interval '1 hour'
    and slot.starts_at < now() + interval '60 days'
    and not exists (select 1 from clinic.days_off o where o.doctor_id = h.doctor_id and o.day = d.day::date)
    and not exists (
      select 1 from clinic.appointments a
      where a.doctor_id = h.doctor_id and a.status <> 'cancelled'
        and tstzrange(a.starts_at, a.ends_at) && tstzrange(slot.starts_at, slot.starts_at + make_interval(mins => s.minutes))
    )
  order by 2, 1;
$$;

create function clinic.is_free(service text, doctor text, at timestamptz) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from clinic.free_slots(service, (at at time zone 'Africa/Cairo')::date, (at at time zone 'Africa/Cairo')::date) f
    where f.doctor_id = doctor and f.starts_at = at
  );
$$;

-- The only way to book. The price, the length and whether the time is free are decided here, never in the browser.
create function clinic.book(
  appointment_id uuid, service text, doctor text, at timestamptz, name text, phone text, note text default '', tooth smallint default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  buyer uuid := auth.uid();
  digits text := regexp_replace(coalesce(book.phone, ''), '[^0-9+]', '', 'g');
  made clinic.appointments;
begin
  -- Sending the same request twice answers with the appointment already made.
  perform pg_advisory_xact_lock(hashtextextended(appointment_id::text, 0));
  select * into made from clinic.appointments a where a.id = appointment_id;
  if made.id is not null then
    if made.user_id is distinct from buyer then raise exception 'unknown' using errcode = '42501'; end if;
    return jsonb_build_object('id', made.id, 'number', made.number);
  end if;

  -- One at a time per phone, so a burst can't slip past the limit.
  perform pg_advisory_xact_lock(hashtextextended(digits, 1));
  if (select count(*) from clinic.appointments a where a.phone = digits and a.status in ('booked', 'confirmed') and a.starts_at > now()) >= 3 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  if (select count(*) from clinic.appointments a where a.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'busy' using errcode = 'P0001';
  end if;
  if not clinic.is_free(service, doctor, at) then
    raise exception 'taken' using errcode = 'P0001';
  end if;

  insert into clinic.appointments (id, user_id, doctor_id, service_id, starts_at, ends_at, name, phone, note, tooth, price)
  select appointment_id, buyer, doctor, s.id, at, at + make_interval(mins => s.minutes), trim(book.name), digits, trim(coalesce(book.note, '')), book.tooth, s.price
  from clinic.services s where s.id = service
  returning * into made;
  return jsonb_build_object('id', made.id, 'number', made.number);
exception when exclusion_violation then
  raise exception 'taken' using errcode = 'P0001';
end;
$$;

-- What someone booked before signing in becomes theirs. Knowing the random id is the proof.
create function clinic.claim(ids uuid[]) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  claimed integer;
begin
  if auth.uid() is null or cardinality(ids) > 20 then raise exception 'unknown' using errcode = '42501'; end if;
  update clinic.appointments a set user_id = auth.uid() where a.id = any (ids) and a.user_id is null;
  get diagnostics claimed = row_count;
  return claimed;
end;
$$;

-- Patients change their own up to two hours before; the clinic can always.
create function clinic.changeable(appointment_id uuid) returns clinic.appointments
language plpgsql stable security definer set search_path = '' as $$
declare
  found_one clinic.appointments;
begin
  select * into found_one from clinic.appointments a where a.id = appointment_id;
  if clinic.is_staff() and found_one.id is not null then return found_one; end if;
  if found_one.id is null or auth.uid() is null or found_one.user_id is distinct from auth.uid() then
    raise exception 'unknown' using errcode = '42501';
  end if;
  if found_one.status not in ('booked', 'confirmed') or found_one.starts_at < now() + interval '2 hours' then
    raise exception 'too_late' using errcode = 'P0001';
  end if;
  return found_one;
end;
$$;

create function clinic.cancel(appointment_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform clinic.changeable(appointment_id);
  update clinic.appointments set status = 'cancelled' where id = appointment_id;
end;
$$;

create function clinic.move(appointment_id uuid, doctor text, at timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
declare
  old clinic.appointments := clinic.changeable(appointment_id);
begin
  if old.status not in ('booked', 'confirmed') then raise exception 'too_late' using errcode = 'P0001'; end if;
  -- Out of its own way first: moving by half an hour overlaps where it was.
  update clinic.appointments set status = 'cancelled' where id = old.id;
  if not clinic.is_free(old.service_id, doctor, at) then raise exception 'taken' using errcode = 'P0001'; end if;
  update clinic.appointments set status = 'booked', doctor_id = doctor, starts_at = at, ends_at = at + (old.ends_at - old.starts_at) where id = old.id;
exception when exclusion_violation then
  raise exception 'taken' using errcode = 'P0001';
end;
$$;

create function clinic.set_status(appointment_id uuid, next_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not clinic.is_staff() then raise exception 'unknown' using errcode = '42501'; end if;
  update clinic.appointments set status = next_status where id = appointment_id;
exception when exclusion_violation then
  raise exception 'taken' using errcode = 'P0001';
end;
$$;

-- No times: a day off every week.
create function clinic.set_hours(doctor text, day_of_week smallint, opens_at time default null, closes_at time default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not clinic.is_staff() then raise exception 'unknown' using errcode = '42501'; end if;
  if opens_at is null or closes_at is null then
    delete from clinic.working_hours h where h.doctor_id = doctor and h.weekday = day_of_week;
  else
    insert into clinic.working_hours as h (doctor_id, weekday, opens, closes) values (doctor, day_of_week, opens_at, closes_at)
    on conflict (doctor_id, weekday) do update set opens = excluded.opens, closes = excluded.closes;
  end if;
end;
$$;

create function clinic.set_day_off(doctor text, off_day date, is_off boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not clinic.is_staff() then raise exception 'unknown' using errcode = '42501'; end if;
  if is_off then insert into clinic.days_off (doctor_id, day) values (doctor, off_day) on conflict do nothing;
  else delete from clinic.days_off d where d.doctor_id = doctor and d.day = off_day; end if;
end;
$$;

revoke execute on all functions in schema clinic from public;
grant execute on function clinic.free_slots, clinic.book to anon, authenticated;
grant execute on function clinic.is_staff, clinic.claim, clinic.cancel, clinic.move, clinic.set_status, clinic.set_hours, clinic.set_day_off to authenticated;
