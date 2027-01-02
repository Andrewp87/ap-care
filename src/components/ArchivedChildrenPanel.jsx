import React, { useEffect, useState } from "react";

// ============================================================================
// Sapling (AP Care) — Part 5.9: Restore Archived Children (Managers / DSL / Owner)
// - Lists archived children in the setting and restores via SECURITY DEFINER RPC
// ============================================================================

export default function ArchivedChildrenPanel({
  profile = null,
  rooms = [],
  isManagerOrDsl = false,
  supabaseFetch = null,
  refreshKey = 0,
  onRestored = null,
  showToast = null,
  formatError = null,
}) {
  const [archivedChildren, setArchivedChildren] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmId, setConfirmId] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    if (!isManagerOrDsl || !supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const rows = await supabaseFetch(
          `/rest/v1/children?setting_id=eq.${profile.setting_id}&archived=eq.true&select=id,first_name,last_name,date_of_birth,room_id,key_person_name&order=first_name.asc`
        );
        if (!cancelled) {
          setArchivedChildren(Array.isArray(rows) ? rows : []);
        }
      } catch (err) {
        console.error("Failed to load archived children:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isManagerOrDsl, profile?.setting_id, refreshKey]);

  if (!isManagerOrDsl) return null;

  const handleRestore = async (child) => {
    if (!supabaseFetch || !child?.id) return;
    setBusyId(child.id);
    try {
      const restored = await supabaseFetch("/rest/v1/rpc/restore_archived_child", {
        method: "POST",
        body: JSON.stringify({ p_child_id: child.id }),
      });
      setArchivedChildren((prev) => prev.filter((c) => c.id !== child.id));
      setConfirmId("");
      if (typeof onRestored === "function") {
        onRestored(restored || { ...child, archived: false });
      }
      showToast?.("success", `${child.first_name} ${child.last_name} restored to the active register.`);
    } catch (err) {
      console.error("Restore archived child failed:", err);
      showToast?.("error", formatError ? formatError(err) : "Could not restore archived child.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-stone-200 p-6 space-y-3">
      <div>
        <h2 className="text-base font-semibold text-stone-900">
          Archived Children ({archivedChildren.length})
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Restore a previously archived child if they return to the nursery. All historical records stay linked.
        </p>
      </div>

      {loading ? (
        <p className="text-xs text-stone-500">Loading archived children...</p>
      ) : archivedChildren.length === 0 ? (
        <p className="text-sm text-stone-500">No archived children.</p>
      ) : (
        <div className="space-y-2">
          {archivedChildren.map((c) => {
            const rm = (rooms || []).find((r) => r.id === c.room_id);
            const isConfirming = confirmId === c.id;
            const isBusy = busyId === c.id;
            return (
              <div
                key={c.id}
                className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {c.first_name} {c.last_name}
                  </p>
                  <p className="text-stone-500">
                    DOB: {c.date_of_birth || "—"}
                    {rm ? ` · ${rm.name}` : ""}
                    {c.key_person_name ? ` · Key person: ${c.key_person_name}` : ""}
                  </p>
                </div>
                {!isConfirming ? (
                  <button
                    type="button"
                    onClick={() => setConfirmId(c.id)}
                    className="min-h-[40px] px-3 rounded-lg border border-stone-300 bg-white text-stone-800 font-medium hover:bg-stone-100"
                  >
                    Restore child
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRestore(c)}
                      className="min-h-[40px] px-3 rounded-lg bg-[#0B5D44] text-white font-medium hover:bg-[#094a36] disabled:opacity-50"
                    >
                      {isBusy ? "Restoring..." : "Confirm restore"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmId("")}
                      className="min-h-[40px] px-2.5 rounded-lg border border-stone-300 bg-white text-stone-700"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
