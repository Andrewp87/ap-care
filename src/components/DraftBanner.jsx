import React from "react";

// ============================================================================
// AP Care — Inline Draft Status Banner
// Shows a subtle, reassuring bar when a form draft is auto-saved locally or
// restored after a tablet PIN lock / refresh, with a one-tap Discard button.
// ============================================================================

function formatTimeUK(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return "";
  }
}

export default function DraftBanner({
  hasDraft = false,
  restoredFromDraft = false,
  lastSavedAt = null,
  onClear = null,
}) {
  if (!hasDraft && !restoredFromDraft) return null;

  const savedTime = formatTimeUK(lastSavedAt);

  return (
    <div
      role="status"
      className={
        "rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs " +
        (restoredFromDraft
          ? "bg-amber-50 border-amber-300 text-amber-950"
          : "bg-emerald-50/70 border-emerald-200 text-emerald-950")
      }
    >
      <span>
        {restoredFromDraft ? (
          <>
            <strong>Unsaved draft restored</strong>
            {savedTime ? ` (from ${savedTime})` : ""} — nothing was lost.
          </>
        ) : (
          <>
            <strong>Draft auto-saved locally</strong>
            {savedTime ? ` at ${savedTime}` : ""}.
          </>
        )}
      </span>

      {typeof onClear === "function" && (
        <button
          type="button"
          onClick={onClear}
          className="min-h-[32px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700 font-semibold hover:bg-stone-50"
        >
          Discard draft
        </button>
      )}
    </div>
  );
}
