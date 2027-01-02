import React, { useState } from "react";

// ============================================================================
// Sapling by AP Care — UK Early Years Interactive Body Map (EYFS 2026)
// - Front & Back silhouette SVG where staff tap directly to mark injury sites
// - Used on both Accident / Injury reports and Existing Injuries (from home)
// - Stores normalised percentage coordinates (0–100) + anatomical region + type
// - Supports readOnly display mode inside saved report cards
// ============================================================================

const INJURY_TYPES = [
  "Bruise",
  "Graze / Scrape",
  "Cut",
  "Bump / Swelling",
  "Redness / Mark",
  "Burn / Scald",
  "Bite",
];

function detectRegion(view, xPct, yPct) {
  const isFront = view === "front";
  if (yPct <= 22) {
    if (xPct < 42) return isFront ? "Right side of head / ear" : "Left side of head / ear";
    if (xPct > 58) return isFront ? "Left side of head / ear" : "Right side of head / ear";
    return isFront ? "Head / Forehead / Face" : "Back of head";
  }
  if (yPct <= 28) return isFront ? "Neck / Chin" : "Back of neck";
  if (yPct <= 54) {
    if (xPct < 33) {
      if (yPct > 46) return isFront ? "Right hand / wrist" : "Left hand / wrist";
      return isFront ? "Right arm / elbow" : "Left arm / elbow";
    }
    if (xPct > 67) {
      if (yPct > 46) return isFront ? "Left hand / wrist" : "Right hand / wrist";
      return isFront ? "Left arm / elbow" : "Right arm / elbow";
    }
    if (yPct <= 41) return isFront ? "Chest / Shoulders" : "Upper back / Shoulders";
    return isFront ? "Tummy / Ribs" : "Lower back / Waist";
  }
  if (yPct <= 63) return isFront ? "Hip / Pelvis" : "Bottom / Lower back";
  if (yPct <= 84) {
    const side = xPct < 50 ? (isFront ? "Right" : "Left") : (isFront ? "Left" : "Right");
    return yPct >= 70 && yPct <= 78 ? `${side} knee` : `${side} leg / shin`;
  }
  const side = xPct < 50 ? (isFront ? "Right" : "Left") : (isFront ? "Left" : "Right");
  return `${side} ankle / foot`;
}

function SilhouetteSvg({ view, marks, onAddPoint, readOnly, compact }) {
  const handleClick = (e) => {
    if (readOnly || typeof onAddPoint !== "function") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = Math.max(4, Math.min(96, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const yPct = Math.max(4, Math.min(96, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    onAddPoint(view, xPct, yPct);
  };

  const viewMarks = (Array.isArray(marks) ? marks : []).filter((m) => m.view === view);
  const label = view === "front" ? "Front" : "Back";

  return (
    <div className="flex flex-col items-center">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-600 mb-1">
        {label}
      </p>
      <div
        className={
          "relative rounded-xl border border-stone-200 bg-stone-50 select-none " +
          (compact ? "w-28 h-40" : "w-44 h-60") +
          (readOnly ? "" : " cursor-crosshair hover:border-[#0B5D44]")
        }
        onClick={handleClick}
        role={readOnly ? "img" : "button"}
        tabIndex={readOnly ? undefined : 0}
        aria-label={
          readOnly
            ? `Body map ${label.toLowerCase()} view with ${viewMarks.length} mark${viewMarks.length === 1 ? "" : "s"}`
            : `Tap ${label.toLowerCase()} body map to mark injury site`
        }
        onKeyDown={(e) => {
          if (!readOnly && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onAddPoint?.(view, 50, 38);
          }
        }}
      >
        <svg viewBox="0 0 100 150" className="w-full h-full pointer-events-none" aria-hidden="true">
          {/* Child silhouette outline */}
          <circle cx="50" cy="20" r="13" fill="#FFFFFF" stroke="#78716C" strokeWidth="1.8" />
          {/* Neck */}
          <rect x="45.5" y="32" width="9" height="6" rx="2" fill="#FFFFFF" stroke="#78716C" strokeWidth="1.4" />
          {/* Torso */}
          <path
            d="M34 40 Q50 36 66 40 L63 82 Q50 86 37 82 Z"
            fill="#FFFFFF"
            stroke="#78716C"
            strokeWidth="1.8"
          />
          {/* Left arm */}
          <path
            d="M34 42 L20 72 Q17 77 22 79 Q26 80 28 74 L36 53"
            fill="#FFFFFF"
            stroke="#78716C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Right arm */}
          <path
            d="M66 42 L80 72 Q83 77 78 79 Q74 80 72 74 L64 53"
            fill="#FFFFFF"
            stroke="#78716C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Left leg */}
          <path
            d="M38 82 L35 135 Q35 142 42 142 Q47 142 47 135 L49 85"
            fill="#FFFFFF"
            stroke="#78716C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Right leg */}
          <path
            d="M62 82 L65 135 Q65 142 58 142 Q53 142 53 135 L51 85"
            fill="#FFFFFF"
            stroke="#78716C"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Orientation cue */}
          {view === "front" ? (
            <>
              <circle cx="45.5" cy="18.5" r="1.2" fill="#78716C" />
              <circle cx="54.5" cy="18.5" r="1.2" fill="#78716C" />
              <path d="M46.5 24 Q50 26.5 53.5 24" fill="none" stroke="#78716C" strokeWidth="1.2" strokeLinecap="round" />
            </>
          ) : (
            <path d="M41 18 Q50 13 59 18" fill="none" stroke="#A8A29E" strokeWidth="1.3" strokeDasharray="2 2" />
          )}
          <text x="10" y="96" fontSize="6.5" fill="#78716C" fontWeight="600">
            {view === "front" ? "R" : "L"}
          </text>
          <text x="85" y="96" fontSize="6.5" fill="#78716C" fontWeight="600">
            {view === "front" ? "L" : "R"}
          </text>
        </svg>

        {viewMarks.map((mark) => {
          const num = (Array.isArray(marks) ? marks : []).findIndex((m) => m.id === mark.id) + 1;
          return (
            <span
              key={mark.id}
              title={`#${num}: ${mark.injury_type} — ${mark.region}${mark.note ? ` (${mark.note})` : ""}`}
              style={{ left: `${mark.x}%`, top: `${mark.y}%` }}
              className={
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B42318] text-white font-bold flex items-center justify-center shadow ring-2 ring-white pointer-events-none " +
                (compact ? "w-4 h-4 text-[9px]" : "w-5 h-5 text-[10px]")
              }
            >
              {num}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function BodyMapEditor({
  marks = [],
  onChange = null,
  readOnly = false,
  compact = false,
}) {
  const [selectedType, setSelectedType] = useState(INJURY_TYPES[0]);
  const safeMarks = Array.isArray(marks) ? marks : [];

  const handleAddPoint = (view, x, y) => {
    if (readOnly || typeof onChange !== "function") return;
    const region = detectRegion(view, x, y);
    const next = [
      ...safeMarks,
      {
        id: `bm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        view,
        x,
        y,
        region,
        injury_type: selectedType,
        note: "",
      },
    ];
    onChange(next);
  };

  const handleUpdateNote = (id, note) => {
    if (readOnly || typeof onChange !== "function") return;
    onChange(safeMarks.map((m) => (m.id === id ? { ...m, note } : m)));
  };

  const handleRemove = (id) => {
    if (readOnly || typeof onChange !== "function") return;
    onChange(safeMarks.filter((m) => m.id !== id));
  };

  if (readOnly) {
    if (safeMarks.length === 0) return null;
    return (
      <div className="mt-2 rounded-xl border border-stone-200 bg-white p-3 space-y-2">
        <p className="text-xs font-semibold text-stone-800">
          Body map ({safeMarks.length} site{safeMarks.length === 1 ? "" : "s"} marked)
        </p>
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex items-center gap-3">
            <SilhouetteSvg view="front" marks={safeMarks} readOnly compact={compact} />
            <SilhouetteSvg view="back" marks={safeMarks} readOnly compact={compact} />
          </div>
          <ol className="text-xs text-stone-700 space-y-1 flex-1 min-w-[180px]">
            {safeMarks.map((m, i) => (
              <li key={m.id || i} className="flex items-start gap-1.5">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#B42318] text-white text-[10px] font-bold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>
                  <strong>{m.injury_type || "Mark"}</strong> — {m.region || m.view}
                  {m.note ? `: ${m.note}` : ""}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-stone-900">
            Body map — tap Front or Back to mark injury site(s)
          </p>
          <p className="text-[11px] text-stone-600">
            Choose the mark type first, then tap directly on the figure. Use for both nursery accidents and existing injuries from home.
          </p>
        </div>
        {safeMarks.length > 0 && (
          <button
            type="button"
            onClick={() => onChange?.([])}
            className="text-xs font-medium text-stone-600 underline hover:text-stone-900"
          >
            Clear body map
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Body map injury type">
        {INJURY_TYPES.map((type) => {
          const active = selectedType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={
                "min-h-[34px] px-2.5 rounded-full text-xs font-medium border transition-colors " +
                (active
                  ? "bg-[#B42318] text-white border-[#B42318]"
                  : "bg-white text-stone-700 border-stone-300 hover:bg-stone-100")
              }
            >
              {type}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex items-center gap-3">
          <SilhouetteSvg view="front" marks={safeMarks} onAddPoint={handleAddPoint} />
          <SilhouetteSvg view="back" marks={safeMarks} onAddPoint={handleAddPoint} />
        </div>

        <div className="flex-1 min-w-[220px] space-y-2">
          {safeMarks.length === 0 ? (
            <p className="text-xs text-stone-500 italic pt-2">
              No marks placed yet. Tap the Front or Back outline to drop a numbered marker.
            </p>
          ) : (
            safeMarks.map((m, i) => (
              <div
                key={m.id}
                className="rounded-lg border border-stone-200 bg-white p-2 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#B42318] text-white text-[10px] font-bold">
                      {i + 1}
                    </span>
                    {m.injury_type} · {m.region}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemove(m.id)}
                    className="text-xs text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <input
                  type="text"
                  aria-label={`Detail note for body map mark ${i + 1}`}
                  placeholder="Optional size/colour note (e.g. 2cm faint bruise)"
                  value={m.note || ""}
                  onChange={(e) => handleUpdateNote(m.id, e.target.value)}
                  className="w-full min-h-[34px] rounded border border-stone-300 px-2 text-xs"
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
