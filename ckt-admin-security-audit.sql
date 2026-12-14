-- CKT Enterprises: READ-ONLY Admin security audit
-- Run in the CKT Supabase SQL Editor as project owner.
-- This script does NOT change data, policies, grants, or functions.
-- It reports CKT table RLS, policies, table grants, and the is_ckt_admin() definition.

-- 1) Every CKT table and whether Row Level Security is enabled/forced.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind in ('r','p')
  and c.relname like 'ckt_%'
order by c.relname;

-- 2) Policies on CKT tables (including their USING and WITH CHECK rules).
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename like 'ckt_%'
order by tablename, policyname;

-- 3) Explicit table privileges for public-facing and signed-in roles.
select
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name like 'ckt_%'
  and grantee in ('anon','authenticated','PUBLIC')
order by table_name, grantee, privilege_type;

-- 4) Definition and security attributes of is_ckt_admin().
-- Review that it checks the authenticated user's identity against a protected
-- CKT-admin allowlist and does not trust user-editable metadata.
select
  p.oid::regprocedure as function_signature,
  pg_get_functiondef(p.oid) as function_definition,
  p.prosecdef as security_definer,
  p.proconfig as function_settings
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'is_ckt_admin';

-- 5) Check for any CKT tables with RLS disabled.
select
  c.relname as table_without_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind in ('r','p')
  and c.relname like 'ckt_%'
  and not c.relrowsecurity
order by c.relname;
