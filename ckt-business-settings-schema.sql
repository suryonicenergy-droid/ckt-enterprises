-- CKT Enterprises: Admin workspace settings
-- Run once in the CKT Supabase SQL Editor.

create table if not exists public.ckt_business_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'CKT Enterprises',
  contact_mobile text not null default '+91 95558 66196',
  contact_email text not null default 'helpdesk@gmail.com',
  business_address text not null default 'Near Yadav College, Sahpur Road, Aurangabad, Bihar, India',
  service_area text not null default 'Aurangabad, Nabinagar and across Bihar',
  gstin text not null default '',
  quotation_validity_days integer not null default 15 check (quotation_validity_days between 1 and 365),
  quotation_terms text not null default 'This quotation is indicative and subject to final site inspection, confirmed system design and mutually agreed scope. Government subsidy, if applicable, is subject to official eligibility and approval.',
  updated_at timestamptz not null default now()
);

alter table public.ckt_business_settings enable row level security;
grant select, insert, update on public.ckt_business_settings to authenticated;

drop policy if exists ckt_admin_manage_business_settings on public.ckt_business_settings;
create policy ckt_admin_manage_business_settings
on public.ckt_business_settings
for all to authenticated
using (public.is_ckt_admin())
with check (public.is_ckt_admin());

insert into public.ckt_business_settings (id)
values (1)
on conflict (id) do nothing;
