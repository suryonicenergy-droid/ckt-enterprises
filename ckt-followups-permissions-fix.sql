-- CKT Enterprises: Follow-ups table permission fix
-- Run this in the CKT Supabase SQL Editor as project owner.
-- Grants table privileges to signed-in users; the existing RLS policy
-- ckt_admin_manage_followups still restricts rows to is_ckt_admin().

grant select, insert, update, delete
on table public.ckt_followups
to authenticated;

-- Verify the table grant and RLS policy after running.
select
  has_table_privilege('authenticated', 'public.ckt_followups', 'select') as can_select,
  has_table_privilege('authenticated', 'public.ckt_followups', 'insert') as can_insert,
  has_table_privilege('authenticated', 'public.ckt_followups', 'update') as can_update,
  has_table_privilege('authenticated', 'public.ckt_followups', 'delete') as can_delete;

select
  schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'ckt_followups';
