import React, { useState } from "react";

// ============================================================================
// Sapling (AP Care) — Part 5.2: Immutable Amendment Trail & Inline Form
// - Keeps the original accident or observation record untouched
// - Appends dated corrections via SECURITY DEFINER RPCs with audit logging
// ============================================================================

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    const datePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
    const timePart = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
    return `${datePart}, ${timePart}`;
  } catch {
    return d.toISOString();
  }
}

export default function AmendmentTrail({
  amendments = [],
  recordLabel = "record",
  onAmend = null,
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const list = Array.isArray(amendments) ? amendments : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (typeof onAmend !== "function") return;
    if (reason.trim().length < 3 || note.trim().length < 3) return;
    setBusy(true);
    try {
      const ok = await onAmend(reason.trim(), note.trim());
      if (ok !== false) {
        setReason("");
        setNote("");
        setOpen(false);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-2 border-t border-stone-100 space-y-2">
      {list.length > 0 && (
        <div className="rounded-lg bg-stone-50 border border-stone-200 p-2.5 space-y-1.5">
          <p className="text-[11px] font-semibold text-stone-700">
            Amendments ({list.length}) — original {recordLabel} preserved
          </p>
          {list.map((a, idx) => (
            <div key={a.id || idx} className="text-[11px] text-stone-700 border-t border-stone-200/80 pt-1 first:border-t-0 first:pt-0">
              <p className="text-stone-500">
                <strong className="text-stone-800">{a.by_name || "Staff"}</strong> · {formatDateTimeUK(a.at)} ·{" "}
                <em>{a.reason}</em>
              </p>
              <p className="text-stone-800">{a.note}</p>
            </div>
          ))}
        </div>
      )}

      {typeof onAmend === "function" && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[34px] px-2.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50"
        >
          Amend {recordLabel}
        </button>
      )}

      {open && (
        <form onSubmit={handleSubmit} className="rounded-lg border border-stone-300 bg-stone-50 p-2.5 space-y-2">
          <p className="text-[11px] font-semibold text-stone-800">
            Add dated amendment (the original {recordLabel} will not be overwritten)
          </p>
          <input
            required
            minLength={3}
            placeholder="Reason for amendment (e.g. Added witness detail) *"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full min-h-[38px] rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
          />
          <textarea
            required
            minLength={3}
            rows={2}
            placeholder="Correction or additional detail *"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white p-2 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy || reason.trim().length < 3 || note.trim().length < 3}
              className="min-h-[36px] px-3 rounded-lg bg-[#0B5D44] text-white text-xs font-medium disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save amendment"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setOpen(false)}
              className="min-h-[36px] px-3 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
