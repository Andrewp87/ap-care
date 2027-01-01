import React from "react";
import { ALLERGY_SEVERITIES, createEmptyAllergyEntry } from "../lib/allergies";

export default function AllergyEntriesEditor({
  entries = [],
  onChange,
  idPrefix = "allergy",
}) {
  const list = Array.isArray(entries) ? entries : [];

  const updateRow = (idx, patch) => {
    const next = list.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onChange(next);
  };

  const addRow = () => {
    onChange([...list, createEmptyAllergyEntry()]);
  };

  const removeRow = (idx) => {
    onChange(list.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-stone-800">
          Structured Allergy Entries ({list.length})
        </p>
        <button
          type="button"
          onClick={addRow}
          className="min-h-[36px] px-3 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-800 hover:bg-stone-50"
        >
          + Add allergy
        </button>
      </div>
      {list.length === 0 ? (
        <p className="text-xs text-stone-500">
          Add one entry per allergy so severity is confirmed explicitly by staff.
        </p>
      ) : (
        <div className="space-y-2.5">
          {list.map((entry, idx) => (
            <div
              key={`${idPrefix}-${idx}`}
              className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-stone-700">
                  Allergy #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  className="text-xs text-red-700 hover:underline px-2 py-1"
                >
                  Remove allergy
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor={`${idPrefix}-allergen-${idx}`} className="block text-xs font-medium mb-1">
                    Allergen *
                  </label>
                  <input
                    id={`${idPrefix}-allergen-${idx}`}
                    required
                    placeholder="e.g. Peanut, Cow's milk, Egg"
                    value={entry.allergen || ""}
                    onChange={(e) => updateRow(idx, { allergen: e.target.value })}
                    className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor={`${idPrefix}-severity-${idx}`} className="block text-xs font-medium mb-1">
                    Severity *
                  </label>
                  <select
                    id={`${idPrefix}-severity-${idx}`}
                    required
                    value={entry.severity || ""}
                    onChange={(e) => updateRow(idx, { severity: e.target.value })}
                    className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  >
                    <option value="">Choose severity...</option>
                    {ALLERGY_SEVERITIES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${idPrefix}-symptoms-${idx}`} className="block text-xs font-medium mb-1">
                    Symptoms
                  </label>
                  <input
                    id={`${idPrefix}-symptoms-${idx}`}
                    placeholder="e.g. Hives, swelling, wheezing"
                    value={entry.symptoms || ""}
                    onChange={(e) => updateRow(idx, { symptoms: e.target.value })}
                    className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor={`${idPrefix}-medicine-${idx}`} className="block text-xs font-medium mb-1">
                    Medicine
                  </label>
                  <input
                    id={`${idPrefix}-medicine-${idx}`}
                    placeholder="e.g. EpiPen Jr 150mcg, Piriton"
                    value={entry.medicine || ""}
                    onChange={(e) => updateRow(idx, { medicine: e.target.value })}
                    className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${idPrefix}-plan-${idx}`} className="block text-xs font-medium mb-1">
                    Action plan
                  </label>
                  <input
                    id={`${idPrefix}-plan-${idx}`}
                    placeholder="e.g. Administer EpiPen Jr, call 999, inform parent"
                    value={entry.action_plan || ""}
                    onChange={(e) => updateRow(idx, { action_plan: e.target.value })}
                    className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor={`${idPrefix}-review-${idx}`} className="block text-xs font-medium mb-1">
                    Review date
                  </label>
                  <input
                    id={`${idPrefix}-review-${idx}`}
                    type="date"
                    value={entry.review_date || ""}
                    onChange={(e) => updateRow(idx, { review_date: e.target.value })}
                    className="w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
