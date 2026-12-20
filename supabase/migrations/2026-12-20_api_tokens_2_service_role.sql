-- The agent function reads and writes as service_role. With "Automatically
-- expose new tables" off, that role starts with no privileges on these tables
-- either: bypassing row level security is not the same as being granted the
-- table, so every lookup failed and every token read as unknown.
--
-- Only what the function does, nothing more. Only adds.
grant usage on schema public to service_role;
grant select, update (last_used_at) on public.api_tokens  to service_role;
grant select, insert                on public.forms       to service_role;
grant select                        on public.submissions to service_role;
