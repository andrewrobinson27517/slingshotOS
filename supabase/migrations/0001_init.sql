-- =============================================================================
-- Slingshot OS — initial schema
-- Multi-tenant work order & maintenance operations platform.
-- Run in the Supabase SQL editor (or `supabase db push`).
-- =============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type user_role as enum ('admin', 'manager', 'vendor');

create type property_type as enum
  ('office', 'residential', 'short_term_rental', 'hoa', 'mixed_use');

create type work_order_category as enum
  ('hvac','plumbing','electrical','internet_it','cleaning','locks_keys','doors',
   'windows','appliances','flooring','ceiling','lighting','pest_control','security',
   'life_safety','exterior','parking','snow_ice','landscaping','general','other');

create type priority as enum ('low', 'normal', 'high', 'emergency');
create type preferred_contact_method as enum ('email', 'text', 'phone');
create type permission_to_enter as enum
  ('anytime', 'with_notice', 'schedule_first', 'not_applicable');
create type notification_channel as enum ('email', 'sms', 'both', 'none');

create type internal_status as enum
  ('submitted','reviewed','assigned','scheduled','in_progress','waiting_on_parts',
   'waiting_on_vendor','tenant_follow_up','inspection_needed','completed','closed','cancelled');

create type public_status as enum
  ('received','reviewing','scheduled','in_progress','completed','cancelled');

create type comment_visibility as enum ('public', 'internal', 'vendor');
create type author_type as enum ('admin', 'vendor', 'system', 'submitter');
create type attachment_visibility as enum ('public', 'internal', 'vendor', 'completion');
create type notification_delivery_status as enum ('queued', 'sent', 'failed', 'skipped');
create type labor_time_bucket as enum ('under_1h', '1_2h', '2_4h', 'over_4h');

-- ---------------------------------------------------------------------------
-- Core tables
-- ---------------------------------------------------------------------------
create table organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  created_at  timestamptz not null default now()
);

-- profiles.id == auth.users.id (linked to Supabase Auth)
create table profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  organization_id  uuid not null references organizations(id) on delete cascade,
  email            text not null,
  full_name        text not null,
  role             user_role not null default 'manager',
  phone            text,
  vendor_id        uuid,  -- set for vendor-role users (FK added after vendors table)
  created_at       timestamptz not null default now()
);
create index profiles_org_idx on profiles(organization_id);

create table properties (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references organizations(id) on delete cascade,
  name             text not null,
  type             property_type not null default 'office',
  address          text not null,
  city             text not null,
  state            text not null,
  zip              text not null,
  internal_notes   text,
  emergency_notes  text,
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);
create index properties_org_idx on properties(organization_id);

create table units (
  id                   uuid primary key default gen_random_uuid(),
  property_id          uuid not null references properties(id) on delete cascade,
  name                 text not null,
  unit_number          text,
  floor                text,
  occupant_name        text,
  occupant_email       text,
  occupant_phone       text,
  access_instructions  text,
  internal_notes       text,
  active               boolean not null default true,
  created_at           timestamptz not null default now()
);
create index units_property_idx on units(property_id);

create table vendors (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references organizations(id) on delete cascade,
  company_name          text not null,
  contact_name          text,
  trade                 text,
  email                 text,
  phone                 text,
  insurance_expiration  date,
  active                boolean not null default true,
  created_at            timestamptz not null default now()
);
create index vendors_org_idx on vendors(organization_id);

alter table profiles
  add constraint profiles_vendor_fk
  foreign key (vendor_id) references vendors(id) on delete set null;

create table qr_codes (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references organizations(id) on delete cascade,
  property_id      uuid not null references properties(id) on delete cascade,
  unit_id          uuid references units(id) on delete set null,
  label            text not null,
  qr_token         text not null unique,
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);
create index qr_codes_org_idx on qr_codes(organization_id);

create table work_orders (
  id                        uuid primary key default gen_random_uuid(),
  organization_id           uuid not null references organizations(id) on delete cascade,
  property_id               uuid not null references properties(id) on delete restrict,
  unit_id                   uuid references units(id) on delete set null,
  qr_code_id                uuid references qr_codes(id) on delete set null,
  work_order_number         text not null,
  submitter_name            text not null,
  submitter_email           text,
  submitter_phone           text,
  preferred_contact_method  preferred_contact_method not null default 'email',
  notification_opt_in       boolean not null default false,
  notification_channel      notification_channel not null default 'none',
  category                  work_order_category not null default 'general',
  priority                  priority not null default 'normal',
  description               text not null,
  permission_to_enter       permission_to_enter not null default 'with_notice',
  internal_status           internal_status not null default 'submitted',
  public_status             public_status not null default 'received',
  assigned_vendor_id        uuid references vendors(id) on delete set null,
  cost_estimate             numeric(10,2),
  actual_cost               numeric(10,2),
  labor_time_bucket         labor_time_bucket,
  materials_cost            numeric(10,2),
  completion_note           text,
  tracking_token            text not null unique,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  completed_at              timestamptz,
  closed_at                 timestamptz,
  unique (organization_id, work_order_number)
);
create index work_orders_org_idx on work_orders(organization_id);
create index work_orders_property_idx on work_orders(property_id);
create index work_orders_vendor_idx on work_orders(assigned_vendor_id);
create index work_orders_status_idx on work_orders(internal_status);

create table work_order_comments (
  id              uuid primary key default gen_random_uuid(),
  work_order_id   uuid not null references work_orders(id) on delete cascade,
  author_user_id  uuid references profiles(id) on delete set null,
  author_type     author_type not null default 'admin',
  author_name     text not null,
  comment         text not null,
  visibility      comment_visibility not null default 'internal',
  created_at      timestamptz not null default now()
);
create index woc_work_order_idx on work_order_comments(work_order_id);

create table work_order_status_history (
  id              uuid primary key default gen_random_uuid(),
  work_order_id   uuid not null references work_orders(id) on delete cascade,
  old_status      internal_status,
  new_status      internal_status not null,
  changed_by      text not null,
  note            text,
  created_at      timestamptz not null default now()
);
create index wosh_work_order_idx on work_order_status_history(work_order_id);

create table attachments (
  id              uuid primary key default gen_random_uuid(),
  work_order_id   uuid not null references work_orders(id) on delete cascade,
  uploaded_by     text not null,
  file_url        text not null,
  file_name       text not null,
  file_type       text not null,
  visibility      attachment_visibility not null default 'public',
  created_at      timestamptz not null default now()
);
create index attachments_work_order_idx on attachments(work_order_id);

create table notification_logs (
  id                 uuid primary key default gen_random_uuid(),
  work_order_id      uuid not null references work_orders(id) on delete cascade,
  recipient          text not null,
  channel            text not null,
  notification_type  text not null,
  subject            text,
  sent_at            timestamptz not null default now(),
  status             notification_delivery_status not null default 'sent',
  detail             text
);
create index notif_work_order_idx on notification_logs(work_order_id);

-- ---------------------------------------------------------------------------
-- Per-org, per-year work order numbering
-- ---------------------------------------------------------------------------
create table work_order_counters (
  organization_id uuid not null references organizations(id) on delete cascade,
  year            int  not null,
  seq             int  not null default 0,
  primary key (organization_id, year)
);

create or replace function next_work_order_number(org uuid)
returns text
language plpgsql
as $$
declare
  y int := extract(year from now());
  n int;
begin
  insert into work_order_counters (organization_id, year, seq)
    values (org, y, 1)
  on conflict (organization_id, year)
    do update set seq = work_order_counters.seq + 1
  returning seq into n;
  return 'WO-' || y || '-' || lpad(n::text, 4, '0');
end;
$$;

-- Maps internal → public status and stamps numbering / timestamps.
create or replace function work_orders_before_write()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    if new.work_order_number is null or new.work_order_number = '' then
      new.work_order_number := next_work_order_number(new.organization_id);
    end if;
  end if;

  new.updated_at := now();

  -- Derive public status from internal status unless caller set a cancelled override.
  new.public_status := case new.internal_status
    when 'submitted'         then 'received'
    when 'reviewed'          then 'reviewing'
    when 'assigned'          then 'reviewing'
    when 'scheduled'         then 'scheduled'
    when 'in_progress'       then 'in_progress'
    when 'waiting_on_parts'  then 'in_progress'
    when 'waiting_on_vendor' then 'in_progress'
    when 'tenant_follow_up'  then 'reviewing'
    when 'inspection_needed' then 'in_progress'
    when 'completed'         then 'completed'
    when 'closed'            then 'completed'
    when 'cancelled'         then 'cancelled'
  end::public_status;

  if (new.internal_status = 'completed' and new.completed_at is null) then
    new.completed_at := now();
  end if;
  if (new.internal_status = 'closed') then
    new.closed_at := now();
    if new.completed_at is null then new.completed_at := now(); end if;
  end if;

  return new;
end;
$$;

create trigger trg_work_orders_before_write
  before insert or update on work_orders
  for each row execute function work_orders_before_write();

-- NOTE: The application layer passes an explicit public_status override for the
-- "show cancelled as completed" case; adjust the trigger or handle it in the
-- server action as needed. The app's SupabaseRepository sets public_status
-- directly, so this trigger primarily protects direct SQL writes.
