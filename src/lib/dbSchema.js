// PostgREST schema routing for AP Care (`core`) and Sapling (`early_years`).
// Keeps table & RPC schema selection explicit via Accept-Profile / Content-Profile headers.

export const CORE_TABLES = new Set([
  "settings",
  "rooms",
  "profiles",
  "audit_logs",
  "platform_admins",
  "platform_log",
  "staff_lock_pins",
  "scr_entries",
  "staff_attendance",
  "visitor_logs",
  "roll_calls",
  "invoices",
  "bank_shifts",
  "setting_frameworks",
  "setting_invitations",
  "support_access_grants",
  "email_outbox",
  "alert_acknowledgements",
]);

export const CORE_RPCS = new Set([
  "get_floor_pfa_status",
  "get_staff_lock_pin_status",
  "set_staff_lock_pin",
  "verify_staff_lock_pin",
  "clear_staff_lock_pin",
  "platform_status",
  "platform_nurseries",
  "platform_save_nursery",
  "platform_accounts",
  "platform_set_account",
  "platform_activity",
  "platform_active_support_grants",
  "list_setting_members",
  "update_setting_member_role",
  "create_setting_invitation",
  "revoke_setting_invitation",
  "accept_setting_invitation",
  "list_support_access_grants",
  "grant_support_access",
  "revoke_support_access",
  "queue_email_notification",
  "acknowledge_alert",
  "update_setting_email_prefs",
  "update_room_capacity",
]);

export function resolveSchemaForTable(tableName) {
  return CORE_TABLES.has(String(tableName || "").trim()) ? "core" : "early_years";
}

export function resolveSchemaForRestPath(path) {
  const clean = String(path || "").split("?")[0];
  const rpcMatch = clean.match(/\/rest\/v1\/rpc\/([a-zA-Z0-9_]+)/);
  if (rpcMatch) {
    return CORE_RPCS.has(rpcMatch[1]) ? "core" : "early_years";
  }
  const tableMatch = clean.match(/\/rest\/v1\/([a-zA-Z0-9_]+)/);
  if (tableMatch) {
    return resolveSchemaForTable(tableMatch[1]);
  }
  return null;
}

export function schemaHeadersForRestPath(path, method = "GET") {
  const schema = resolveSchemaForRestPath(path);
  if (!schema) return {};
  const upper = String(method || "GET").toUpperCase();
  if (upper === "GET" || upper === "HEAD") {
    return { "Accept-Profile": schema };
  }
  return {
    "Accept-Profile": schema,
    "Content-Profile": schema,
  };
}
