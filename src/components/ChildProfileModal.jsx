import React, { useEffect, useMemo, useState } from "react";
import { analyzeSleepSession } from "../lib/sleepGaps";
import {
  describeReferrals,
  getSafeguardingEntries,
  needsReferralCheck,
} from "../lib/referrals";
import {
  SEVERITY_LABELS,
  classifyChildAllergies,
  normalizeStructuredAllergies,
} from "../lib/allergies";
import AllergyEntriesEditor from "./AllergyEntriesEditor";
// ============================================================================
// AP Care — Unified Child Profile Modal (Task 4.4 + Phase 1.2 EYFS para 3.99)
// - Displays parents/carers, others with PR, who child lives with,
//   priority-ordered emergency contacts, expected days, and structured collectors
// - Shows a prominent "Missing emergency contact" warning when none exist
// - Edit & PIN tab lets staff add, edit, reorder, and remove every contact entry
// - Dates formatted in UK English (Europe/London): "30 Dec 2026" / "30 Dec 2026, 10:34"
// - Self-contained: contact helpers and editor are included directly in this file
//   so it compiles and previews cleanly without external relative imports.
// ============================================================================

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

function makeKey(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function sortEmergencyContacts(list) {
  const arr = Array.isArray(list) ? list : [];
  return [...arr].sort((a, b) => {
    const pa = Number.isFinite(Number(a?.priority)) ? Number(a.priority) : 999;
    const pb = Number.isFinite(Number(b?.priority)) ? Number(b.priority) : 999;
    return pa - pb;
  });
}

function hasValidEmergencyContact(list) {
  if (!Array.isArray(list) || list.length === 0) return false;
  return list.some(
    (ec) => Boolean(String(ec?.name || "").trim()) && Boolean(String(ec?.phone || "").trim())
  );
}

/**
 * Normalises a child database row into structured editor state.
 * Preserves legacy guardian_name/guardian_phone and string authorised_collectors
 * when newer JSONB columns are empty.
 */
function normalizeChildContacts(child) {
  if (!child) {
    return {
      parents: [],
      otherPr: [],
      livesWith: "",
      emergencyContacts: [],
      expectedDays: [],
      collectors: [],
    };
  }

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
    priority:
      Number.isFinite(Number(ec?.priority)) && Number(ec.priority) > 0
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
function buildContactsPayload(state) {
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

/**
 * Inlined structured editor for EYFS para 3.99 child contacts & household details.
 */
function ChildContactsFields({
  value,
  onChange,
  requireMinimums = false,
  idPrefix = "cc",
}) {
  const state = value || {
    parents: [],
    otherPr: [],
    livesWith: "",
    emergencyContacts: [],
    expectedDays: [],
    collectors: [],
  };

  const update = (updater) => {
    if (typeof onChange !== "function") return;
    const next = typeof updater === "function" ? updater(state) : updater;
    onChange(next);
  };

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

  const addEmergencyContact = () => {
    update((prev) => ({
      ...prev,
      emergencyContacts: [
        ...(prev.emergencyContacts || []),
        {
          _key: makeKey("ec"),
          name: "",
          relationship: "",
          phone: "",
          priority: (prev.emergencyContacts || []).length + 1,
        },
      ],
    }));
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

  return (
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
}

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

function calculateAgeInMonths(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  return months;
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

function cleanTel(phone) {
  return String(phone || "").replace(/[^\d+]/g, "");
}

const PREVIEW_SAMPLE_CHILD = {
  id: "preview-child-1",
  first_name: "Arthur",
  last_name: "Pendleton",
  date_of_birth: "2024-06-15",
  room_id: "preview-room-1",
  allergies: "Dairy (mild rash)",
  weaning_stage: "Family foods (choking-safe prep)",
  expected_days: ["Mon", "Tue", "Wed"],
  guardian_name: "Test Guardian Sarah",
  guardian_phone: "07700 900123",
  lives_with: "Both parents",
  parents_details: [],
  other_pr_contacts: [],
  emergency_contacts: [],
  authorised_collectors: ["Test Guardian Sarah"],
  authorised_collectors_structured: [],
};

const PREVIEW_SAMPLE_ROOMS = [
  { id: "preview-room-1", name: "Buttercups", age_band: "age2" },
];

export default function ChildProfileModal({
  child,
  rooms = [],
  staffOptions = [],
  isSignedIn = false,
  childAttendance = [],
  medConsents = [],
  medLogs = [],
  accidentReports = [],
  sleepLogs = [],
  sleepChecks = [],
  sleepCheckIntervalMin = 10,
  observations = [],
  ilpPlans = [],
  twoYearChecks = [],
  safeguardingRecords = [],
  isManagerOrDsl = true,
  isSiteOwnerOrDsl = true,
  editChildForm = null,
  setEditChildForm = null,
  editChildBusy = false,
  onUpdateChild = null,
  onArchiveChild = null,
  newPin1 = "",
  setNewPin1 = null,
  newPin2 = "",
  setNewPin2 = null,
  pinError = "",
  pinBusy = false,
  onResetPin = null,
  onClose = null,
}) {
  const isStandalonePreview = !child;
  const activeChild = child || PREVIEW_SAMPLE_CHILD;
  const activeRooms = isStandalonePreview ? PREVIEW_SAMPLE_ROOMS : rooms;

  const [activeSubTab, setActiveSubTab] = useState("overview");
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [showUnsavedPrompt, setShowUnsavedPrompt] = useState(false);

  const [localEditForm, setLocalEditForm] = useState(() => ({
    firstName: activeChild.first_name || "",
    lastName: activeChild.last_name || "",
    dob: activeChild.date_of_birth || "",
    roomId: activeChild.room_id || "",
    keyPersonId: activeChild.key_person_id || "",
    keyPersonName: activeChild.key_person_name || "",
    allergies: activeChild.allergies || "",
    allergiesStructured: normalizeStructuredAllergies(activeChild.allergies_structured),
    weaningStage: activeChild.weaning_stage || "",
    photoConsent: Boolean(activeChild.photo_consent),
  }));

  const [editContacts, setEditContacts] = useState(() =>
    normalizeChildContacts(activeChild)
  );

  // Keep structured contacts form synced when switching children or after saving
  useEffect(() => {
    setEditContacts(normalizeChildContacts(activeChild));
    setShowUnsavedPrompt(false);
  }, [
    activeChild.id,
    activeChild.parents_details,
    activeChild.other_pr_contacts,
    activeChild.lives_with,
    activeChild.emergency_contacts,
    activeChild.expected_days,
    activeChild.authorised_collectors_structured,
    activeChild.authorised_collectors,
    activeChild.guardian_name,
    activeChild.guardian_phone,
  ]);

  const currentEditForm = editChildForm || localEditForm;
  const updateEditForm = setEditChildForm || setLocalEditForm;

  const stripContactKeys = (contacts) => ({
    parents: (contacts?.parents || []).map(({ _key, ...rest }) => rest),
    otherPr: (contacts?.otherPr || []).map(({ _key, ...rest }) => rest),
    livesWith: String(contacts?.livesWith || "").trim(),
    emergencyContacts: (contacts?.emergencyContacts || []).map(({ _key, ...rest }) => rest),
    expectedDays: Array.isArray(contacts?.expectedDays) ? contacts.expectedDays : [],
    collectors: (contacts?.collectors || []).map(({ _key, ...rest }) => rest),
  });

  const baselineEditSnapshot = useMemo(
    () =>
      JSON.stringify({
        firstName: String(activeChild.first_name || "").trim(),
        lastName: String(activeChild.last_name || "").trim(),
        dob: String(activeChild.date_of_birth || ""),
        roomId: String(activeChild.room_id || ""),
        keyPersonId: String(activeChild.key_person_id || ""),
        keyPersonName: String(activeChild.key_person_name || "").trim(),
        allergies: String(activeChild.allergies || "").trim(),
        allergiesStructured: normalizeStructuredAllergies(activeChild.allergies_structured),
        weaningStage: String(activeChild.weaning_stage || ""),
        photoConsent: Boolean(activeChild.photo_consent),
        contacts: stripContactKeys(normalizeChildContacts(activeChild)),
      }),
    [activeChild]
  );

  const currentEditSnapshot = useMemo(
    () =>
      JSON.stringify({
        firstName: String(currentEditForm?.firstName || "").trim(),
        lastName: String(currentEditForm?.lastName || "").trim(),
        dob: String(currentEditForm?.dob || ""),
        roomId: String(currentEditForm?.roomId || ""),
        keyPersonId: String(currentEditForm?.keyPersonId || ""),
        keyPersonName: String(currentEditForm?.keyPersonName || "").trim(),
        allergies: String(currentEditForm?.allergies || "").trim(),
        allergiesStructured: normalizeStructuredAllergies(currentEditForm?.allergiesStructured),
        weaningStage: String(currentEditForm?.weaningStage || ""),
        photoConsent: Boolean(currentEditForm?.photoConsent),
        contacts: stripContactKeys(editContacts),
      }),
    [currentEditForm, editContacts]
  );

  const hasUnsavedChanges =
    currentEditSnapshot !== baselineEditSnapshot ||
    Boolean(String(newPin1 || "").length > 0 || String(newPin2 || "").length > 0);

  const roomObj = useMemo(
    () => activeRooms.find((r) => r.id === activeChild.room_id) || null,
    [activeRooms, activeChild.room_id]
  );

  const ageMonths = calculateAgeInMonths(activeChild.date_of_birth);
  const allergyInfo = classifyChildAllergies(activeChild);
  const allergyText = allergyInfo.label;
  const hasAllergy = allergyInfo.hasAllergy;

  const childIdStr = String(activeChild.id || "");
  const childInitials =
    (
      ((activeChild.first_name || "")[0] || "") +
      "." +
      ((activeChild.last_name || "")[0] || "") +
      "."
    ).toUpperCase();

  // Normalised display data for Overview (preserves legacy fields seamlessly)
  const displayContacts = useMemo(
    () => normalizeChildContacts(activeChild),
    [activeChild]
  );
  const parentsList = displayContacts.parents;
  const otherPrList = displayContacts.otherPr;
  const emergencyList = sortEmergencyContacts(displayContacts.emergencyContacts);
  const collectorsList = displayContacts.collectors;
  const expectedDaysList = displayContacts.expectedDays;
  const missingEmergencyContact = !hasValidEmergencyContact(emergencyList);

  const recentAttendance = useMemo(
    () =>
      (childAttendance || [])
        .filter((r) => String(r.child_id) === childIdStr)
        .slice(0, 6),
    [childAttendance, childIdStr]
  );

  const childConsents = useMemo(
    () => (medConsents || []).filter((c) => String(c.child_id) === childIdStr),
    [medConsents, childIdStr]
  );

  const childDoses = useMemo(
    () =>
      (medLogs || [])
        .filter((l) => String(l.child_id) === childIdStr)
        .slice(0, 10),
    [medLogs, childIdStr]
  );

  const childAccidents = useMemo(
    () =>
      (accidentReports || [])
        .filter((a) => String(a.child_id) === childIdStr)
        .slice(0, 10),
    [accidentReports, childIdStr]
  );

  const childSleeps = useMemo(
    () =>
      (sleepLogs || [])
        .filter((s) => String(s.child_id) === childIdStr)
        .slice(0, 8),
    [sleepLogs, childIdStr]
  );

  const childObservations = useMemo(
    () =>
      (observations || [])
        .filter((o) => String(o.child_id) === childIdStr)
        .slice(0, 10),
    [observations, childIdStr]
  );

  const childApdr = useMemo(
    () => (ilpPlans || []).filter((p) => String(p.child_id) === childIdStr),
    [ilpPlans, childIdStr]
  );

  const childTwoYear = useMemo(
    () => (twoYearChecks || []).filter((t) => String(t.child_id) === childIdStr),
    [twoYearChecks, childIdStr]
  );

  const childSafeguarding = useMemo(() => {
    if (!isSiteOwnerOrDsl) return [];
    return (safeguardingRecords || []).filter(
      (s) =>
        String(s.child_id || "") === childIdStr ||
        (!s.child_id && s.child_initials === childInitials)
    );
  }, [safeguardingRecords, childIdStr, childInitials, isSiteOwnerOrDsl]);

  const tabs = [
    { id: "overview", label: "Overview & Contacts" },
    {
      id: "health",
      label:
        "Health & Sleep (" +
        (childConsents.length + childAccidents.length + childSleeps.length) +
        ")",
    },
    {
      id: "learning",
      label:
        "Learning & SEND (" +
        (childObservations.length + childApdr.length) +
        ")",
    },
    ...(isSiteOwnerOrDsl
      ? [
          {
            id: "safeguarding",
            label: "Safeguarding (" + childSafeguarding.length + ")",
          },
        ]
      : []),
    { id: "edit", label: "Edit & PIN" },
  ];

  const handleClose = () => {
    if (editChildBusy || pinBusy) return;
    if (hasUnsavedChanges) {
      setShowUnsavedPrompt(true);
      return;
    }
    if (typeof onClose === "function") onClose();
  };

  const handleDiscardAndClose = () => {
    setShowUnsavedPrompt(false);
    if (typeof setNewPin1 === "function") setNewPin1("");
    if (typeof setNewPin2 === "function") setNewPin2("");
    if (typeof onClose === "function") onClose();
  };

  useEffect(() => {
    if (isStandalonePreview) return;
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      if (showUnsavedPrompt) {
        setShowUnsavedPrompt(false);
        return;
      }
      if (editChildBusy || pinBusy) return;
      if (hasUnsavedChanges) {
        setShowUnsavedPrompt(true);
        return;
      }
      if (typeof onClose === "function") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isStandalonePreview, showUnsavedPrompt, editChildBusy, pinBusy, hasUnsavedChanges, onClose]);

  const handleFormSubmit = (e) => {
    const contactPayload = buildContactsPayload(editContacts);
    if (typeof onUpdateChild === "function") {
      onUpdateChild(e, contactPayload);
    } else {
      e.preventDefault();
    }
  };

  const handlePinSubmit = (e) => {
    if (typeof onResetPin === "function") {
      onResetPin(e);
    } else {
      e.preventDefault();
    }
  };

  return (
    <div
      className={
        isStandalonePreview
          ? "min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 font-sans text-stone-900"
          : "fixed inset-0 bg-black/45 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto"
      }
      onClick={(e) => {
        if (!isStandalonePreview && e.target === e.currentTarget) {
          handleClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label={
        "Child profile for " +
        activeChild.first_name +
        " " +
        activeChild.last_name
      }
    >
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl border border-stone-200 flex flex-col max-h-[92vh] overflow-hidden">
        {/* PINNED SAFETY HEADER */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-white space-y-2.5 shrink-0">
          {showUnsavedPrompt && (
            <div
              role="alertdialog"
              aria-label="Unsaved changes"
              className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950"
            >
              <span className="font-medium">
                You have unsaved changes to this child&apos;s profile. Discard them and close?
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowUnsavedPrompt(false)}
                  className="min-h-[44px] px-3 rounded-lg bg-white border border-amber-300 text-amber-950 font-medium hover:bg-amber-100"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={handleDiscardAndClose}
                  className="min-h-[44px] px-3 rounded-lg bg-[#B42318] text-white font-medium hover:bg-red-800"
                >
                  Discard changes
                </button>
              </div>
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-stone-900 leading-tight">
                {activeChild.first_name} {activeChild.last_name}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                DOB: {formatDateUK(activeChild.date_of_birth)} ·{" "}
                {ageMonths !== null ? ageMonths + " months" : "Age unknown"} ·{" "}
                {roomObj ? roomObj.name : "Unassigned room"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-50 shrink-0"
            >
              Close
            </button>
          </div>

          {/* Safety & Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={
                "text-xs font-medium px-2.5 py-1 rounded-full " +
                (isSignedIn
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-stone-100 text-stone-700")
              }
            >
              {isSignedIn ? "Currently signed in" : "Currently out"}
            </span>
            {hasAllergy ? (
              <span
                className={
                  allergyInfo.isSevere
                    ? "text-xs font-semibold px-2.5 py-1 rounded-full bg-[#B42318] text-white"
                    : "text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300"
                }
              >
                Allergy: {allergyText}
                {allergyInfo.needsSeverityConfirm ? " · Severity needs confirming" : ""}
              </span>
            ) : (
              <span className="text-xs px-2.5 py-1 rounded-full bg-stone-100 text-stone-600">
                No known allergies
              </span>
            )}
            {missingEmergencyContact && (
              <button
                type="button"
                onClick={() => setActiveSubTab("edit")}
                className="min-h-[32px] text-xs font-semibold px-2.5 py-1 rounded-full bg-[#B42318] text-white hover:bg-red-800"
              >
                Missing emergency contact
              </button>
            )}
            {activeChild.weaning_stage && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-sky-100 text-sky-900">
                Eating: {activeChild.weaning_stage}
              </span>
            )}
            <span
              className={
                "text-xs px-2.5 py-1 rounded-full " +
                (activeChild.key_person_name
                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium"
                  : "bg-stone-100 text-stone-600")
              }
            >
              Key person: {activeChild.key_person_name || "Not assigned"}
            </span>
            <span
              className={
                "text-xs px-2.5 py-1 rounded-full " +
                (activeChild.photo_consent
                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium"
                  : "bg-stone-100 text-stone-600")
              }
            >
              {activeChild.photo_consent ? "Photo consent: Yes" : "No photo consent"}
            </span>
          </div>

          {/* Modal Sub-Navigation Tabs */}
          <div className="overflow-x-auto -mx-4 px-4 sm:-mx-5 sm:px-5 pt-1">
            <div className="flex items-center gap-1.5 min-w-max">
              {tabs.map((tab) => {
                const isCurrent = activeSubTab === tab.id;
                const isSg = tab.id === "safeguarding";
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setActiveSubTab(tab.id)}
                    className={
                      "min-h-[44px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors " +
                      (isCurrent
                        ? isSg
                          ? "bg-[#B42318] text-white border-[#B42318]"
                          : "bg-[#0B5D44] text-white border-[#0B5D44]"
                        : isSg
                        ? "bg-red-50 text-red-900 border-red-200 hover:bg-red-100"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100")
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SCROLLABLE TAB BODY */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1 bg-[#FAF9F7]">
          {/* TAB 1: OVERVIEW & CONTACTS */}
          {activeSubTab === "overview" && (
            <div className="space-y-4">
              {/* Attendance & Expected Days */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Attendance &amp; Expected Days
                </h3>
                <p className="text-xs text-stone-600">
                  <strong>Expected days:</strong>{" "}
                  {expectedDaysList.length > 0
                    ? expectedDaysList.join(", ")
                    : "Not set"}
                </p>
                {recentAttendance.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No recent attendance records found.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100 text-xs">
                    {recentAttendance.map((att) => (
                      <div
                        key={att.id}
                        className="py-2 flex flex-wrap items-center justify-between gap-2"
                      >
                        <span>
                          <strong>In:</strong> {formatDateTimeUK(att.signed_in_at)}
                        </span>
                        <span>
                          {att.signed_out_at ? (
                            <>
                              <strong>Out:</strong>{" "}
                              {formatDateTimeUK(att.signed_out_at)}
                              {att.collected_by
                                ? " (" + att.collected_by + ")"
                                : ""}
                            </>
                          ) : (
                            <span className="text-emerald-700 font-semibold">
                              In setting now
                            </span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Parent / Carer & Household */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Parent / Carer &amp; Household (EYFS 2026 para 3.99)
                </h3>
                <p className="text-xs text-stone-700">
                  <strong>Normally lives with:</strong>{" "}
                  {activeChild.lives_with || "Not recorded"}
                </p>

                {parentsList.length > 0 ? (
                  <div className="space-y-2">
                    {parentsList.map((p, idx) => (
                      <div
                        key={p._key || idx}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {p.name || "Parent / Carer " + (idx + 1)}
                          </span>
                          {p.parental_responsibility ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                              Parental Responsibility
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 font-medium">
                              No PR recorded
                            </span>
                          )}
                        </div>
                        {p.address && (
                          <p className="text-stone-600">{p.address}</p>
                        )}
                        {p.phone && (
                          <p>
                            <a
                              href={"tel:" + cleanTel(p.phone)}
                              className="inline-flex items-center min-h-[36px] text-[#0B5D44] font-semibold underline"
                            >
                              Call {p.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-stone-500">
                    No parent or carer recorded yet.
                  </p>
                )}

                {otherPrList.length > 0 && (
                  <div className="border-t border-stone-100 pt-2.5 space-y-2">
                    <h4 className="text-xs font-semibold text-stone-700">
                      Others with Parental Responsibility ({otherPrList.length})
                    </h4>
                    {otherPrList.map((p, idx) => (
                      <div
                        key={p._key || idx}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {p.name || "PR Holder " + (idx + 1)}
                          {p.relationship ? (
                            <span className="font-normal text-stone-500">
                              {" · " + p.relationship}
                            </span>
                          ) : null}
                        </p>
                        {p.address && <p className="text-stone-600">{p.address}</p>}
                        {p.phone && (
                          <p>
                            <a
                              href={"tel:" + cleanTel(p.phone)}
                              className="inline-flex items-center min-h-[36px] text-[#0B5D44] font-semibold underline"
                            >
                              Call {p.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Emergency Contacts */}
              <section
                className={
                  "rounded-xl bg-white p-4 space-y-2.5 " +
                  (missingEmergencyContact
                    ? "border-2 border-[#B42318]"
                    : "border border-stone-200")
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-stone-900">
                    Emergency Contacts ({emergencyList.length})
                  </h3>
                  {missingEmergencyContact && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-900">
                      Missing emergency contact
                    </span>
                  )}
                </div>

                {missingEmergencyContact ? (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-900 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Missing emergency contact.</strong> Please add at least one emergency contact with a phone number.
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveSubTab("edit")}
                      className="min-h-[44px] px-3 rounded-lg bg-[#B42318] text-white font-semibold"
                    >
                      Add in Edit &amp; PIN
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {emergencyList.map((ec, idx) => (
                      <div
                        key={ec._key || idx}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-stone-900">
                            {ec.name || "Contact " + (idx + 1)}
                          </p>
                          <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-800 font-medium">
                            Priority {idx + 1}
                          </span>
                        </div>
                        {ec.relationship && (
                          <p className="text-stone-500">{ec.relationship}</p>
                        )}
                        {ec.phone && (
                          <p>
                            <a
                              href={"tel:" + cleanTel(ec.phone)}
                              className="inline-flex items-center min-h-[36px] text-[#0B5D44] font-semibold underline"
                            >
                              Call {ec.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Authorised Collectors */}
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Authorised Collectors ({collectorsList.length})
                </h3>
                {collectorsList.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No authorised collectors listed.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {collectorsList.map((col, idx) => (
                      <div
                        key={col._key || idx}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {col.name || "Collector " + (idx + 1)}
                        </p>
                        {col.relationship && (
                          <p className="text-stone-500">{col.relationship}</p>
                        )}
                        {col.phone && (
                          <p>
                            <a
                              href={"tel:" + cleanTel(col.phone)}
                              className="inline-flex items-center min-h-[36px] text-[#0B5D44] font-semibold underline"
                            >
                              Call {col.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 2: HEALTH & SLEEP */}
          {activeSubTab === "health" && (
            <div className="space-y-4">
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Medication Consents ({childConsents.length})
                </h3>
                {childConsents.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No medication consents recorded for this child.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childConsents.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {c.medicine_name} — {c.authorised_dose}
                        </p>
                        <p className="text-stone-600">
                          Signed by: {c.signed_by_parent || "—"}
                          {c.valid_to ? " · Valid to " + formatDateUK(c.valid_to) : ""}
                          {c.min_interval_hours
                            ? " · Min interval " + c.min_interval_hours + "h"
                            : ""}
                        </p>
                        {c.reason && (
                          <p className="text-stone-600">Reason: {c.reason}</p>
                        )}
                        {c.voided_at && (
                          <p className="text-[#B42318] font-semibold">
                            Voided ({formatDateTimeUK(c.voided_at)}): {c.void_reason || "No reason"}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Recent Medication Doses ({childDoses.length})
                </h3>
                {childDoses.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No medication doses recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childDoses.map((l) => (
                      <div
                        key={l.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-stone-900">
                          {l.medicine_name || l.medication_name} (
                          {l.dose_given || l.dosage})
                        </p>
                        <p className="text-stone-600">
                          Given by {l.administered_by || "Staff"}
                          {l.witnessed_by ? " · Witness: " + l.witnessed_by : ""}
                          {" · " + formatDateTimeUK(l.time_given || l.created_at)}
                        </p>
                        {l.voided_at && (
                          <p className="text-[#B42318] font-semibold">
                            Voided ({formatDateTimeUK(l.voided_at)}): {l.void_reason || "No reason"}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Accident &amp; Incident Reports ({childAccidents.length})
                </h3>
                {childAccidents.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No accident reports recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childAccidents.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {a.incident_type || "Accident / Injury"}
                          </span>
                          <span className="text-stone-500">
                            {a.accident_date
                              ? formatDateUK(a.accident_date) + (a.accident_time ? ", " + a.accident_time : "")
                              : formatDateTimeUK(a.created_at)}
                          </span>
                        </div>
                        <p className="text-stone-700">
                          <strong>Summary:</strong> {a.injury_summary}
                        </p>
                        <p className="text-stone-700">
                          <strong>First aid:</strong> {a.first_aid_given}
                        </p>
                        {(a.staff_involved || a.witnesses) && (
                          <p className="text-stone-600">
                            {a.staff_involved && (
                              <>
                                <strong>Staff involved:</strong> {a.staff_involved}
                              </>
                            )}
                            {a.staff_involved && a.witnesses ? " · " : ""}
                            {a.witnesses && (
                              <>
                                <strong>Witnesses:</strong> {a.witnesses}
                              </>
                            )}
                          </p>
                        )}
                        {a.serious_ofsted && (
                          <p className="text-red-800 font-semibold">
                            Serious Ofsted notification — Deadline:{" "}
                            {a.ofsted_deadline ? formatDateUK(a.ofsted_deadline) : "14 days"}
                            {a.ofsted_notified_at
                              ? " (Notified " + formatDateUK(a.ofsted_notified_at) + ")"
                              : " (Pending)"}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Recent Safer Sleep Sessions ({childSleeps.length})
                </h3>
                {childSleeps.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No sleep sessions recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childSleeps.map((s) => {
                      const a = analyzeSleepSession(
                        s,
                        (sleepChecks || []).filter((chk) => chk.sleep_log_id === s.id),
                        sleepCheckIntervalMin
                      );
                      return (
                        <div
                          key={s.id}
                          className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                        >
                          <p className="font-semibold text-stone-900">
                            {formatDateTimeUK(s.started_at || s.created_at)}
                            {s.ended_at ? " to " + formatDateTimeUK(s.ended_at) : " · Asleep now"}
                          </p>
                          <p className="text-stone-600">
                            {s.cot_identifier || "Cot"} · {a.totalDurationMinutes} min · Checks:{" "}
                            {a.checkCount} (
                            {a.usingCurrentPolicyFallback ? "using current policy interval" : "policy"}
                            : every {a.intervalMinutes} min)
                          </p>
                          {a.isFlagged && (
                            <p className="text-[#B42318] font-semibold">
                              {a.noChecksRecorded
                                ? "No checks recorded"
                                : "Missed checks: " + a.missedIntervalsCount + " · Longest gap: " + a.longestGapMinutes + " min"}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 3: LEARNING & SEND */}
          {activeSubTab === "learning" && (
            <div className="space-y-4">
              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  SEND &amp; APDR Cycles ({childApdr.length})
                </h3>
                {childApdr.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No active SEND / APDR cycles for this child.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childApdr.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {p.area_of_need}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-medium">
                            {p.apdr_stage}
                          </span>
                        </div>
                        {p.assess?.summary && (
                          <p className="text-stone-700">
                            <strong>Assessment summary:</strong> {p.assess.summary}
                          </p>
                        )}
                        {p.targets && (
                          <p className="text-stone-700">
                            <strong>Targets:</strong> {p.targets}
                          </p>
                        )}
                        {p.strategies && (
                          <p className="text-stone-700">
                            <strong>Strategies:</strong> {p.strategies}
                          </p>
                        )}
                        <p className="text-stone-500">
                          Lead: {p.responsible_lead || "—"}
                          {p.review_date ? " · Review: " + formatDateUK(p.review_date) : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Two-Year Progress Checks ({childTwoYear.length})
                </h3>
                {childTwoYear.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No two-year progress checks recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childTwoYear.map((t) => {
                      const pa = t.prime_areas || {};
                      return (
                        <div
                          key={t.id}
                          className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                        >
                          <p className="font-semibold text-stone-900">
                            Completed:{" "}
                            {t.completed_date
                              ? formatDateUK(t.completed_date)
                              : formatDateTimeUK(t.created_at)}
                            {t.health_visitor_date
                              ? " · Health Visitor: " + formatDateUK(t.health_visitor_date)
                              : ""}
                          </p>
                          {(pa.communication_language || pa.communication) && (
                            <p className="text-stone-700">
                              <strong>C&amp;L:</strong>{" "}
                              {pa.communication_language || pa.communication}
                            </p>
                          )}
                          {t.delay_concerns && (
                            <p className="text-amber-900">
                              <strong>Delay concerns:</strong> {t.delay_concerns}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-xl bg-white border border-stone-200 p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900">
                  Recent ITMP Observations &amp; Home Voice ({childObservations.length})
                </h3>
                {childObservations.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No observations recorded yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {childObservations.map((o) => (
                      <div
                        key={o.id}
                        className="rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-stone-900">
                            {o.developmental_area || "Observation"}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {o.source_type === "parent" && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                                Home Voice
                              </span>
                            )}
                            {o.flag_for_discussion && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                                Flagged
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-stone-700">
                          {o.notice || o.what_child_can_do}
                        </p>
                        {(o.respond || o.next_steps) && (
                          <p className="text-stone-600">
                            <strong>Next steps:</strong> {o.respond || o.next_steps}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 4: SAFEGUARDING (DSL & SITE OWNER ONLY) */}
          {activeSubTab === "safeguarding" && isSiteOwnerOrDsl && (
            <section className="rounded-xl bg-white border-2 border-red-200 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[#B42318]">
                  Safeguarding Vault Records ({childSafeguarding.length})
                </h3>
                <p className="text-xs text-stone-500">
                  Restricted view — visible only to Designated Safeguarding Lead
                  (DSL) and Site Owner.
                </p>
              </div>
              {childSafeguarding.length === 0 ? (
                <p className="text-xs text-stone-500">
                  No safeguarding records logged for this child.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {childSafeguarding.map((rec) => {
                    const entries = getSafeguardingEntries(rec);
                    return (
                      <div
                        key={rec.id}
                        className="rounded-lg border border-red-200 bg-red-50/50 p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-semibold text-red-950">
                            {rec.category || "Concern"} ({rec.status || "Open"})
                          </span>
                          <span className="text-stone-500">
                            {rec.incident_date
                              ? formatDateUK(rec.incident_date)
                              : formatDateTimeUK(rec.created_at)}
                          </span>
                        </div>
                        {needsReferralCheck(rec) && (
                          <p className="text-amber-900 bg-amber-50 border border-amber-300 rounded px-2 py-1 font-medium">
                            Saved while referral boxes were missing — check referrals in the DSL Vault.
                          </p>
                        )}
                        <p className="text-stone-800">{rec.chronology_note}</p>
                        {rec.action_taken && (
                          <p className="text-stone-700">
                            <strong>Action taken:</strong> {rec.action_taken}
                          </p>
                        )}
                        <p className="text-stone-700">
                          <strong>Referred to:</strong> {describeReferrals(rec.referrals)}
                        </p>
                        {rec.anatomical_zone && !/^none/i.test(rec.anatomical_zone) && (
                          <p className="text-stone-700">
                            <strong>Body map:</strong> {rec.anatomical_zone}
                          </p>
                        )}
                        {rec.outcome && (
                          <p className="text-stone-700">
                            <strong>Outcome:</strong> {rec.outcome}
                          </p>
                        )}
                        {entries.length > 1 && (
                          <div className="mt-2 pt-2 border-t border-red-200/80 space-y-1.5">
                            <p className="font-semibold text-red-950">
                              Dated chronology ({entries.length} entries)
                            </p>
                            <ol className="space-y-1.5">
                              {entries.map((entry, idx) => (
                                <li
                                  key={entry.id || `${rec.id}-c-${idx}`}
                                  className="rounded border border-stone-200 bg-white/90 p-2 space-y-0.5"
                                >
                                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-stone-500">
                                    <span className="font-medium text-stone-800">
                                      {entry.date
                                        ? formatDateUK(entry.date)
                                        : formatDateTimeUK(entry.at)}
                                      {entry.by ? ` · ${entry.by}` : ""}
                                    </span>
                                    {entry.status && (
                                      <span className="font-semibold text-red-900">
                                        {entry.status}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-stone-800">{entry.note}</p>
                                  {entry.action_taken && (
                                    <p className="text-stone-700">
                                      Action: {entry.action_taken}
                                    </p>
                                  )}
                                  {entry.outcome && (
                                    <p className="text-stone-700">
                                      Closure outcome: {entry.outcome}
                                    </p>
                                  )}
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 5: EDIT & PIN */}
          {activeSubTab === "edit" && (
            <div className="space-y-4">
              {currentEditForm && (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
                    <h3 className="text-sm font-semibold text-stone-900">
                      Core Child Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          First name *
                        </label>
                        <input
                          required
                          value={currentEditForm.firstName}
                          onChange={(e) =>
                            updateEditForm({
                              ...currentEditForm,
                              firstName: e.target.value,
                            })
                          }
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Last name *
                        </label>
                        <input
                          required
                          value={currentEditForm.lastName}
                          onChange={(e) =>
                            updateEditForm({
                              ...currentEditForm,
                              lastName: e.target.value,
                            })
                          }
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Date of birth *
                        </label>
                        <input
                          type="date"
                          max={ukTodayISO()}
                          required
                          value={currentEditForm.dob}
                          onChange={(e) =>
                            updateEditForm({
                              ...currentEditForm,
                              dob: e.target.value,
                            })
                          }
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Room
                        </label>
                        <select
                          value={currentEditForm.roomId}
                          onChange={(e) =>
                            updateEditForm({
                              ...currentEditForm,
                              roomId: e.target.value,
                            })
                          }
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                        >
                          <option value="">Unassigned</option>
                          {activeRooms.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="edit-key-person" className="block text-xs font-medium mb-1">
                        Key person (EYFS 2026 para 3.35)
                      </label>
                      {staffOptions.length > 0 ? (
                        <select
                          id="edit-key-person"
                          value={currentEditForm.keyPersonId || ""}
                          onChange={(e) => {
                            const id = e.target.value;
                            const found = staffOptions.find((s) => String(s.id) === String(id));
                            updateEditForm({
                              ...currentEditForm,
                              keyPersonId: id,
                              keyPersonName: found ? found.staff_name : "",
                            });
                          }}
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                        >
                          <option value="">Not assigned</option>
                          {staffOptions.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.staff_name}
                              {st.staff_role ? ` (${st.staff_role})` : ""}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="edit-key-person"
                          placeholder="e.g. Pat Sample"
                          value={currentEditForm.keyPersonName || ""}
                          onChange={(e) =>
                            updateEditForm({
                              ...currentEditForm,
                              keyPersonId: "",
                              keyPersonName: e.target.value,
                            })
                          }
                          className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                        />
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Allergies
                      </label>
                      <input
                        value={currentEditForm.allergies}
                        onChange={(e) =>
                          updateEditForm({
                            ...currentEditForm,
                            allergies: e.target.value,
                          })
                        }
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                      {allergyInfo.needsSeverityConfirm && (
                        <p className="mt-1 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5">
                          Severity needs confirming: add a structured allergy entry below and choose Mild, Moderate or Severe.
                        </p>
                      )}
                    </div>
                    <AllergyEntriesEditor
                      entries={currentEditForm.allergiesStructured || []}
                      onChange={(nextEntries) =>
                        updateEditForm({
                          ...currentEditForm,
                          allergiesStructured: nextEntries,
                        })
                      }
                      idPrefix="edit-allergy"
                    />
                    {allergyInfo.entries.length > 0 && (
                      <div className="rounded-lg border border-stone-200 bg-stone-50 p-2.5 text-xs space-y-1">
                        <p className="font-semibold text-stone-700">Saved Allergy Plans</p>
                        {allergyInfo.entries.map((entry, idx) => (
                          <p key={`saved-al-${idx}`} className="text-stone-700">
                            <strong>{entry.allergen}</strong> ({SEVERITY_LABELS[entry.severity] || entry.severity})
                            {entry.symptoms ? ` · Symptoms: ${entry.symptoms}` : ""}
                            {entry.action_plan ? ` · Plan: ${entry.action_plan}` : ""}
                            {entry.medicine ? ` · Medicine: ${entry.medicine}` : ""}
                            {entry.review_date ? ` · Review: ${formatDateUK(entry.review_date)}` : ""}
                          </p>
                        ))}
                      </div>
                    )}
                    <div>
                      <label htmlFor="edit-weaning-stage" className="block text-xs font-medium mb-1">
                        Weaning / eating stage (EYFS 3.67)
                      </label>
                      <select
                        id="edit-weaning-stage"
                        value={currentEditForm.weaningStage || ""}
                        onChange={(e) =>
                          updateEditForm({
                            ...currentEditForm,
                            weaningStage: e.target.value,
                          })
                        }
                        className="w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm bg-white"
                      >
                        <option value="">Select stage...</option>
                        {currentEditForm.weaningStage &&
                          ![
                            "Milk only (under 6m)",
                            "First tastes / smooth purees",
                            "Mashed & soft finger foods",
                            "Family foods (choking-safe prep)",
                          ].includes(currentEditForm.weaningStage) && (
                            <option value={currentEditForm.weaningStage}>
                              {currentEditForm.weaningStage}
                            </option>
                          )}
                        <option value="Milk only (under 6m)">Milk only (under 6m)</option>
                        <option value="First tastes / smooth purees">First tastes / smooth purees</option>
                        <option value="Mashed & soft finger foods">Mashed &amp; soft finger foods</option>
                        <option value="Family foods (choking-safe prep)">Family foods (choking-safe prep)</option>
                      </select>
                    </div>
                    <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                      <label className="flex items-start gap-2.5 text-xs text-stone-800 cursor-pointer">
                        <input
                          id="edit-photo-consent"
                          type="checkbox"
                          checked={Boolean(currentEditForm.photoConsent)}
                          onChange={(e) =>
                            updateEditForm({
                              ...currentEditForm,
                              photoConsent: e.target.checked,
                            })
                          }
                          className="mt-0.5"
                        />
                        <span>
                          <strong>Parent / carer photo consent recorded (UK GDPR)</strong>
                          <span className="block text-[11px] text-stone-600 mt-0.5">
                            Required before staff can attach photos to observations or daily updates. Unticking hides photos from the Parent Portal immediately.
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Structured EYFS para 3.99 Contacts & Household Editor */}
                  <ChildContactsFields
                    value={editContacts}
                    onChange={setEditContacts}
                    requireMinimums={false}
                    idPrefix="edit"
                  />

                  <div className="rounded-xl bg-white border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      disabled={editChildBusy}
                      className="min-h-[44px] px-5 rounded-lg bg-[#0B5D44] text-white text-sm font-medium hover:bg-[#094a36] disabled:opacity-50"
                    >
                      {editChildBusy ? "Saving..." : "Save child details"}
                    </button>
                    {isManagerOrDsl && !confirmArchive && (
                      <button
                        type="button"
                        disabled={editChildBusy}
                        onClick={() => setConfirmArchive(true)}
                        className="min-h-[44px] px-4 rounded-lg border border-red-300 text-red-800 text-sm font-medium hover:bg-red-50"
                      >
                        Archive child
                      </button>
                    )}
                    {isManagerOrDsl && confirmArchive && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-red-800 font-medium">
                          Archive this child?
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmArchive(false)}
                          className="min-h-[44px] px-3 rounded-lg border border-stone-300 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={editChildBusy}
                          onClick={() => {
                            if (typeof onArchiveChild === "function") {
                              onArchiveChild();
                            }
                          }}
                          className="min-h-[44px] px-3 rounded-lg bg-[#B42318] text-white text-xs font-medium"
                        >
                          Confirm archive
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              )}

              {isManagerOrDsl && (
                <form
                  onSubmit={handlePinSubmit}
                  className="rounded-xl bg-white border border-stone-200 p-4 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-stone-900">
                    Set / reset 4-digit Collection PIN
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="rp-1" className="block text-xs font-medium mb-1">
                        New 4-digit PIN
                      </label>
                      <input
                        id="rp-1"
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        value={newPin1}
                        onChange={(e) => {
                          if (typeof setNewPin1 === "function") {
                            setNewPin1(e.target.value.replace(/\D/g, "").slice(0, 4));
                          }
                        }}
                        className="pin-masked w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="rp-2" className="block text-xs font-medium mb-1">
                        Confirm PIN
                      </label>
                      <input
                        id="rp-2"
                        name="collection-pin"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="one-time-code"
                        value={newPin2}
                        onChange={(e) => {
                          if (typeof setNewPin2 === "function") {
                            setNewPin2(e.target.value.replace(/\D/g, "").slice(0, 4));
                          }
                        }}
                        className="pin-masked w-full min-h-[44px] rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                  </div>
                  {pinError && <p className="text-sm text-red-700">{pinError}</p>}
                  <button
                    type="submit"
                    disabled={pinBusy}
                    className="min-h-[44px] px-4 rounded-lg bg-[#0B5D44] text-white text-sm font-medium"
                  >
                    {pinBusy ? "Saving..." : "Save new PIN"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
