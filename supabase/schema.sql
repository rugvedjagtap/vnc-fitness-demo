-- VNC FITNESS: Stage 1 schema. Run in Supabase SQL Editor (Project > SQL Editor).
-- Roles: admin, reception, member. No prices or facilities are seeded.

create extension if not exists pgcrypto;

create type user_role as enum ('admin', 'reception', 'member');
create type pay_status as enum ('paid', 'pending', 'partial', 'refunded');
create type pay_method as enum ('cash', 'upi', 'card', 'bank_transfer', 'other');
create type attend_source as enum ('qr', 'manual');
create type enquiry_status as enum ('new', 'contacted', 'converted', 'closed');

-- Profiles: one row per auth user
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'member',
  full_name text not null,
  phone text,
  email text,
  gender text,
  date_of_birth date,
  emergency_contact text,
  referred_by uuid references profiles(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table trainers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  specialization text,
  bio text,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Plans: price is nullable so it can be left blank and edited later
create table plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_days int not null check (duration_days > 0),
  price numeric(10,2),
  description text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table memberships (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references profiles(id) on delete cascade,
  plan_id uuid references plans(id),
  trainer_id uuid references trainers(id),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index on memberships (member_id, end_date desc);

create table payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references profiles(id) on delete cascade,
  membership_id uuid references memberships(id) on delete set null,
  amount numeric(10,2) not null check (amount >= 0),
  amount_due numeric(10,2),
  status pay_status not null default 'pending',
  method pay_method,
  paid_on date,
  notes text,
  recorded_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table attendance (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references profiles(id) on delete cascade,
  attendance_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  checked_in_at timestamptz not null default now(),
  source attend_source not null,
  marked_by uuid references profiles(id),
  unique (member_id, attendance_date)  -- one check-in per member per day, enforced by DB
);
create index on attendance (attendance_date);

-- Rotating QR tokens. Only a hash is stored; the raw token lives in the QR only.
create table qr_tokens (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index on qr_tokens (expires_at);

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text,
  source text default 'website',
  status enquiry_status not null default 'new',
  created_at timestamptz not null default now()
);

create table workout_schedules (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references profiles(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  title text not null,
  details text,
  created_by uuid references profiles(id)
);

-- Single-row editable gym settings
create table gym_settings (
  id int primary key default 1 check (id = 1),
  gym_name text not null default 'VNC Fitness',
  owner_name text default 'Vijay Navnath Chauhan',
  address text default 'Plot No. 60, Gangotri Banglow, Shravan Sector, Upendra Nagar, CIDCO, Nashik, Maharashtra 422009, India',
  phone text,
  whatsapp text,
  email text,
  instagram_url text default 'https://www.instagram.com/vnc_fitness_unisex_gym/',
  opening_hours text,
  maps_embed_url text
);
insert into gym_settings (id) values (1) on conflict do nothing;

-- Role helpers (security definer avoids RLS recursion on profiles)
create or replace function current_role_name() returns user_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() and is_active $$;

create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce(current_role_name() in ('admin','reception'), false) $$;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce(current_role_name() = 'admin', false) $$;

-- Auto-create a member profile on signup. Role is ALWAYS 'member' here.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', 'New Member'),
          new.email,
          new.raw_user_meta_data->>'phone');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Block members from escalating their own role or status
create or replace function protect_profile_fields() returns trigger
language plpgsql as $$
begin
  if not is_admin() and (new.role is distinct from old.role) then
    raise exception 'Only admins can change roles';
  end if;
  if not is_staff() and (new.is_active is distinct from old.is_active) then
    raise exception 'Only staff can change active status';
  end if;
  return new;
end $$;
create trigger profiles_protect before update on profiles
  for each row execute function protect_profile_fields();

-- Row Level Security
alter table profiles enable row level security;
alter table trainers enable row level security;
alter table plans enable row level security;
alter table memberships enable row level security;
alter table payments enable row level security;
alter table attendance enable row level security;
alter table qr_tokens enable row level security;
alter table enquiries enable row level security;
alter table workout_schedules enable row level security;
alter table gym_settings enable row level security;

-- profiles
create policy "own profile read" on profiles for select using (id = auth.uid() or is_staff());
create policy "own profile update" on profiles for update using (id = auth.uid() or is_admin())
  with check (id = auth.uid() or is_admin());
create policy "staff insert profiles" on profiles for insert with check (is_staff());

-- public read for website content
create policy "public read plans" on plans for select using (is_active or is_staff());
create policy "admin write plans" on plans for all using (is_admin()) with check (is_admin());
create policy "public read trainers" on trainers for select using (is_active or is_staff());
create policy "admin write trainers" on trainers for all using (is_admin()) with check (is_admin());
create policy "public read settings" on gym_settings for select using (true);
create policy "admin write settings" on gym_settings for update using (is_admin()) with check (is_admin());

-- memberships
create policy "member reads own memberships" on memberships for select using (member_id = auth.uid() or is_staff());
create policy "staff write memberships" on memberships for all using (is_staff()) with check (is_staff());

-- payments: admin manages, member reads own
create policy "member reads own payments" on payments for select using (member_id = auth.uid() or is_admin());
create policy "admin write payments" on payments for all using (is_admin()) with check (is_admin());

-- attendance: no direct client inserts for members; QR goes through check_in()
create policy "member reads own attendance" on attendance for select using (member_id = auth.uid() or is_staff());
create policy "staff mark attendance" on attendance for insert with check (is_staff() and source = 'manual');
create policy "admin edit attendance" on attendance for update using (is_admin()) with check (is_admin());
create policy "admin delete attendance" on attendance for delete using (is_admin());

-- qr_tokens: staff create via server; nobody reads from the client
create policy "staff create tokens" on qr_tokens for insert with check (is_staff());

-- enquiries: anyone can submit, staff manage
create policy "public submit enquiry" on enquiries for insert with check (true);
create policy "staff read enquiries" on enquiries for select using (is_staff());
create policy "staff update enquiries" on enquiries for update using (is_staff()) with check (is_staff());
create policy "admin delete enquiries" on enquiries for delete using (is_admin());

-- workouts
create policy "member reads own workouts" on workout_schedules for select using (member_id = auth.uid() or is_staff());
create policy "staff write workouts" on workout_schedules for all using (is_staff()) with check (is_staff());

-- QR check-in: all validation happens here, on the server, as the signed-in member.
create or replace function check_in(raw_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  uid uuid := auth.uid();
  prof profiles%rowtype;
  tok qr_tokens%rowtype;
  active_end date;
  today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'code', 'not_authenticated', 'message', 'Please log in first.');
  end if;

  select * into prof from profiles where id = uid;
  if not found or not prof.is_active or prof.role <> 'member' then
    return jsonb_build_object('ok', false, 'code', 'inactive_account', 'message', 'This account cannot check in.');
  end if;

  select * into tok from qr_tokens
   where token_hash = encode(digest(raw_token, 'sha256'), 'hex');
  if not found then
    return jsonb_build_object('ok', false, 'code', 'invalid_token', 'message', 'Invalid QR code.');
  end if;
  if tok.expires_at < now() then
    return jsonb_build_object('ok', false, 'code', 'expired_token', 'message', 'This QR code has expired. Scan the current one at reception.');
  end if;

  select max(end_date) into active_end from memberships
   where member_id = uid and is_active and start_date <= today and end_date >= today;
  if active_end is null then
    return jsonb_build_object('ok', false, 'code', 'membership_expired', 'message', 'Your membership is not active. Please renew at reception.');
  end if;

  begin
    insert into attendance (member_id, attendance_date, source) values (uid, today, 'qr');
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'already_checked_in', 'message', 'You have already checked in today.');
  end;

  return jsonb_build_object('ok', true, 'code', 'checked_in', 'message', 'Check-in successful. Have a great workout!', 'membership_ends', active_end);
end $$;

revoke all on function check_in(text) from public, anon;
grant execute on function check_in(text) to authenticated;

-- Smart-report views (security_invoker keeps RLS in force)
create or replace view v_expiring_memberships with (security_invoker = true) as
select m.member_id, p.full_name, p.phone, max(m.end_date) as end_date,
       (max(m.end_date) - current_date) as days_left
from memberships m join profiles p on p.id = m.member_id
where m.is_active
group by m.member_id, p.full_name, p.phone
having max(m.end_date) between current_date and current_date + 7;

create or replace view v_inactive_members with (security_invoker = true) as
select p.id as member_id, p.full_name, p.phone,
       max(a.attendance_date) as last_visit,
       (current_date - max(a.attendance_date)) as days_absent
from profiles p
join memberships m on m.member_id = p.id and m.is_active and m.end_date >= current_date
left join attendance a on a.member_id = p.id
where p.role = 'member' and p.is_active
group by p.id, p.full_name, p.phone
having max(a.attendance_date) is null or max(a.attendance_date) <= current_date - 7;

-- After your first signup, promote yourself to admin by running (replace the email):
--   update profiles set role = 'admin' where email = 'you@example.com';
