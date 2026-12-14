-- CKT Enterprises only: grant authenticated admin access to finance tables.
-- Run this in the CKT Supabase SQL Editor while signed in as project owner.

grant select, insert, update, delete on table
  public.ckt_business_expenses,
  public.ckt_deal_values
to authenticated;

grant usage, select on sequence
  public.ckt_business_expenses_id_seq,
  public.ckt_deal_values_id_seq
to authenticated;

alter table public.ckt_business_expenses enable row level security;
alter table public.ckt_deal_values enable row level security;

drop policy if exists ckt_admin_manage_business_expenses on public.ckt_business_expenses;
create policy ckt_admin_manage_business_expenses
  on public.ckt_business_expenses
  for all
  to authenticated
  using (public.is_ckt_admin())
  with check (public.is_ckt_admin());

drop policy if exists ckt_admin_manage_deal_values on public.ckt_deal_values;
create policy ckt_admin_manage_deal_values
  on public.ckt_deal_values
  for all
  to authenticated
  using (public.is_ckt_admin())
  with check (public.is_ckt_admin());
