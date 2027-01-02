import React, { useMemo, useRef, useState } from "react";
import PrivateMediaPreview from "./PrivateMediaPreview";
import {
  buildScrDocumentPath,
  uploadPrivateFile,
  validateUploadFile,
} from "../lib/storageMedia";

// ============================================================================
// AP Care — Phase 1.1: Staff on the Floor & Single Central Record (SCR)
// - Add, edit, and archive/restore staff (never deletes; keeps past attendance)
// - PFA certificate status: Valid, Expiring within 60 days, or Expired
// - Enforces role visibility: only site_owner, setting_manager_dsl, and manager
//   can view or edit SCR / DBS details (backed by Postgres RLS)
// - Ordinary staff use non-sensitive floorPfaList (from get_floor_pfa_status RPC)
// - UK English dates: "30 Dec 2026" and "30 Dec 2026, 10:34" (Europe/London)
// ============================================================================

function ukTodayISO() {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function formatDateUK(value) {
  if (!value) return "—";
  const str = String(value).trim();
  const d = /^\d{4}-\d{2}-\d{2}$/.test(str) ? new Date(`${str}T12:00:00Z`) : new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return str;
  }
}

function formatDateTimeUK(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

function daysUntilISO(dateStr) {
  if (!dateStr) return null;
  const clean = String(dateStr).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return null;
  const target = new Date(`${clean}T00:00:00Z`);
  const today = new Date(`${ukTodayISO()}T00:00:00Z`);
  if (Number.isNaN(target.getTime()) || Number.isNaN(today.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

/**
 * Computes PFA status badge info from pfa_expiry_date (canonical DATE) or
 * legacy pfa_expiry text. Threshold: <= 60 days = Expiring soon.
 */
export function getPfaStatusInfo(pfaExpiryDate, pfaExpiryLegacy) {
  const raw = String(pfaExpiryDate || pfaExpiryLegacy || "").trim();
  if (!raw) {
    return { code: "expired", label: "No certificate", tone: "bg-red-100 text-red-900 border-red-200" };
  }
  if (/^active$/i.test(raw)) {
    return { code: "valid", label: "Valid", tone: "bg-emerald-100 text-emerald-900 border-emerald-200" };
  }
  if (/^(none|n\/a)$/i.test(raw)) {
    return { code: "expired", label: "No certificate", tone: "bg-red-100 text-red-900 border-red-200" };
  }
  if (/^expired$/i.test(raw)) {
    return { code: "expired", label: "Expired", tone: "bg-red-100 text-red-900 border-red-200" };
  }
  const daysLeft = daysUntilISO(raw);
  if (daysLeft === null) {
    return { code: "expired", label: "Expired", tone: "bg-red-100 text-red-900 border-red-200" };
  }
  if (daysLeft < 0) {
    return {
      code: "expired",
      label: `Expired (${formatDateUK(raw)})`,
      tone: "bg-red-100 text-red-900 border-red-200",
    };
  }
  if (daysLeft <= 60) {
    return {
      code: "expiring_soon",
      label: `Expiring in ${daysLeft}d (${formatDateUK(raw)})`,
      tone: "bg-amber-100 text-amber-950 border-amber-300",
    };
  }
  return {
    code: "valid",
    label: `Valid until ${formatDateUK(raw)}`,
    tone: "bg-emerald-100 text-emerald-900 border-emerald-200",
  };
}

function emptyScrForm() {
  return {
    staffName: "",
    staffRole: "Early Years Practitioner",
    startDate: ukTodayISO(),
    vettingRef: "",
    dbsCheckDate: "",
    dbsObtainedBy: "",
    qualificationLevel: "Level 3",
    hasQtsEypsEyts: false,
    pfaIssueDate: "",
    pfaExpiryDate: "",
    sgTrainingDate: "",
    sgExpiry: "",
    identityChecked: false,
    referencesVerified: false,
    supervisedOnly: false,
  };
}

// Sample data used ONLY when previewing this file standalone outside src/App.jsx
const PREVIEW_STAFF = [
  {
    id: "st-1",
    staff_name: "Emma Lee",
    staff_role: "Setting Manager / DSL",
    start_date: "2023-09-01",
    vetting_ref: "001849203841",
    dbs_check_date: "2023-08-18",
    dbs_obtained_by: "Site Owner",
    qualification_level: "Level 6 / Degree",
    has_qts_eyps_eyts: true,
    pfa_issue_date: "2024-03-10",
    pfa_expiry_date: "2027-03-10",
    pfa_expiry: "2027-03-10",
    sg_training_date: "2026-01-15",
    sg_expiry: "2028-01-15",
    identity_checked: true,
    references_verified: true,
    supervised_only: false,
    archived: false,
  },
  {
    id: "st-2",
    staff_name: "Samira Khan",
    staff_role: "Early Years Practitioner",
    start_date: "2024-02-01",
    vetting_ref: "001920114502",
    dbs_check_date: "2024-01-20",
    dbs_obtained_by: "Emma Lee",
    qualification_level: "Level 3",
    has_qts_eyps_eyts: false,
    pfa_issue_date: "2024-01-25",
    pfa_expiry_date: "2027-01-25",
    pfa_expiry: "2027-01-25",
    sg_training_date: "2025-11-04",
    sg_expiry: "2027-11-04",
    identity_checked: true,
    references_verified: true,
    supervised_only: false,
    archived: false,
  },
];

const PREVIEW_ROOMS = [
  { id: "rm-1", name: "Acorns" },
  { id: "rm-2", name: "Buttercups" },
  { id: "rm-3", name: "Oaks" },
];

export default function ScrManagerSection({
  staffList = null,
  setStaffList = null,
  floorPfaList = null,
  onRefreshFloorPfa = null,
  rooms = null,
  openStaffAttList = [],
  staffRoomChoice = {},
  setStaffRoomChoice = null,
  onStaffSignIn = null,
  onStaffSignOut = null,
  profile = null,
  isManagerOrDsl = true,
  supabaseFetch = null,
  supabaseUrl = "",
  supabaseAnonKey = "",
  accessToken = "",
  appendAudit = null,
  showToast = null,
  formatError = null,
}) {
  const isStandalonePreview = !supabaseFetch;
  const [previewStaff, setPreviewStaff] = useState(PREVIEW_STAFF);
  const [previewOpenAtt, setPreviewOpenAtt] = useState([]);
  const [previewRoomChoice, setPreviewRoomChoice] = useState({});
  const [uploadingCertKey, setUploadingCertKey] = useState("");

  const handleUploadCertificate = async (st, certType, file) => {
    if (!file || !st?.id || !isManagerOrDsl) return;
    const errMsg = validateUploadFile(file, "scr");
    if (errMsg) {
      if (typeof showToast === "function") showToast("error", errMsg);
      return;
    }
    if (!supabaseUrl || !supabaseAnonKey || !accessToken || !profile?.setting_id) {
      if (typeof showToast === "function") showToast("error", "Certificate upload requires a live sign-in session.");
      return;
    }
    const key = `${st.id}:${certType}`;
    setUploadingCertKey(key);
    try {
      const objectPath = buildScrDocumentPath(profile.setting_id, st.id, certType, file);
      const uploaded = await uploadPrivateFile({
        supabaseUrl,
        anonKey: supabaseAnonKey,
        accessToken,
        bucket: "scr-documents",
        objectPath,
        file,
      });
      const patch =
        certType === "dbs"
          ? { dbs_certificate_path: uploaded.path, dbs_certificate_name: uploaded.fileName }
          : { pfa_certificate_path: uploaded.path, pfa_certificate_name: uploaded.fileName };
      await supabaseFetch(`/rest/v1/scr_entries?id=eq.${st.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      if (typeof setStaffList === "function") {
        setStaffList((prev) => prev.map((row) => (row.id === st.id ? { ...row, ...patch } : row)));
      }
      if (typeof appendAudit === "function") {
        await appendAudit("SCR", `Uploaded ${certType.toUpperCase()} certificate (${uploaded.fileName}) for ${st.staff_name}`);
      }
      if (typeof showToast === "function") {
        showToast("success", `${certType.toUpperCase()} certificate uploaded securely for ${st.staff_name}.`);
      }
    } catch (err) {
      console.error("SCR certificate upload failed:", err);
      if (typeof showToast === "function") {
        showToast("error", typeof formatError === "function" ? formatError(err) : err?.message || "Could not upload certificate.");
      }
    } finally {
      setUploadingCertKey("");
    }
  };

  const activeStaffList = isStandalonePreview ? previewStaff : staffList || [];
  const activeRooms = isStandalonePreview ? PREVIEW_ROOMS : rooms || [];
  const activeOpenAtt = isStandalonePreview ? previewOpenAtt : openStaffAttList || [];
  const activeRoomChoice = isStandalonePreview ? previewRoomChoice : staffRoomChoice || {};

  // Non-sensitive floor roster: managers can fall back to non-archived staffList,
  // ordinary staff receive floorPfaList from get_floor_pfa_status() RPC.
  const floorRoster = useMemo(() => {
    if (!isStandalonePreview && Array.isArray(floorPfaList) && floorPfaList.length > 0) {
      return floorPfaList.filter((s) => !s.archived);
    }
    return activeStaffList
      .filter((s) => !s.archived)
      .map((s) => ({
        id: s.id,
        staff_name: s.staff_name,
        staff_role: s.staff_role,
        pfa_status: getPfaStatusInfo(s.pfa_expiry_date, s.pfa_expiry).code,
        pfa_expiry_date: s.pfa_expiry_date || s.pfa_expiry || null,
        supervised_only: Boolean(s.supervised_only),
        has_qts_eyps_eyts: Boolean(s.has_qts_eyps_eyts),
        archived: false,
      }));
  }, [isStandalonePreview, floorPfaList, activeStaffList]);

  const [scrForm, setScrForm] = useState(emptyScrForm);
  const [editingScrId, setEditingScrId] = useState(null);
  const [scrBusy, setScrBusy] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [confirmArchiveId, setConfirmArchiveId] = useState(null);

  const visibleScrRows = useMemo(
    () => activeStaffList.filter((st) => (showArchived ? true : !st.archived)),
    [activeStaffList, showArchived]
  );

  const archivedCount = useMemo(
    () => activeStaffList.filter((st) => st.archived).length,
    [activeStaffList]
  );

  const pfaSummary = useMemo(() => {
    let valid = 0;
    let expiring = 0;
    let expired = 0;
    for (const st of activeStaffList) {
      if (st.archived) continue;
      const code = getPfaStatusInfo(st.pfa_expiry_date, st.pfa_expiry).code;
      if (code === "valid") valid += 1;
      else if (code === "expiring_soon") expiring += 1;
      else expired += 1;
    }
    return { valid, expiring, expired };
  }, [activeStaffList]);

  const notify = (tone, msg) => {
    if (typeof showToast === "function") showToast(tone, msg);
  };

  const handleRoomPick = (staffId, roomId) => {
    if (isStandalonePreview) {
      setPreviewRoomChoice((prev) => ({ ...prev, [staffId]: roomId }));
    } else if (typeof setStaffRoomChoice === "function") {
      setStaffRoomChoice((prev) => ({ ...prev, [staffId]: roomId }));
    }
  };

  const handleSignInClick = (st, roomId) => {
    if (isStandalonePreview) {
      setPreviewOpenAtt((prev) => [
        { id: "att-" + Date.now(), staff_id: st.id, room_id: roomId, signed_in_at: new Date().toISOString() },
        ...prev,
      ]);
      return;
    }
    if (typeof onStaffSignIn === "function") onStaffSignIn(st, roomId);
  };

  const handleSignOutClick = (attRow, staffName) => {
    if (isStandalonePreview) {
      setPreviewOpenAtt((prev) => prev.filter((r) => r.id !== attRow.id));
      return;
    }
    if (typeof onStaffSignOut === "function") onStaffSignOut(attRow, staffName);
  };

  const editFormRef = useRef(null);

  const handleEditClick = (st) => {
    setEditingScrId(st.id);
    setConfirmArchiveId(null);
    const expiryDate =
      st.pfa_expiry_date ||
      (/^\d{4}-\d{2}-\d{2}$/.test(String(st.pfa_expiry || "").trim())
        ? String(st.pfa_expiry).trim()
        : "");
    setScrForm({
      staffName: st.staff_name || "",
      staffRole: st.staff_role || "Early Years Practitioner",
      startDate: st.start_date || ukTodayISO(),
      vettingRef: st.vetting_ref || "",
      dbsCheckDate: st.dbs_check_date || "",
      dbsObtainedBy: st.dbs_obtained_by || "",
      qualificationLevel: st.qualification_level || "Level 3",
      hasQtsEypsEyts: Boolean(st.has_qts_eyps_eyts),
      pfaIssueDate: st.pfa_issue_date || "",
      pfaExpiryDate: expiryDate,
      sgTrainingDate: st.sg_training_date || "",
      sgExpiry: st.sg_expiry || "",
      identityChecked: Boolean(st.identity_checked),
      referencesVerified: Boolean(st.references_verified),
      supervisedOnly: Boolean(st.supervised_only),
    });
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        editFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        const nameInput = editFormRef.current?.querySelector("#scr-name");
        if (nameInput && typeof nameInput.focus === "function") {
          nameInput.focus({ preventScroll: true });
        }
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingScrId(null);
    setScrForm(emptyScrForm());
  };

  const handleSaveScr = async (e) => {
    e.preventDefault();
    if (!scrForm.staffName.trim() || !scrForm.vettingRef.trim()) {
      notify("error", "Please enter staff full name and DBS check reference.");
      return;
    }

    const payload = {
      staff_name: scrForm.staffName.trim(),
      staff_role: scrForm.staffRole.trim() || "Early Years Practitioner",
      start_date: scrForm.startDate || null,
      vetting_ref: scrForm.vettingRef.trim(),
      dbs_check_date: scrForm.dbsCheckDate || null,
      dbs_obtained_by: scrForm.dbsObtainedBy.trim() || profile?.full_name || "Manager",
      qualification_level: scrForm.qualificationLevel.trim() || null,
      has_qts_eyps_eyts: Boolean(scrForm.hasQtsEypsEyts),
      pfa_issue_date: scrForm.pfaIssueDate || null,
      pfa_expiry_date: scrForm.pfaExpiryDate || null,
      pfa_expiry: scrForm.pfaExpiryDate || "None",
      sg_training_date: scrForm.sgTrainingDate || null,
      sg_expiry: scrForm.sgExpiry.trim() || "Active",
      identity_checked: Boolean(scrForm.identityChecked),
      references_verified: Boolean(scrForm.referencesVerified),
      supervised_only: Boolean(scrForm.supervisedOnly),
      verified_by: profile?.full_name || "Manager",
    };

    if (isStandalonePreview) {
      if (editingScrId) {
        setPreviewStaff((prev) =>
          prev.map((row) => (row.id === editingScrId ? { ...row, ...payload } : row))
        );
      } else {
        setPreviewStaff((prev) => [
          ...prev,
          { id: "st-" + Date.now(), archived: false, ...payload },
        ]);
      }
      setEditingScrId(null);
      setScrForm(emptyScrForm());
      return;
    }

    setScrBusy(true);
    try {
      if (editingScrId) {
        await supabaseFetch(`/rest/v1/scr_entries?id=eq.${editingScrId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        if (typeof setStaffList === "function") {
          setStaffList((prev) =>
            prev.map((row) => (row.id === editingScrId ? { ...row, ...payload } : row))
          );
        }
        if (typeof appendAudit === "function") {
          await appendAudit("SCR", `Updated SCR record for ${payload.staff_name}`);
        }
        notify("success", `Updated SCR record for ${payload.staff_name}.`);
      } else {
        const created = await supabaseFetch("/rest/v1/scr_entries", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            setting_id: profile.setting_id,
            archived: false,
            ...payload,
          }),
        });
        if (Array.isArray(created) && created[0] && typeof setStaffList === "function") {
          setStaffList((prev) => [...prev, created[0]]);
        }
        if (typeof appendAudit === "function") {
          await appendAudit("SCR", `Added SCR record for ${payload.staff_name} (DBS ${payload.vetting_ref})`);
        }
        notify("success", `Added ${payload.staff_name} to the Single Central Record.`);
      }

      if (typeof onRefreshFloorPfa === "function") {
        await onRefreshFloorPfa();
      }
      setEditingScrId(null);
      setScrForm(emptyScrForm());
    } catch (err) {
      console.error("SCR save failed:", err);
      notify("error", typeof formatError === "function" ? formatError(err) : "Could not save SCR record.");
    } finally {
      setScrBusy(false);
    }
  };

  const handleToggleArchive = async (st) => {
    const nextArchived = !st.archived;
    const nowIso = new Date().toISOString();

    if (isStandalonePreview) {
      setPreviewStaff((prev) =>
        prev.map((row) =>
          row.id === st.id
            ? { ...row, archived: nextArchived, archived_at: nextArchived ? nowIso : null }
            : row
        )
      );
      setConfirmArchiveId(null);
      return;
    }

    try {
      await supabaseFetch(`/rest/v1/scr_entries?id=eq.${st.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          archived: nextArchived,
          archived_at: nextArchived ? nowIso : null,
          archived_by: nextArchived ? profile?.id || null : null,
        }),
      });
      if (typeof setStaffList === "function") {
        setStaffList((prev) =>
          prev.map((row) =>
            row.id === st.id
              ? { ...row, archived: nextArchived, archived_at: nextArchived ? nowIso : null }
              : row
          )
        );
      }
      if (typeof onRefreshFloorPfa === "function") {
        await onRefreshFloorPfa();
      }
      if (typeof appendAudit === "function") {
        await appendAudit(
          "SCR",
          `${nextArchived ? "Archived" : "Restored"} staff member ${st.staff_name} (past attendance preserved)`
        );
      }
      setConfirmArchiveId(null);
      notify(
        "success",
        nextArchived
          ? `${st.staff_name} archived. Past attendance history is preserved.`
          : `${st.staff_name} restored to active staff.`
      );
    } catch (err) {
      console.error("Archive SCR failed:", err);
      notify("error", typeof formatError === "function" ? formatError(err) : "Could not update archive status.");
    }
  };

  const body = (
    <div className="space-y-6">
      {/* 1. STAFF ON THE FLOOR (Visible to all staff via non-sensitive RPC) */}
      <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-stone-900">Staff on the Floor</h2>
            <p className="text-xs text-stone-500">
              Sign active staff into rooms for live EYFS ratios and Paediatric First Aid (PFA) cover.
            </p>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
            {activeOpenAtt.length} signed in
          </span>
        </div>

        {floorRoster.length === 0 ? (
          <p className="text-sm text-stone-500">
            No active staff recorded yet.
            {isManagerOrDsl ? " Add a staff member in the Single Central Record below." : ""}
          </p>
        ) : (
          <div className="divide-y divide-stone-100">
            {floorRoster.map((st) => {
              const openAtt = activeOpenAtt.find((r) => r.staff_id === st.id);
              const activeRoom = openAtt ? activeRooms.find((r) => r.id === openAtt.room_id) : null;
              const selectedRoomId = activeRoomChoice[st.id] || activeRooms[0]?.id || "";
              const pfaBadge =
                st.pfa_status === "valid"
                  ? { label: "PFA valid", tone: "bg-emerald-100 text-emerald-900" }
                  : st.pfa_status === "expiring_soon"
                  ? { label: "PFA expiring soon", tone: "bg-amber-100 text-amber-950" }
                  : { label: "PFA expired", tone: "bg-red-100 text-red-900" };

              return (
                <div key={st.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-stone-900">{st.staff_name}</p>
                      <span className="text-xs text-stone-500">· {st.staff_role}</span>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${pfaBadge.tone}`}>
                        {pfaBadge.label}
                      </span>
                      {st.supervised_only && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-950">
                          Supervised only
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500">
                      {openAtt
                        ? `Signed in to ${activeRoom?.name || "room"} since ${formatDateTimeUK(openAtt.signed_in_at)}`
                        : "Not signed in"}
                    </p>
                  </div>

                  {openAtt ? (
                    <button
                      type="button"
                      onClick={() => handleSignOutClick(openAtt, st.staff_name)}
                      className="min-h-[44px] px-4 rounded-lg border border-stone-300 text-sm font-medium text-stone-800 hover:bg-stone-50"
                    >
                      Sign out
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Room for ${st.staff_name}`}
                        value={selectedRoomId}
                        onChange={(e) => handleRoomPick(st.id, e.target.value)}
                        className="min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        {activeRooms.length === 0 ? (
                          <option value="">No rooms</option>
                        ) : (
                          activeRooms.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))
                        )}
                      </select>
                      <button
                        type="button"
                        disabled={!selectedRoomId}
                        onClick={() => handleSignInClick(st, selectedRoomId)}
                        className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
                      >
                        Sign in
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. SINGLE CENTRAL RECORD (SCR) — Strictly Site Owner, Manager & DSL Only */}
      {isManagerOrDsl && (
        <section className="rounded-2xl bg-white border border-stone-200 p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-stone-900">
                Single Central Record (SCR) — EYFS para 3.17–3.20 ({visibleScrRows.length})
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Restricted to Site Owner, Manager, and DSL. Staff are archived rather than deleted to preserve attendance history.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">
                PFA valid: {pfaSummary.valid}
              </span>
              {pfaSummary.expiring > 0 && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 font-medium">
                  Expiring ≤60d: {pfaSummary.expiring}
                </span>
              )}
              {pfaSummary.expired > 0 && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-red-100 text-red-900 border border-red-200 font-medium">
                  Expired: {pfaSummary.expired}
                </span>
              )}
              {archivedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowArchived((v) => !v)}
                  className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
                >
                  {showArchived ? "Hide archived" : `Show archived (${archivedCount})`}
                </button>
              )}
            </div>
          </div>

          {/* SCR Table (tablet/desktop) & Stacked Cards (phones) */}
          {visibleScrRows.length === 0 ? (
            <p className="text-sm text-stone-500">
              No active SCR entries yet. Use the form below to add your first staff member.
            </p>
          ) : (
            <>
              <div className="md:hidden space-y-3" data-testid="scr-phone-cards">
                {visibleScrRows.map((st) => {
                  const pfaInfo = getPfaStatusInfo(st.pfa_expiry_date, st.pfa_expiry);
                  const isConfirming = confirmArchiveId === st.id;
                  return (
                    <article
                      key={`card-${st.id}`}
                      className={`rounded-xl border border-stone-200 p-3.5 space-y-2.5 text-xs ${
                        st.archived ? "bg-stone-50 opacity-75" : "bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-stone-900">
                            {st.staff_name}
                            {st.archived && (
                              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-stone-200 text-stone-700">
                                Archived
                              </span>
                            )}
                          </div>
                          <div className="text-stone-600">{st.staff_role}</div>
                          <div className="text-stone-500 mt-0.5">
                            Started: {formatDateUK(st.start_date)}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 inline-block px-2 py-0.5 rounded-full border text-[11px] font-medium ${pfaInfo.tone}`}
                        >
                          {pfaInfo.label}
                        </span>
                      </div>

                      {st.supervised_only && (
                        <div>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 text-[11px] font-medium">
                            Supervised only
                          </span>
                        </div>
                      )}

                      <dl className="grid grid-cols-1 gap-1.5 border-t border-stone-100 pt-2 text-stone-700">
                        <div className="flex justify-between gap-2">
                          <dt className="text-stone-500">DBS check</dt>
                          <dd className="text-right">
                            <span className="font-mono">{st.vetting_ref || "—"}</span>
                            <div className="text-stone-500">
                              {st.dbs_check_date ? formatDateUK(st.dbs_check_date) : "Date not set"}
                              {st.dbs_obtained_by ? ` · ${st.dbs_obtained_by}` : ""}
                            </div>
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-stone-500">Qualification</dt>
                          <dd className="text-right">
                            {st.qualification_level || "—"}
                            {st.has_qts_eyps_eyts ? " (QTS/EYPS/EYTS)" : ""}
                          </dd>
                        </div>
                        {st.pfa_issue_date && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-stone-500">PFA certificate</dt>
                            <dd className="text-right">Cert: {formatDateUK(st.pfa_issue_date)}</dd>
                          </div>
                        )}
                        <div className="flex justify-between gap-2">
                          <dt className="text-stone-500">Safeguarding</dt>
                          <dd className="text-right">
                            Trained: {formatDateUK(st.sg_training_date)}
                            {st.sg_expiry ? ` · Exp: ${formatDateUK(st.sg_expiry)}` : ""}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2.5">
                        <button
                          type="button"
                          onClick={() => handleEditClick(st)}
                          className="flex-1 min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-[#0B5D44] hover:bg-stone-50"
                        >
                          Edit
                        </button>
                        {!isConfirming ? (
                          <button
                            type="button"
                            onClick={() => setConfirmArchiveId(st.id)}
                            className="flex-1 min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
                          >
                            {st.archived ? "Restore" : "Archive"}
                          </button>
                        ) : (
                          <div className="flex flex-1 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleArchive(st)}
                              className="flex-1 min-h-[44px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-medium"
                            >
                              Confirm {st.archived ? "restore" : "archive"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmArchiveId(null)}
                              className="min-h-[44px] px-2.5 rounded-lg border border-stone-300 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500">
                      <th className="py-2 pr-3 font-medium">Staff &amp; Start Date</th>
                      <th className="py-2 pr-3 font-medium">Job Role</th>
                      <th className="py-2 pr-3 font-medium">DBS Check</th>
                      <th className="py-2 pr-3 font-medium">Qualification</th>
                      <th className="py-2 pr-3 font-medium">PFA Certificate</th>
                      <th className="py-2 pr-3 font-medium">Safeguarding</th>
                      <th className="py-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {visibleScrRows.map((st) => {
                      const pfaInfo = getPfaStatusInfo(st.pfa_expiry_date, st.pfa_expiry);
                      const isConfirming = confirmArchiveId === st.id;
                      return (
                        <tr key={st.id} className={st.archived ? "bg-stone-50 opacity-70" : ""}>
                          <td className="py-2.5 pr-3">
                            <div className="font-semibold text-stone-900">
                              {st.staff_name}
                              {st.archived && (
                                <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-stone-200 text-stone-700">
                                  Archived
                                </span>
                              )}
                            </div>
                            <div className="text-stone-500">
                              Started: {formatDateUK(st.start_date)}
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 text-stone-700">
                            <div>{st.staff_role}</div>
                            {st.supervised_only && (
                              <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 text-[11px] font-medium">
                                Supervised only
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-stone-700">
                            <div className="font-mono">{st.vetting_ref || "—"}</div>
                            <div className="text-stone-500">
                              {st.dbs_check_date ? formatDateUK(st.dbs_check_date) : "Date not set"}
                              {st.dbs_obtained_by ? ` · ${st.dbs_obtained_by}` : ""}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              {st.dbs_certificate_path && (
                                <PrivateMediaPreview
                                  supabaseUrl={supabaseUrl}
                                  anonKey={supabaseAnonKey}
                                  accessToken={accessToken}
                                  bucket="scr-documents"
                                  objectPath={st.dbs_certificate_path}
                                  label={st.dbs_certificate_name || "DBS cert"}
                                  isDocument={true}
                                />
                              )}
                              <label className="text-[11px] font-medium text-stone-700 underline cursor-pointer hover:text-stone-900">
                                {uploadingCertKey === `${st.id}:dbs`
                                  ? "Uploading..."
                                  : st.dbs_certificate_path
                                  ? "Replace DBS"
                                  : "Upload DBS"}
                                <input
                                  type="file"
                                  accept="application/pdf,image/jpeg,image/png,image/webp"
                                  className="sr-only"
                                  disabled={uploadingCertKey === `${st.id}:dbs`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = "";
                                    if (file) handleUploadCertificate(st, "dbs", file);
                                  }}
                                />
                              </label>
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 text-stone-700">
                            {st.qualification_level || "—"}
                            {st.has_qts_eyps_eyts ? " (QTS/EYPS/EYTS)" : ""}
                          </td>
                          <td className="py-2.5 pr-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-medium ${pfaInfo.tone}`}
                            >
                              {pfaInfo.label}
                            </span>
                            {st.pfa_issue_date && (
                              <div className="text-stone-500 mt-0.5">
                                Cert: {formatDateUK(st.pfa_issue_date)}
                              </div>
                            )}
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              {st.pfa_certificate_path && (
                                <PrivateMediaPreview
                                  supabaseUrl={supabaseUrl}
                                  anonKey={supabaseAnonKey}
                                  accessToken={accessToken}
                                  bucket="scr-documents"
                                  objectPath={st.pfa_certificate_path}
                                  label={st.pfa_certificate_name || "PFA cert"}
                                  isDocument={true}
                                />
                              )}
                              <label className="text-[11px] font-medium text-stone-700 underline cursor-pointer hover:text-stone-900">
                                {uploadingCertKey === `${st.id}:pfa`
                                  ? "Uploading..."
                                  : st.pfa_certificate_path
                                  ? "Replace PFA"
                                  : "Upload PFA"}
                                <input
                                  type="file"
                                  accept="application/pdf,image/jpeg,image/png,image/webp"
                                  className="sr-only"
                                  disabled={uploadingCertKey === `${st.id}:pfa`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = "";
                                    if (file) handleUploadCertificate(st, "pfa", file);
                                  }}
                                />
                              </label>
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 text-stone-700">
                            <div>Trained: {formatDateUK(st.sg_training_date)}</div>
                            {st.sg_expiry && (
                              <div className="text-stone-500">Exp: {formatDateUK(st.sg_expiry)}</div>
                            )}
                          </td>
                          <td className="py-2.5 whitespace-nowrap">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditClick(st)}
                                className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-[#0B5D44] hover:bg-stone-50"
                              >
                                Edit
                              </button>
                              {!isConfirming ? (
                                <button
                                  type="button"
                                  onClick={() => setConfirmArchiveId(st.id)}
                                  className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
                                >
                                  {st.archived ? "Restore" : "Archive"}
                                </button>
                              ) : (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleArchive(st)}
                                    className="min-h-[44px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-medium"
                                  >
                                    Confirm {st.archived ? "restore" : "archive"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmArchiveId(null)}
                                    className="min-h-[44px] px-2.5 rounded-lg border border-stone-300 text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Add / Edit SCR Form */}
          <form
            ref={editFormRef}
            onSubmit={handleSaveScr}
            className="border-t border-stone-200 pt-5 scroll-mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-stone-900">
                {editingScrId
                  ? `Edit Staff Member: ${scrForm.staffName || "SCR Entry"}`
                  : "Add Staff Member to Single Central Record"}
              </h3>
              {editingScrId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div>
              <label htmlFor="scr-name" className="block text-xs font-medium text-stone-700 mb-1">
                Full name *
              </label>
              <input
                id="scr-name"
                required
                value={scrForm.staffName}
                onChange={(e) => setScrForm({ ...scrForm, staffName: e.target.value })}
                placeholder="e.g. Emma Lee"
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-role" className="block text-xs font-medium text-stone-700 mb-1">
                Job role *
              </label>
              <input
                id="scr-role"
                required
                value={scrForm.staffRole}
                onChange={(e) => setScrForm({ ...scrForm, staffRole: e.target.value })}
                placeholder="e.g. Early Years Practitioner"
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-start" className="block text-xs font-medium text-stone-700 mb-1">
                Start date
              </label>
              <input
                id="scr-start"
                type="date"
                value={scrForm.startDate}
                onChange={(e) => setScrForm({ ...scrForm, startDate: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-dbs-ref" className="block text-xs font-medium text-stone-700 mb-1">
                DBS check reference *
              </label>
              <input
                id="scr-dbs-ref"
                required
                value={scrForm.vettingRef}
                onChange={(e) => setScrForm({ ...scrForm, vettingRef: e.target.value })}
                placeholder="e.g. 001849203841"
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-dbs-date" className="block text-xs font-medium text-stone-700 mb-1">
                DBS date obtained
              </label>
              <input
                id="scr-dbs-date"
                type="date"
                value={scrForm.dbsCheckDate}
                onChange={(e) => setScrForm({ ...scrForm, dbsCheckDate: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-dbs-by" className="block text-xs font-medium text-stone-700 mb-1">
                DBS obtained by
              </label>
              <input
                id="scr-dbs-by"
                value={scrForm.dbsObtainedBy}
                onChange={(e) => setScrForm({ ...scrForm, dbsObtainedBy: e.target.value })}
                placeholder={profile?.full_name || "Manager name"}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-qual" className="block text-xs font-medium text-stone-700 mb-1">
                Qualification level
              </label>
              <select
                id="scr-qual"
                value={scrForm.qualificationLevel}
                onChange={(e) => setScrForm({ ...scrForm, qualificationLevel: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
              >
                <option>Level 3</option>
                <option>Level 2</option>
                <option>Level 4 / 5</option>
                <option>Level 6 / Degree</option>
                <option>Unqualified / Apprentice</option>
              </select>
            </div>

            <div>
              <label htmlFor="scr-pfa-issue" className="block text-xs font-medium text-stone-700 mb-1">
                PFA certificate date
              </label>
              <input
                id="scr-pfa-issue"
                type="date"
                value={scrForm.pfaIssueDate}
                onChange={(e) => setScrForm({ ...scrForm, pfaIssueDate: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-pfa-exp" className="block text-xs font-medium text-stone-700 mb-1">
                PFA expiry date
              </label>
              <input
                id="scr-pfa-exp"
                type="date"
                value={scrForm.pfaExpiryDate}
                onChange={(e) => setScrForm({ ...scrForm, pfaExpiryDate: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-sg-date" className="block text-xs font-medium text-stone-700 mb-1">
                Safeguarding training date
              </label>
              <input
                id="scr-sg-date"
                type="date"
                value={scrForm.sgTrainingDate}
                onChange={(e) => setScrForm({ ...scrForm, sgTrainingDate: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="scr-sg-exp" className="block text-xs font-medium text-stone-700 mb-1">
                Safeguarding expiry (optional)
              </label>
              <input
                id="scr-sg-exp"
                type="date"
                value={scrForm.sgExpiry}
                onChange={(e) => setScrForm({ ...scrForm, sgExpiry: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-4 pt-1 text-xs">
              <label className="flex items-center gap-2 min-h-[36px]">
                <input
                  type="checkbox"
                  checked={scrForm.identityChecked}
                  onChange={(e) => setScrForm({ ...scrForm, identityChecked: e.target.checked })}
                />
                Identity checked
              </label>
              <label className="flex items-center gap-2 min-h-[36px]">
                <input
                  type="checkbox"
                  checked={scrForm.referencesVerified}
                  onChange={(e) => setScrForm({ ...scrForm, referencesVerified: e.target.checked })}
                />
                References verified
              </label>
              <label className="flex items-center gap-2 min-h-[36px]">
                <input
                  type="checkbox"
                  checked={scrForm.hasQtsEypsEyts}
                  onChange={(e) => setScrForm({ ...scrForm, hasQtsEypsEyts: e.target.checked })}
                />
                Holds QTS / EYPS / EYTS (1:13 for 3+)
              </label>
              <label className="flex items-center gap-2 min-h-[36px] text-amber-900 font-medium">
                <input
                  type="checkbox"
                  checked={scrForm.supervisedOnly}
                  onChange={(e) => setScrForm({ ...scrForm, supervisedOnly: e.target.checked })}
                />
                Supervised only (never counts in ratios)
              </label>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 pt-1">
              <button
                type="submit"
                disabled={scrBusy}
                className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
              >
                {scrBusy
                  ? "Saving..."
                  : editingScrId
                  ? "Save SCR changes"
                  : "Add staff member to SCR"}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );

  if (isStandalonePreview) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] p-4 sm:p-6 font-sans text-stone-900">
        <div className="max-w-6xl mx-auto">{body}</div>
      </div>
    );
  }

  return body;
}
