-- =============================================================================
-- Slingshot OS — Row Level Security
-- Enforces per-organization isolation and vendor scoping for AUTHENTICATED
-- (client-side) access. Public request/tracking flows run server-side with the
-- service-role key, which bypasses RLS after the app authorizes the token.
-- =============================================================================

-- Helper functions (security definer bypasses RLS to read the caller's profile).
create or replace function auth_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from profiles where id = auth.uid()
$$;

create or replace function auth_role()
returns user_role language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function auth_vendor_id()
returns uuid language sql stable security definer set search_path = public as $$
  select vendor_id from profiles where id = auth.uid()
$$;

create or replace function is_staff()
returns boolean language sql stable as $$
  select auth_role() in ('admin', 'manager')
$$;

-- Enable RLS everywhere.
alter table organizations              enable row level security;
alter table profiles                   enable row level security;
alter table properties                 enable row level security;
alter table units                      enable row level security;
alter table vendors                    enable row level security;
alter table qr_codes                   enable row level security;
alter table work_orders                enable row level security;
alter table work_order_comments        enable row level security;
alter table work_order_status_history  enable row level security;
alter table attachments                enable row level security;
alter table notification_logs          enable row level security;

-- --- Organizations ----------------------------------------------------------
create policy org_select on organizations
  for select using (id = auth_org_id());

-- --- Profiles ---------------------------------------------------------------
create policy profiles_select on profiles
  for select using (organization_id = auth_org_id());
create policy profiles_update_self on profiles
  for update using (id = auth.uid());
create policy profiles_admin_write on profiles
  for all using (organization_id = auth_org_id() and auth_role() = 'admin')
  with check (organization_id = auth_org_id());

-- --- Properties -------------------------------------------------------------
create policy properties_select on properties
  for select using (organization_id = auth_org_id());
create policy properties_staff_write on properties
  for all using (organization_id = auth_org_id() and is_staff())
  with check (organization_id = auth_org_id() and is_staff());

-- --- Units ------------------------------------------------------------------
create policy units_select on units
  for select using (
    property_id in (select id from properties where organization_id = auth_org_id())
  );
create policy units_staff_write on units
  for all using (
    is_staff() and
    property_id in (select id from properties where organization_id = auth_org_id())
  )
  with check (
    property_id in (select id from properties where organization_id = auth_org_id())
  );

-- --- Vendors ----------------------------------------------------------------
create policy vendors_select on vendors
  for select using (organization_id = auth_org_id());
create policy vendors_staff_write on vendors
  for all using (organization_id = auth_org_id() and is_staff())
  with check (organization_id = auth_org_id() and is_staff());

-- --- QR codes ---------------------------------------------------------------
create policy qr_select on qr_codes
  for select using (organization_id = auth_org_id());
create policy qr_staff_write on qr_codes
  for all using (organization_id = auth_org_id() and is_staff())
  with check (organization_id = auth_org_id() and is_staff());

-- --- Work orders ------------------------------------------------------------
-- Staff: full access within their org.
create policy wo_staff_all on work_orders
  for all using (organization_id = auth_org_id() and is_staff())
  with check (organization_id = auth_org_id());
-- Vendors: read only the orders assigned to them...
create policy wo_vendor_select on work_orders
  for select using (assigned_vendor_id = auth_vendor_id());
-- ...and update those orders (status / cost fields; enforced further in app).
create policy wo_vendor_update on work_orders
  for update using (assigned_vendor_id = auth_vendor_id())
  with check (assigned_vendor_id = auth_vendor_id());

-- --- Work order comments ----------------------------------------------------
create policy woc_staff_all on work_order_comments
  for all using (
    is_staff() and
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  )
  with check (
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  );
create policy woc_vendor_select on work_order_comments
  for select using (
    visibility <> 'internal' and
    work_order_id in (select id from work_orders where assigned_vendor_id = auth_vendor_id())
  );
create policy woc_vendor_insert on work_order_comments
  for insert with check (
    visibility in ('vendor', 'public') and
    work_order_id in (select id from work_orders where assigned_vendor_id = auth_vendor_id())
  );

-- --- Status history ---------------------------------------------------------
create policy wosh_staff_all on work_order_status_history
  for all using (
    is_staff() and
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  )
  with check (
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  );
create policy wosh_vendor on work_order_status_history
  for select using (
    work_order_id in (select id from work_orders where assigned_vendor_id = auth_vendor_id())
  );
create policy wosh_vendor_insert on work_order_status_history
  for insert with check (
    work_order_id in (select id from work_orders where assigned_vendor_id = auth_vendor_id())
  );

-- --- Attachments ------------------------------------------------------------
create policy att_staff_all on attachments
  for all using (
    is_staff() and
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  )
  with check (
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  );
create policy att_vendor_select on attachments
  for select using (
    visibility <> 'internal' and
    work_order_id in (select id from work_orders where assigned_vendor_id = auth_vendor_id())
  );
create policy att_vendor_insert on attachments
  for insert with check (
    work_order_id in (select id from work_orders where assigned_vendor_id = auth_vendor_id())
  );

-- --- Notification logs ------------------------------------------------------
create policy notif_staff_select on notification_logs
  for select using (
    is_staff() and
    work_order_id in (select id from work_orders where organization_id = auth_org_id())
  );
