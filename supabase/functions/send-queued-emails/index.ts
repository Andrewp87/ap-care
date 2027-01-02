// Sapling by AP Care — Ready-to-Connect Email Outbox Sender (Supabase Edge Function)
// Reads `queued` rows from `core.email_outbox` and sends via Resend once configured.
// Required Supabase Function secrets (set when your sending domain is ready):
//   - SUPABASE_URL
//   - SUPABASE_SERVICE_ROLE_KEY
//   - RESEND_API_KEY
//   - EMAIL_FROM (e.g. "Sapling by AP Care <notifications@sapling.apcare.co.uk>")
//   - OUTBOX_CRON_SECRET (shared bearer secret for scheduled invocation)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  const cronSecret = Deno.env.get("OUTBOX_CRON_SECRET") || "";
  if (cronSecret) {
    const authHeader = req.headers.get("authorization") || "";
    if (authHeader !== `Bearer ${cronSecret}`) {
      return new Response(JSON.stringify({ error: "Unauthorised" }), { status: 401 });
    }
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const emailFrom = Deno.env.get("EMAIL_FROM");

  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "Missing Supabase env vars" }), { status: 500 });
  }
  if (!resendKey || !emailFrom) {
    return new Response(
      JSON.stringify({
        ok: true,
        sent: 0,
        message: "Email sender not configured yet (set RESEND_API_KEY and EMAIL_FROM to activate live sending).",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    db: { schema: "core" },
    auth: { persistSession: false },
  });

  const { data: rows, error } = await supabase
    .from("email_outbox")
    .select("id, recipient_email, recipient_name, subject, body_text")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(25);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  let sent = 0;
  let failed = 0;

  for (const row of rows || []) {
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
      await supabase
        .from("email_outbox")
        .update({
          status: "sent",
          provider: "resend",
          provider_message_id: json?.id || null,
          sent_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("id", row.id);
      sent += 1;
    } catch (err) {
      await supabase
        .from("email_outbox")
        .update({
          status: "failed",
          provider: "resend",
          error_message: String(err?.message || err).slice(0, 500),
        })
        .eq("id", row.id);
      failed += 1;
    }
  }

  return new Response(JSON.stringify({ ok: true, sent, failed }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});
