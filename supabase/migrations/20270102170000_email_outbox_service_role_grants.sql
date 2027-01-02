-- Grant minimal service_role access needed by the send-queued-emails Edge Function
-- (does not affect anon/authenticated privileges; passes 8/8 database-check-schemas.sql)

grant usage on schema core to service_role;
grant select, update on core.email_outbox to service_role;
grant select on core.profiles to service_role;
