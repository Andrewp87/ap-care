import React, { useState } from "react";

// ============================================================================
// AP Care — Phase 1.2: Child Contacts & Household Details (EYFS para 3.99)
// Reusable structured editor for both Enrol Child and Edit Child Profile:
//   - Parents / carers (multiple): name, address, phone, parental responsibility
//   - Anyone else with parental responsibility (multiple)
//   - Who the child normally lives with
//   - Emergency contacts (multiple): name, relationship, phone, priority order
//   - Expected attendance days (Mon–Fri)
//   - Authorised collectors (multiple): name, relationship, phone
// ============================================================================

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

function makeKey(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function sortEmergencyContacts(list) {
  const arr = Array.isArray(list) ? list : [];
  return [...arr].sort((a, b) => {
    const pa = Number.isFinite(Number(a?.priority)) ? Number(a.priority) : 999;
    const pb = Number.isFinite(Number(b?.priority)) ? Number(b.priority) : 999;
    return pa - pb;
  });
}

export function hasValidEmergencyContact(list) {
  if (!Array.isArray(list) || list.length === 0) return false;
  return list.some(
    (ec) => Boolean(String(ec?.name || "").trim()) && Boolean(String(ec?.phone || "").trim())
  );
}

export function createEmptyContactsState(isNewEnrolment = true) {
  return {
    parents: [
      {
        _key: makeKey("par"),
        name: "",
        phone: "",
        address: "",
        parental_responsibility: true,
      },
    ],
    otherPr: [],
    livesWith: "",
    emergencyContacts: isNewEnrolment
      ? [
          { _key: makeKey("ec"), name: "", relationship: "", phone: "", priority: 1 },
          { _key: makeKey("ec"), name: "", relationship: "", phone: "", priority: 2 },
        ]
      : [],
    expectedDays: isNewEnrolment ? ["Mon", "Tue", "Wed"] : [],
    collectors: isNewEnrolment
      ? [{ _key: makeKey("col"), name: "", relationship: "", phone: "" }]
      : [],
  };
}

/**
 * Normalises a child database row into structured editor state.
 * Preserves legacy guardian_name/guardian_phone and string authorised_collectors
 * when newer JSONB columns are empty (e.g. Arthur Pendleton / Test Guardian Sarah).
 */
export function normalizeChildContacts(child) {
  if (!child) return createEmptyContactsState(false);

  const rawParents = Array.isArray(child.parents_details) ? child.parents_details : [];
  let parents = rawParents.map((p) => ({
    _key: makeKey("par"),
    name: String(p?.name || ""),
    phone: String(p?.phone || ""),
    address: String(p?.address || ""),
    parental_responsibility: p?.parental_responsibility !== false,
  }));

  if (parents.length === 0 && String(child.guardian_name || "").trim()) {
    parents = [
      {
        _key: makeKey("par"),
        name: String(child.guardian_name || ""),
        phone: String(child.guardian_phone || ""),
        address: "",
        parental_responsibility: true,
      },
    ];
  }

  const rawOtherPr = Array.isArray(child.other_pr_contacts) ? child.other_pr_contacts : [];
  const otherPr = rawOtherPr.map((p) => ({
    _key: makeKey("opr"),
    name: String(p?.name || ""),
    relationship: String(p?.relationship || ""),
    phone: String(p?.phone || ""),
    address: String(p?.address || ""),
  }));

  const rawEc = sortEmergencyContacts(child.emergency_contacts);
  const emergencyContacts = rawEc.map((ec, idx) => ({
    _key: makeKey("ec"),
    name: String(ec?.name || ""),
    relationship: String(ec?.relationship || ""),
    phone: String(ec?.phone || ""),
    priority: Number.isFinite(Number(ec?.priority)) && Number(ec.priority) > 0
      ? Number(ec.priority)
      : idx + 1,
  }));

  const rawStructuredCollectors = Array.isArray(child.authorised_collectors_structured)
    ? child.authorised_collectors_structured
    : [];
  let collectors = rawStructuredCollectors.map((col) => ({
    _key: makeKey("col"),
    name: String(col?.name || ""),
    relationship: String(col?.relationship || ""),
    phone: String(col?.phone || ""),
  }));

  if (collectors.length === 0 && Array.isArray(child.authorised_collectors)) {
    collectors = child.authorised_collectors
      .map((name) => String(name || "").trim())
      .filter(Boolean)
      .map((name) => ({
        _key: makeKey("col"),
        name,
        relationship: "",
        phone: "",
      }));
  }

  const expectedDays = Array.isArray(child.expected_days)
    ? child.expected_days.filter((d) => WEEKDAYS.includes(d))
    : [];

  return {
    parents,
    otherPr,
    livesWith: String(child.lives_with || ""),
    emergencyContacts,
    expectedDays,
    collectors,
  };
}

/**
 * Produces a clean Supabase payload for public.children.
 * Keeps legacy guardian_name, guardian_phone, and authorised_collectors string array
 * in sync so sign_out_child_safe() continues to work without any breaking changes.
 */
export function buildContactsPayload(state) {
  const parents_details = (state?.parents || [])
    .map((p) => ({
      name: String(p.name || "").trim(),
      phone: String(p.phone || "").trim(),
      address: String(p.address || "").trim(),
      parental_responsibility: Boolean(p.parental_responsibility),
    }))
    .filter((p) => p.name || p.phone || p.address);

  const other_pr_contacts = (state?.otherPr || [])
    .map((p) => ({
      name: String(p.name || "").trim(),
      relationship: String(p.relationship || "").trim(),
      phone: String(p.phone || "").trim(),
      address: String(p.address || "").trim(),
    }))
    .filter((p) => p.name || p.relationship || p.phone || p.address);

  const emergency_contacts = (state?.emergencyContacts || [])
    .map((ec) => ({
      name: String(ec.name || "").trim(),
      relationship: String(ec.relationship || "").trim(),
      phone: String(ec.phone || "").trim(),
    }))
    .filter((ec) => ec.name || ec.relationship || ec.phone)
    .map((ec, idx) => ({
      ...ec,
      priority: idx + 1,
    }));

  const authorised_collectors_structured = (state?.collectors || [])
    .map((col) => ({
      name: String(col.name || "").trim(),
      relationship: String(col.relationship || "").trim(),
      phone: String(col.phone || "").trim(),
    }))
    .filter((col) => col.name || col.relationship || col.phone);

  // Deduplicated string array kept in sync for sign_out_child_safe RPC
  const authorised_collectors = authorised_collectors_structured
    .map((col) => col.name)
    .filter((v, i, arr) => Boolean(v) && arr.indexOf(v) === i);

  const expected_days = WEEKDAYS.filter((d) =>
    Array.isArray(state?.expectedDays) ? state.expectedDays.includes(d) : false
  );

  const primaryParent = parents_details[0] || null;

  return {
    parents_details,
    other_pr_contacts,
    lives_with: String(state?.livesWith || "").trim() || null,
    emergency_contacts,
    expected_days,
    authorised_collectors_structured,
    authorised_collectors,
    guardian_name: primaryParent ? primaryParent.name : null,
    guardian_phone: primaryParent ? primaryParent.phone || null : null,
  };
}

// Sample state used ONLY when previewed standalone outside src/App.jsx
const PREVIEW_INITIAL_STATE = normalizeChildContacts({
  guardian_name: "Test Guardian Sarah",
  guardian_phone: "07700 900123",
  lives_with: "Both parents",
  expected_days: ["Mon", "Tue", "Wed"],
  emergency_contacts: [
    { name: "David Pendleton", relationship: "Father", phone: "07700 900456", priority: 1 },
    { name: "Margaret Smith", relationship: "Grandmother", phone: "07700 900789", priority: 2 },
  ],
  authorised_collectors_structured: [
    { name: "Test Guardian Sarah", relationship: "Mother", phone: "07700 900123" },
    { name: "Margaret Smith", relationship: "Grandmother", phone: "07700 900789" },
  ],
});

export default function ChildContactsFields({
  value = null,
  onChange = null,
  requireMinimums = false,
  idPrefix = "cc",
}) {
  const isStandalonePreview = !value || typeof onChange !== "function";
  const [previewState, setPreviewState] = useState(PREVIEW_INITIAL_STATE);

  const state = isStandalonePreview ? previewState : value;
  const update = (updater) => {
    const next = typeof updater === "function" ? updater(state) : updater;
    if (isStandalonePreview) setPreviewState(next);
    else onChange(next);
  };

  // --- Helpers for Parents / Carers ---
  const addParent = () => {
    update((prev) => ({
      ...prev,
      parents: [
        ...(prev.parents || []),
        { _key: makeKey("par"), name: "", phone: "", address: "", parental_responsibility: true },
      ],
    }));
  };

  const updateParent = (idx, field, val) => {
    update((prev) => ({
      ...prev,
      parents: (prev.parents || []).map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }));
  };

  const removeParent = (idx) => {
    update((prev) => ({
      ...prev,
      parents: (prev.parents || []).filter((_, i) => i !== idx),
    }));
  };

  // --- Helpers for Others with PR ---
  const addOtherPr = () => {
    update((prev) => ({
      ...prev,
      otherPr: [
        ...(prev.otherPr || []),
        { _key: makeKey("opr"), name: "", relationship: "", phone: "", address: "" },
      ],
    }));
  };

  const updateOtherPr = (idx, field, val) => {
    update((prev) => ({
      ...prev,
      otherPr: (prev.otherPr || []).map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    }));
  };

  const removeOtherPr = (idx) => {
    update((prev) => ({
      ...prev,
      otherPr: (prev.otherPr || []).filter((_, i) => i !== idx),
    }));
  };

  // --- Helpers for Emergency Contacts (with priority order) ---
  const addEmergencyContact = () => {
    update((prev) => {
      const nextList = [
        ...(prev.emergencyContacts || []),
        {
          _key: makeKey("ec"),
          name: "",
          relationship: "",
          phone: "",
          priority: (prev.emergencyContacts || []).length + 1,
        },
      ];
      return { ...prev, emergencyContacts: nextList };
    });
  };

  const updateEmergencyContact = (idx, field, val) => {
    update((prev) => ({
      ...prev,
      emergencyContacts: (prev.emergencyContacts || []).map((row, i) =>
        i === idx ? { ...row, [field]: val } : row
      ),
    }));
  };

  const moveEmergencyContact = (idx, direction) => {
    update((prev) => {
      const list = [...(prev.emergencyContacts || [])];
      const target = idx + direction;
      if (target < 0 || target >= list.length) return prev;
      const tmp = list[idx];
      list[idx] = list[target];
      list[target] = tmp;
      return {
        ...prev,
        emergencyContacts: list.map((ec, i) => ({ ...ec, priority: i + 1 })),
      };
    });
  };

  const removeEmergencyContact = (idx) => {
    update((prev) => ({
      ...prev,
      emergencyContacts: (prev.emergencyContacts || [])
        .filter((_, i) => i !== idx)
        .map((ec, i) => ({ ...ec, priority: i + 1 })),
    }));
  };

  // --- Helpers for Authorised Collectors ---
  const addCollector = () => {
    update((prev) => ({
      ...prev,
      collectors: [
        ...(prev.collectors || []),
        { _key: makeKey("col"), name: "", relationship: "", phone: "" },
      ],
    }));
  };

  const updateCollector = (idx, field, val) => {
    update((prev) => ({
      ...prev,
      collectors: (prev.collectors || []).map((row, i) =>
        i === idx ? { ...row, [field]: val } : row
      ),
    }));
  };

  const removeCollector = (idx) => {
    update((prev) => ({
      ...prev,
      collectors: (prev.collectors || []).filter((_, i) => i !== idx),
    }));
  };

  // --- Helper for Expected Days ---
  const toggleDay = (day) => {
    update((prev) => {
      const current = Array.isArray(prev.expectedDays) ? prev.expectedDays : [];
      const next = current.includes(day)
        ? current.filter((d) => d !== day)
        : WEEKDAYS.filter((d) => d === day || current.includes(d));
      return { ...prev, expectedDays: next };
    });
  };

  const hasAnyEmergency = hasValidEmergencyContact(state.emergencyContacts);

  const body = (
    <div className="space-y-4">
      {/* 1. Expected Attendance Days */}
      <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-2">
        <span className="block text-sm font-semibold text-stone-900">
          Expected attendance days
        </span>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((day) => {
            const active = (state.expectedDays || []).includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDay(day)}
                className={
                  "min-h-[44px] px-4 rounded-lg text-sm font-medium border transition-colors " +
                  (active
                    ? "bg-[#0B5D44] text-white border-[#0B5D44]"
                    : "bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100")
                }
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Parents / Carers & Household */}
      <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              Parents / Carers (EYFS para 3.99)
            </h3>
            <p className="text-xs text-stone-500">
              Add every parent or carer with their address, phone, and parental responsibility status.
            </p>
          </div>
          <button
            type="button"
            onClick={addParent}
            className="min-h-[44px] px-3 rounded-lg border border-[#0B5D44] text-[#0B5D44] text-xs font-semibold hover:bg-emerald-50"
          >
            + Add parent / carer
          </button>
        </div>

        {(state.parents || []).length === 0 ? (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
            No parent or carer added yet.
          </p>
        ) : (
          <div className="space-y-3">
            {(state.parents || []).map((p, idx) => (
              <div
                key={p._key || idx}
                className="rounded-lg border border-stone-200 bg-stone-50 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-700">
                    Parent / Carer {idx + 1}
                    {idx === 0 && requireMinimums ? " (Primary *)" : ""}
                  </span>
                  {(!requireMinimums || (state.parents || []).length > 1) && (
                    <button
                      type="button"
                      onClick={() => removeParent(idx)}
                      className="min-h-[44px] px-2.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor={`${idPrefix}-par-name-${idx}`}
                      className="block text-xs font-medium text-stone-700 mb-1"
                    >
                      Full name {idx === 0 && requireMinimums ? "*" : ""}
                    </label>
                    <input
                      id={`${idPrefix}-par-name-${idx}`}
                      required={requireMinimums && idx === 0}
                      value={p.name}
                      onChange={(e) => updateParent(idx, "name", e.target.value)}
                      placeholder="e.g. Sarah Pendleton"
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${idPrefix}-par-phone-${idx}`}
                      className="block text-xs font-medium text-stone-700 mb-1"
                    >
                      Phone number {idx === 0 && requireMinimums ? "*" : ""}
                    </label>
                    <input
                      id={`${idPrefix}-par-phone-${idx}`}
                      type="tel"
                      required={requireMinimums && idx === 0}
                      value={p.phone}
                      onChange={(e) => updateParent(idx, "phone", e.target.value)}
                      placeholder="e.g. 07700 900123"
                      className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor={`${idPrefix}-par-addr-${idx}`}
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    Home address {idx === 0 && requireMinimums ? "*" : ""}
                  </label>
                  <input
                    id={`${idPrefix}-par-addr-${idx}`}
                    required={requireMinimums && idx === 0}
                    value={p.address}
                    onChange={(e) => updateParent(idx, "address", e.target.value)}
                    placeholder="Street, town, postcode"
                    className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 min-h-[36px] text-xs font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={Boolean(p.parental_responsibility)}
                    onChange={(e) =>
                      updateParent(idx, "parental_responsibility", e.target.checked)
                    }
                  />
                  Holds Parental Responsibility (PR)
                </label>
              </div>
            ))}
          </div>
        )}

        <div className="pt-1">
          <label
            htmlFor={`${idPrefix}-lives-with`}
            className="block text-xs font-medium text-stone-700 mb-1"
          >
            Who the child normally lives with {requireMinimums ? "*" : ""}
          </label>
          <input
            id={`${idPrefix}-lives-with`}
            required={requireMinimums}
            value={state.livesWith}
            onChange={(e) => update((prev) => ({ ...prev, livesWith: e.target.value }))}
            placeholder="e.g. Both parents / Mother / Shared care"
            className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
          />
        </div>
      </div>

      {/* 3. Anyone Else with Parental Responsibility */}
      <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              Anyone else with parental responsibility
            </h3>
            <p className="text-xs text-stone-500">
              Optional — e.g. special guardian, non-resident parent, or local authority contact.
            </p>
          </div>
          <button
            type="button"
            onClick={addOtherPr}
            className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-stone-800 text-xs font-semibold hover:bg-stone-50"
          >
            + Add person with PR
          </button>
        </div>

        {(state.otherPr || []).length === 0 ? (
          <p className="text-xs text-stone-500">No other person with parental responsibility recorded.</p>
        ) : (
          <div className="space-y-3">
            {(state.otherPr || []).map((p, idx) => (
              <div
                key={p._key || idx}
                className="rounded-lg border border-stone-200 bg-stone-50 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-700">
                    Other PR Holder {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeOtherPr(idx)}
                    className="min-h-[44px] px-2.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    placeholder="Full name"
                    value={p.name}
                    onChange={(e) => updateOtherPr(idx, "name", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <input
                    placeholder="Relationship"
                    value={p.relationship}
                    onChange={(e) => updateOtherPr(idx, "relationship", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={p.phone}
                    onChange={(e) => updateOtherPr(idx, "phone", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
                <input
                  placeholder="Address (optional)"
                  value={p.address}
                  onChange={(e) => updateOtherPr(idx, "address", e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Emergency Contacts (Priority Order) */}
      <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              Emergency Contacts — Priority Order {requireMinimums ? "(min 2 required)" : ""}
            </h3>
            <p className="text-xs text-stone-500">
              Use Up / Down to set who staff should call first in an emergency.
            </p>
          </div>
          <button
            type="button"
            onClick={addEmergencyContact}
            className="min-h-[44px] px-3 rounded-lg border border-[#0B5D44] text-[#0B5D44] text-xs font-semibold hover:bg-emerald-50"
          >
            + Add emergency contact
          </button>
        </div>

        {!hasAnyEmergency && (
          <div className="rounded-lg border-2 border-[#B42318] bg-red-50 p-2.5 text-xs font-semibold text-red-900">
            Missing emergency contact — add at least one emergency contact with a name and phone number.
          </div>
        )}

        {(state.emergencyContacts || []).length === 0 ? (
          <p className="text-xs text-stone-500">No emergency contacts recorded.</p>
        ) : (
          <div className="space-y-2.5">
            {(state.emergencyContacts || []).map((ec, idx) => (
              <div
                key={ec._key || idx}
                className="rounded-lg border border-stone-200 bg-stone-50 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-200 text-stone-800">
                    Priority {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEmergencyContact(idx, -1)}
                      aria-label={`Move emergency contact ${idx + 1} up`}
                      className="min-h-[44px] px-2.5 rounded-lg border border-stone-300 bg-white text-xs font-medium disabled:opacity-40"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      disabled={idx === (state.emergencyContacts || []).length - 1}
                      onClick={() => moveEmergencyContact(idx, 1)}
                      aria-label={`Move emergency contact ${idx + 1} down`}
                      className="min-h-[44px] px-2.5 rounded-lg border border-stone-300 bg-white text-xs font-medium disabled:opacity-40"
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEmergencyContact(idx)}
                      className="min-h-[44px] px-2.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    required={requireMinimums && idx < 2}
                    placeholder={`Contact ${idx + 1} name${requireMinimums && idx < 2 ? " *" : ""}`}
                    value={ec.name}
                    onChange={(e) => updateEmergencyContact(idx, "name", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <input
                    placeholder="Relationship"
                    value={ec.relationship}
                    onChange={(e) => updateEmergencyContact(idx, "relationship", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <input
                    type="tel"
                    required={requireMinimums && idx < 2}
                    placeholder={`Phone${requireMinimums && idx < 2 ? " *" : ""}`}
                    value={ec.phone}
                    onChange={(e) => updateEmergencyContact(idx, "phone", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Authorised Collectors (Separate Entries) */}
      <div className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">
              Authorised Collectors
            </h3>
            <p className="text-xs text-stone-500">
              People permitted to collect this child (used for sign-out checks).
            </p>
          </div>
          <button
            type="button"
            onClick={addCollector}
            className="min-h-[44px] px-3 rounded-lg border border-[#0B5D44] text-[#0B5D44] text-xs font-semibold hover:bg-emerald-50"
          >
            + Add collector
          </button>
        </div>

        {(state.collectors || []).length === 0 ? (
          <p className="text-xs text-stone-500">No authorised collectors listed.</p>
        ) : (
          <div className="space-y-2.5">
            {(state.collectors || []).map((col, idx) => (
              <div
                key={col._key || idx}
                className="rounded-lg border border-stone-200 bg-stone-50 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-700">
                    Collector {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCollector(idx)}
                    className="min-h-[44px] px-2.5 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    placeholder="Full name"
                    value={col.name}
                    onChange={(e) => updateCollector(idx, "name", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <input
                    placeholder="Relationship"
                    value={col.relationship}
                    onChange={(e) => updateCollector(idx, "relationship", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={col.phone}
                    onChange={(e) => updateCollector(idx, "phone", e.target.value)}
                    className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (isStandalonePreview) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] p-4 sm:p-6 font-sans text-stone-900">
        <div className="max-w-3xl mx-auto space-y-3">
          <h1 className="text-base font-semibold">
            Child Contacts &amp; Household Fields — Preview
          </h1>
          {body}
        </div>
      </div>
    );
  }

  return body;
}
