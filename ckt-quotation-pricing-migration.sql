-- Run after ckt-public-quotation-requests.sql
alter table public.ckt_quote_requests
 add column if not exists request_no text,
 add column if not exists system_category text,
 add column if not exists estimated_price numeric(12,2),
 add column if not exists estimated_subsidy numeric(12,2);
create unique index if not exists ckt_quote_requests_request_no_uidx
 on public.ckt_quote_requests(request_no) where request_no is not null;
