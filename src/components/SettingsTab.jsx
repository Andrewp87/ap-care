import React, { useEffect, useState } from "react";
import TwoStepAuthPanel from "./TwoStepAuthPanel";

// ============================================================================
// AP Care — Settings & Rooms Management Tab
// Self-contained component covering EYFS 2026 para 3.4 (Named DSL),
// para 3.86 (Safer Sleep check interval), para 3.94 (Screen-Use Policy),
// Two-Step Sign-in, and Setting Room Management.
// ============================================================================

const AGE_BAND_LABELS = {
  under2: "Under 2s",
  age2: "2-year-olds",
  age3plus: "3–4 years",
};

const PREVIEW_ROOMS = [
  { id: "r1", name: "Acorns", age_band: "under2", target_ratio: 3 },
  { id: "r2", name: "Buttercups", age_band: "age2", target_ratio: 5 },
  { id: "r3", name: "Oaks", age_band: "age3plus", target_ratio: 8 },
];

export default function SettingsTab({
  settingInfo = null,
  setSettingInfo = null,
  rooms = null,
  setRooms = null,
  profile = null,
  session = null,
  supabaseUrl = "",
  supabaseAnonKey = "",
  onSessionTokenUpgraded = null,
  onOpenPrivacyNotice = null,
  isManagerOrDsl = true,
  enforceLeaderMfa = false,
  supabaseFetch = null,
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const isStandalonePreview = !supabaseFetch;
  const activeRooms = isStandalonePreview ? PREVIEW_ROOMS : rooms || [];

  const [settingsForm, setSettingsForm] = useState({
    dslName: settingInfo?.dsl_name || "",
    sleepCheckIntervalMinutes: String(
      settingInfo?.sleep_check_interval_minutes || 10
    ),
    screenUsePolicyAcknowledged: Boolean(
      settingInfo?.screen_use_policy_acknowledged
    ),
    screenUsePolicyNotes: settingInfo?.screen_use_policy_notes || "",
  });
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(isStandalonePreview);
  const [settingsLoadError, setSettingsLoadError] = useState("");
  const [settingsRetry, setSettingsRetry] = useState(0);

  const [newRoomForm, setNewRoomForm] = useState({
    name: "",
    ageBand: "under2",
    targetRatio: "3",
  });
  const [newRoomBusy, setNewRoomBusy] = useState(false);

  // Hydrate latest EYFS 2026 settings columns directly when tab mounts
  useEffect(() => {
    if (!supabaseFetch || !profile?.setting_id) return;
    let cancelled = false;
    setSettingsLoaded(false);
    setSettingsLoadError("");
    (async () => {
      try {
        const rows = await supabaseFetch(
          "/rest/v1/settings?id=eq." +
            profile.setting_id +
            "&select=id,name,regulator_urn,sleep_check_interval_minutes,dsl_name,screen_use_policy_acknowledged,screen_use_policy_notes"
        );
        const s0 = Array.isArray(rows) ? rows[0] : null;
        if (!cancelled) {
          if (s0) {
            setSettingsForm({
              dslName: s0.dsl_name || "",
              sleepCheckIntervalMinutes: String(
                s0.sleep_check_interval_minutes || 10
              ),
              screenUsePolicyAcknowledged: Boolean(
                s0.screen_use_policy_acknowledged
              ),
              screenUsePolicyNotes: s0.screen_use_policy_notes || "",
            });
            if (typeof setSettingInfo === "function") {
              setSettingInfo((prev) => ({ ...(prev || {}), ...s0 }));
            }
            setSettingsLoaded(true);
          } else {
            setSettingsLoadError("Could not load current setting details. Reload before saving.");
          }
        }
      } catch (err) {
        console.error("Failed to load settings fields:", err);
        if (!cancelled) {
          setSettingsLoadError("Could not load current setting details. Retry before saving so existing values are not overwritten.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile?.setting_id, settingsRetry]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (isStandalonePreview || !settingsLoaded) return;

    const intervalNum = Math.max(
      1,
      Math.min(60, Number(settingsForm.sleepCheckIntervalMinutes || 10))
    );
    setSettingsBusy(true);
    try {
      const payload = {
        dsl_name: settingsForm.dslName.trim() || null,
        sleep_check_interval_minutes: intervalNum,
        screen_use_policy_acknowledged: Boolean(
          settingsForm.screenUsePolicyAcknowledged
        ),
        screen_use_policy_notes: settingsForm.screenUsePolicyNotes.trim() || null,
      };
      await supabaseFetch("/rest/v1/settings?id=eq." + profile.setting_id, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      if (typeof setSettingInfo === "function") {
        setSettingInfo((prev) => ({ ...(prev || {}), ...payload }));
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "Settings",
          "Updated setting compliance configuration (sleep interval " +
            intervalNum +
            "m, DSL: " +
            (payload.dsl_name || "Unset") +
            ")"
        );
      }
      if (typeof showToast === "function") {
        showToast("success", "Settings saved.");
      }
    } catch (err) {
      console.error("Settings save failed:", err);
      if (typeof showToast === "function") {
        showToast(
          "error",
          typeof formatError === "function"
            ? formatError(err)
            : "Could not save settings."
        );
      }
    } finally {
      setSettingsBusy(false);
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (isStandalonePreview || !newRoomForm.name.trim()) return;

    setNewRoomBusy(true);
    try {
      const created = await supabaseFetch("/rest/v1/rooms", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          setting_id: profile.setting_id,
          name: newRoomForm.name.trim(),
          age_band: newRoomForm.ageBand,
          target_ratio: Number(newRoomForm.targetRatio || 5),
        }),
      });
      if (Array.isArray(created) && created[0] && typeof setRooms === "function") {
        setRooms((prev) => [...prev, created[0]]);
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "Settings",
          "Added room " + newRoomForm.name.trim() + " (" + newRoomForm.ageBand + ")"
        );
      }
      setNewRoomForm({ name: "", ageBand: "under2", targetRatio: "3" });
      if (typeof showToast === "function") {
        showToast("success", "Room added.");
      }
    } catch (err) {
      console.error("Add room failed:", err);
      if (typeof showToast === "function") {
        showToast(
          "error",
          typeof formatError === "function"
            ? formatError(err)
            : "Could not add room."
        );
      }
    } finally {
      setNewRoomBusy(false);
    }
  };

  const content = (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold">
            Setting &amp; EYFS 2026 Compliance Configuration
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {settingInfo?.name || "Setting"}
            {settingInfo?.regulator_urn
              ? " · URN: " + settingInfo.regulator_urn
              : ""}
          </p>
        </div>

        {!settingsLoaded && !settingsLoadError && (
          <p className="rounded-lg bg-stone-50 border border-stone-200 px-3 py-2 text-xs text-stone-600">
            Loading current setting values...
          </p>
        )}

        {settingsLoadError && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900 flex flex-wrap items-center justify-between gap-2">
            <span>{settingsLoadError}</span>
            <button
              type="button"
              onClick={() => setSettingsRetry((n) => n + 1)}
              className="min-h-[36px] px-3 rounded-lg bg-white border border-red-300 text-red-900 font-medium hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div>
            <label htmlFor="set-dsl" className="block text-xs font-medium mb-1">
              Named Designated Safeguarding Lead (EYFS 2026 para 3.4)
            </label>
            <input
              id="set-dsl"
              disabled={!isManagerOrDsl || !settingsLoaded}
              value={settingsForm.dslName}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, dslName: e.target.value })
              }
              placeholder="e.g. Emma Lee"
              className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm disabled:bg-stone-50"
            />
          </div>

          <div>
            <label htmlFor="set-sleep" className="block text-xs font-medium mb-1">
              Safer Sleep check interval (minutes, EYFS 2026 para 3.86)
            </label>
            <input
              id="set-sleep"
              type="number"
              min="1"
              max="60"
              disabled={!isManagerOrDsl || !settingsLoaded}
              value={settingsForm.sleepCheckIntervalMinutes}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  sleepCheckIntervalMinutes: e.target.value,
                })
              }
              className="w-36 min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm disabled:bg-stone-50"
            />
          </div>

          <div className="rounded-xl border border-stone-200 p-3 space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                disabled={!isManagerOrDsl || !settingsLoaded}
                checked={settingsForm.screenUsePolicyAcknowledged}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    screenUsePolicyAcknowledged: e.target.checked,
                  })
                }
              />
              DfE Screen-Use Guidance Policy Acknowledged (EYFS 2026 para 3.94)
            </label>
            <textarea
              rows={2}
              disabled={!isManagerOrDsl || !settingsLoaded}
              placeholder="Setting screen-use policy notes..."
              value={settingsForm.screenUsePolicyNotes}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  screenUsePolicyNotes: e.target.value,
                })
              }
              className="w-full rounded-lg border border-stone-300 p-2 text-sm disabled:bg-stone-50"
            />
          </div>

          {isManagerOrDsl ? (
            <button
              type="submit"
              disabled={settingsBusy || !settingsLoaded}
              className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
            >
              {settingsBusy
                ? "Saving..."
                : !settingsLoaded
                ? "Loading settings..."
                : "Save settings"}
            </button>
          ) : (
            <p className="text-xs text-stone-500">
              Only Managers, DSLs, and Site Owners can edit setting configuration.
            </p>
          )}
        </form>
      </section>

      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
        <h2 className="text-base font-semibold">Rooms ({activeRooms.length})</h2>
        {activeRooms.length === 0 ? (
          <p className="text-sm text-stone-500">No rooms configured yet.</p>
        ) : (
          <div className="space-y-2">
            {activeRooms.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-stone-200 p-3 text-xs flex justify-between items-center"
              >
                <span className="font-semibold text-stone-900">{r.name}</span>
                <span className="text-stone-600">
                  {AGE_BAND_LABELS[r.age_band] || r.age_band} · Target 1:
                  {r.target_ratio}
                </span>
              </div>
            ))}
          </div>
        )}

        {isManagerOrDsl && (
          <form
            onSubmit={handleAddRoom}
            className="border-t border-stone-200 pt-4 space-y-3"
          >
            <h3 className="text-sm font-semibold">Add a room</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                required
                placeholder="Room name *"
                value={newRoomForm.name}
                onChange={(e) =>
                  setNewRoomForm({ ...newRoomForm, name: e.target.value })
                }
                className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
              <select
                value={newRoomForm.ageBand}
                onChange={(e) =>
                  setNewRoomForm({
                    ...newRoomForm,
                    ageBand: e.target.value,
                    targetRatio:
                      e.target.value === "under2"
                        ? "3"
                        : e.target.value === "age2"
                        ? "5"
                        : "8",
                  })
                }
                className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
              >
                <option value="under2">Under 2s (1:3)</option>
                <option value="age2">2-year-olds (1:5)</option>
                <option value="age3plus">3–4 years (1:8 / 1:13)</option>
              </select>
              <button
                type="submit"
                disabled={newRoomBusy}
                className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
              >
                {newRoomBusy ? "Adding..." : "Add room"}
              </button>
            </div>
          </form>
        )}
      </section>

      {!isStandalonePreview && session?.accessToken && (
        <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TwoStepAuthPanel
            mode="settings"
            supabaseUrl={supabaseUrl}
            supabaseAnonKey={supabaseAnonKey}
            accessToken={session.accessToken}
            email={session.email}
            roleLabel={profile?.role ? String(profile.role).replace(/_/g, " ") : "managers"}
            recommended={isManagerOrDsl}
            required={enforceLeaderMfa && isManagerOrDsl}
            onVerified={onSessionTokenUpgraded}
            showToast={showToast}
          />
          <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-stone-900">Privacy Notice</h2>
              <p className="text-xs text-stone-600">
                Review the UK GDPR privacy notice template. Replace all marked placeholders before recording real children&apos;s data.
              </p>
            </div>
            {typeof onOpenPrivacyNotice === "function" && (
              <div>
                <button
                  type="button"
                  onClick={onOpenPrivacyNotice}
                  className="min-h-[44px] px-4 rounded-lg border border-stone-300 bg-white text-sm font-medium text-stone-800 hover:bg-stone-50"
                >
                  View Privacy Notice
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );

  if (isStandalonePreview) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] p-4 sm:p-6 font-sans text-stone-900">
        <div className="max-w-5xl mx-auto">{content}</div>
      </div>
    );
  }

  return content;
}
