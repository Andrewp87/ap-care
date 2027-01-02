// Sapling by AP Care — Email Outbox Sender (Supabase Edge Function)
// Zero external dependencies (native Deno fetch).
// Reads `queued` rows from `core.email_outbox` and sends via Resend.
//
// Required Supabase Function secrets:
//   - SUPABASE_URL (auto-injected by Supabase)
//   - SUPABASE_SERVICE_ROLE_KEY (auto-injected by Supabase)
//   - RESEND_API_KEY
//   - EMAIL_FROM (e.g. "Sapling by AP Care <onboarding@resend.dev>" or verified domain)
//   - OUTBOX_CRON_SECRET (shared bearer secret for scheduled pg_cron invocation)

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const MANAGER_ROLES = new Set(["site_owner", "setting_manager_dsl", "manager"]);

function jsonResp(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const supabaseUrl = (Deno.env.get("SUPABASE_URL") || "").replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const resendKey = Deno.env.get("RESEND_API_KEY") || "";
  const emailFrom = Deno.env.get("EMAIL_FROM") || "";
  const cronSecret = Deno.env.get("OUTBOX_CRON_SECRET") || "";

  if (!supabaseUrl || !serviceKey) {
    return jsonResp(500, { error: "Missing Supabase environment configuration." });
  }

  // Authorize via EITHER cron secret OR a signed-in Manager/DSL/Site Owner JWT
  const authHeader = req.headers.get("authorization") || "";
  const bearer = authHeader.replace(/^Bearer\s+/i, "").trim();
  let scopedSettingId: string | null = null;

  if (cronSecret && bearer === cronSecret) {
    // Scheduled cron run: processes queued emails across all settings
    scopedSettingId = null;
  } else if (bearer) {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${bearer}` },
    });
    if (!userRes.ok) {
      return jsonResp(401, { error: "Unauthorised" });
    }
    const userObj = await userRes.json().catch(() => null);
    const userId = userObj?.id;
    if (!userId) return jsonResp(401, { error: "Unauthorised" });

    const profRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=setting_id,role`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Accept-Profile": "core",
        },
      }
    );
    const profRows = await profRes.json().catch(() => []);
    const prof = Array.isArray(profRows) ? profRows[0] : null;
    if (!prof || !MANAGER_ROLES.has(String(prof.role || "").toLowerCase()) || !prof.setting_id) {
      return jsonResp(403, { error: "Only a Manager, DSL, or Site Owner can trigger outbox delivery." });
    }
    scopedSettingId = String(prof.setting_id);
  } else {
    return jsonResp(401, { error: "Missing authorization header." });
  }

  if (!resendKey || !emailFrom) {
    return jsonResp(200, {
      ok: true,
      sent: 0,
      failed: 0,
      message: "Email sender not configured yet (set RESEND_API_KEY and EMAIL_FROM to activate live sending).",
    });
  }

  const filterSetting = scopedSettingId ? `&setting_id=eq.${encodeURIComponent(scopedSettingId)}` : "";
  const listRes = await fetch(
    `${supabaseUrl}/rest/v1/email_outbox?status=eq.queued${filterSetting}&order=created_at.asc&limit=25&select=id,recipient_email,recipient_name,subject,body_text`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Accept-Profile": "core",
      },
    }
  );
  if (!listRes.ok) {
    const errText = await listRes.text();
    return jsonResp(500, { error: `Could not read email_outbox: ${errText}` });
  }

  const rows = await listRes.json().catch(() => []);
  let sent = 0;
  let failed = 0;
  const results: Array<{ id: string; status: string; provider_id?: string; error?: string }> = [];

  for (const row of Array.isArray(rows) ? rows : []) {
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [row.recipient_email],
          subject: row.subject,
          text: row.body_text,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(json?.message || json?.error || `HTTP ${resp.status}`);
      }
      await fetch(`${supabaseUrl}/rest/v1/email_outbox?id=eq.${encodeURIComponent(row.id)}`, {
        method: "PATCH",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          "Accept-Profile": "core",
          "Content-Profile": "core",
        },
        body: JSON.stringify({
          status: "sent",
          provider: "resend",
          provider_message_id: json?.id || null,
          sent_at: new Date().toISOString(),
          error_message: null,
        }),
      });
      sent += 1;
      results.push({ id: row.id, status: "sent", provider_id: json?.id });
    } catch (err) {
      const errMsg = String((err as Error)?.message || err).slice(0, 500);
      await fetch(`${supabaseUrl}/rest/v1/email_outbox?id=eq.${encodeURIComponent(row.id)}`, {
        method: "PATCH",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          "Accept-Profile": "core",
          "Content-Profile": "core",
        },
        body: JSON.stringify({
          status: "failed",
          provider: "resend",
          error_message: errMsg,
        }),
      });
      failed += 1;
      results.push({ id: row.id, status: "failed", error: errMsg });
    }
  }

  return jsonResp(200, { ok: true, sent, failed, results });
});
