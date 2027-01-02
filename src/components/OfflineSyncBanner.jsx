import React, { useState } from "react";

function formatUkTime(isoValue) {
  if (!isoValue) return "";
  const d = new Date(isoValue);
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

export default function OfflineSyncBanner({
  isOnline = true,
  queue = [],
  pendingRollCallCount = 0,
  syncing = false,
  onSyncNow = null,
  onDiscardItem = null,
}) {
  const [expanded, setExpanded] = useState(false);
  const safeQueue = Array.isArray(queue) ? queue : [];
  const totalPending = safeQueue.length + Number(pendingRollCallCount || 0);
  const failedCount = safeQueue.filter((i) => i.status === "failed").length;

  if (isOnline && totalPending === 0) return null;

  return (
    <section
      role="status"
      aria-live="polite"
      className={
        "rounded-2xl border-2 p-3.5 space-y-2.5 " +
        (!isOnline
          ? "border-amber-500 bg-amber-50 text-amber-950"
          : failedCount > 0
          ? "border-[#B42318] bg-red-50 text-red-950"
          : "border-[#0B5D44] bg-emerald-50 text-emerald-950")
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs sm:text-sm space-y-0.5">
          <p className="font-semibold">
            {!isOnline
              ? "Offline mode — poor or no Wi-Fi detected"
              : failedCount > 0
              ? `${failedCount} offline update${failedCount === 1 ? "" : "s"} need attention`
              : `${totalPending} offline update${totalPending === 1 ? "" : "s"} ready to sync`}
          </p>
          <p className="text-xs opacity-90">
            {!isOnline
              ? totalPending > 0
                ? `${totalPending} floor update${totalPending === 1 ? "" : "s"} saved safely on this device. They will sync automatically when Wi-Fi returns.`
                : "Sign-ins, sleep checks, daily care logs, and Fire Roll Calls will save on this device and sync automatically when Wi-Fi returns."
              : failedCount > 0
              ? "Review rejected items below (for example, an incorrect collection PIN or safety rule check)."
              : "Wi-Fi is back. Tap Sync now if updates have not finished syncing automatically."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {safeQueue.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="min-h-[36px] px-3 rounded-lg border border-stone-400/60 bg-white/90 text-xs font-medium text-stone-800 hover:bg-white"
            >
              {expanded ? "Hide queue" : `View queued (${safeQueue.length})`}
            </button>
          )}
          {isOnline && totalPending > 0 && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => onSyncNow?.()}
              className="min-h-[36px] px-3.5 rounded-lg bg-[#0B5D44] text-white text-xs font-semibold hover:bg-[#084431] disabled:opacity-60"
            >
              {syncing ? "Syncing..." : "Sync now"}
            </button>
          )}
        </div>
      </div>

      {expanded && safeQueue.length > 0 && (
        <ul className="space-y-1.5 pt-2 border-t border-black/10">
          {safeQueue.map((item) => (
            <li
              key={item.id}
              className="rounded-lg bg-white/90 border border-stone-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-800"
            >
              <div>
                <span className="font-semibold">{item.label}</span>{" "}
                <span className="text-stone-500">({formatUkTime(item.queuedAt)})</span>
                {item.status === "failed" && item.lastError && (
                  <p className="text-red-700 mt-0.5">{item.lastError}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={
                    "px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase " +
                    (item.status === "failed"
                      ? "bg-red-100 text-red-900"
                      : "bg-amber-100 text-amber-950")
                  }
                >
                  {item.status === "failed" ? "Needs review" : "Queued"}
                </span>
                <button
                  type="button"
                  onClick={() => onDiscardItem?.(item.id)}
                  className="text-xs text-red-700 underline hover:text-red-900"
                >
                  Discard
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
