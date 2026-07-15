-- =============================================================================
-- Slingshot OS — seed data for Slingshot Real Estate
-- Run AFTER 0001_init.sql. Profiles are created separately (see README) because
-- they must be linked to Supabase Auth users.
-- =============================================================================

insert into organizations (id, name, slug) values
  ('11111111-1111-1111-1111-111111111111', 'Slingshot Real Estate', 'slingshot');

-- Properties -----------------------------------------------------------------
insert into properties (id, organization_id, name, type, address, city, state, zip, emergency_notes) values
  ('a0000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','The Hub on 3rd','mixed_use','300 3rd Ave SW','Rochester','MN','55902','After-hours: (507) 555-0911. Water shutoff mechanical room B1.'),
  ('a0000000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','Rochester Executive Suites — 3265','office','3265 Commerce Dr NW','Rochester','MN','55901','Fire panel in north stairwell.'),
  ('a0000000-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','Rochester Executive Suites — 3269','office','3269 Commerce Dr NW','Rochester','MN','55901',null),
  ('a0000000-0000-0000-0000-000000000004','11111111-1111-1111-1111-111111111111','816 E Center Street','residential','816 E Center St','Rochester','MN','55904','Gas shutoff on east exterior wall.'),
  ('a0000000-0000-0000-0000-000000000005','11111111-1111-1111-1111-111111111111','826 E Center Street','residential','826 E Center St','Rochester','MN','55904',null),
  ('a0000000-0000-0000-0000-000000000006','11111111-1111-1111-1111-111111111111','Ironwood — Suite 206','office','1201 Ironwood Ln SE','Rochester','MN','55904',null),
  ('a0000000-0000-0000-0000-000000000007','11111111-1111-1111-1111-111111111111','Ironwood Square - Building','mixed_use','300 3rd Ave SE','Rochester','MN','55904',null);

-- Units ----------------------------------------------------------------------
insert into units (id, property_id, name, unit_number, floor, occupant_name, occupant_email) values
  ('b0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000002','Suite 390','390','3','Northstar Legal Group','office@northstarlegal.example'),
  ('b0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000002','Suite 310','310','3','Bluepeak Consulting','admin@bluepeak.example'),
  ('b0000000-0000-0000-0000-000000000003','a0000000-0000-0000-0000-000000000002','Suite 350','350','3','Vantage Wealth',null),
  ('b0000000-0000-0000-0000-000000000004','a0000000-0000-0000-0000-000000000001','Office 7','7','1','Meridian Design Co.','studio@meridian.example'),
  ('b0000000-0000-0000-0000-000000000005','a0000000-0000-0000-0000-000000000004','Upper Unit','Upper','2','Dana Whitfield','dana.w@example.com'),
  ('b0000000-0000-0000-0000-000000000006','a0000000-0000-0000-0000-000000000004','Lower Unit','Lower','1','Chris Nguyen','chris.n@example.com'),
  ('b0000000-0000-0000-0000-000000000007','a0000000-0000-0000-0000-000000000005','Upper Unit','Upper','2','Priya Shah',null),
  ('b0000000-0000-0000-0000-000000000008','a0000000-0000-0000-0000-000000000006','Suite 206','206','2','Ironwood Advisors','front@ironwoodadv.example');

-- Vendors --------------------------------------------------------------------
insert into vendors (id, organization_id, company_name, contact_name, trade, email, phone) values
  ('c0000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','Northland HVAC & Mechanical','Marcus Lane','HVAC','vendor@slingshot.dev','+1 (507) 555-0177'),
  ('c0000000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','Bluewater Plumbing','Rosa Delgado','Plumbing','dispatch@bluewaterplumb.example','+1 (507) 555-0233'),
  ('c0000000-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','Rochester Electric Co.','Sam Okafor','Electrical','service@rochesterelectric.example','+1 (507) 555-0244');

-- QR codes -------------------------------------------------------------------
insert into qr_codes (id, organization_id, property_id, unit_id, label, qr_token) values
  ('d0000000-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000002','b0000000-0000-0000-0000-000000000001','Suite 390','qr390slingshot'),
  ('d0000000-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000002','b0000000-0000-0000-0000-000000000002','Suite 310','qr310slingshot'),
  ('d0000000-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000001',null,'Hub — Mechanical Room','qrhubmech'),
  ('d0000000-0000-0000-0000-000000000004','11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000004','b0000000-0000-0000-0000-000000000005','816 — Upper Unit','qr816upper'),
  ('d0000000-0000-0000-0000-000000000005','11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000006','b0000000-0000-0000-0000-000000000008','Suite 206','qr206ironwood'),
  ('d0000000-0000-0000-0000-000000000006','11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000007',null,'Ironwood Square — Lobby','qrironwoodsq');

-- Work orders ----------------------------------------------------------------
-- (work_order_number and public_status are set by the before-write trigger.)
insert into work_orders
  (organization_id, property_id, unit_id, qr_code_id, submitter_name, submitter_email,
   preferred_contact_method, notification_opt_in, notification_channel, category, priority,
   description, permission_to_enter, internal_status, assigned_vendor_id, tracking_token)
values
  ('11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000002','b0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000001',
   'Alex Turner','alex.turner@northstarlegal.example','email',true,'email','hvac','high',
   'North conference room is not cooling; thermostat reads 78°F when set to 68°F.','with_notice','in_progress','c0000000-0000-0000-0000-000000000001','trk390hvac001'),
  ('11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000004','b0000000-0000-0000-0000-000000000005','d0000000-0000-0000-0000-000000000004',
   'Dana Whitfield','dana.w@example.com','text',true,'both','plumbing','emergency',
   'Water leaking under the kitchen sink and pooling on the floor.','anytime','assigned','c0000000-0000-0000-0000-000000000002','trk816leak002'),
  ('11111111-1111-1111-1111-111111111111','a0000000-0000-0000-0000-000000000001','b0000000-0000-0000-0000-000000000004','d0000000-0000-0000-0000-000000000003',
   'Meridian Front Desk','studio@meridian.example','email',false,'none','lighting','low',
   'Two overhead lights in the back hallway are flickering.','anytime','submitted',null,'trkhub7light003');

-- Reset the year counter so app-created numbers continue after the seed rows.
insert into work_order_counters (organization_id, year, seq)
  values ('11111111-1111-1111-1111-111111111111', extract(year from now())::int,
          (select count(*) from work_orders where organization_id = '11111111-1111-1111-1111-111111111111'))
  on conflict (organization_id, year) do update set seq = excluded.seq;
