-- CKT Enterprises: repair existing public quotation request table.
-- Run this once in the CKT Supabase SQL Editor.
alter table public.ckt_quote_requests
  add column if not exists system_category text,
  add column if not exists estimated_price numeric(12,2),
  add column if not exists estimated_subsidy numeric(12,2);

-- Ensure only authenticated CKT admins can read or manage requests.
grant insert on public.ckt_quote_requests to anon, authenticated;
grant select, update, delete on public.ckt_quote_requests to authenticated;

drop policy if exists ckt_public_submit_quote_request on public.ckt_quote_requests;
create policy ckt_public_submit_quote_request
on public.ckt_quote_requests
for insert to anon, authenticated
with check (
  length(trim(customer_name)) between 2 and 100
  and length(regexp_replace(mobile, '[^0-9]', '', 'g')) between 10 and 13
  and length(trim(system_capacity)) between 1 and 30
);

drop policy if exists ckt_admin_manage_quote_requests on public.ckt_quote_requests;
create policy ckt_admin_manage_quote_requests
on public.ckt_quote_requests
for all to authenticated
using (public.is_ckt_admin())
with check (public.is_ckt_admin());
