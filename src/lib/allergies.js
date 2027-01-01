// Structured allergy helpers (Part 3.4): severity is explicitly chosen by staff
// rather than guessed from free-text wording. Legacy free-text allergies are
// flagged with "Severity needs confirming".

export const ALLERGY_SEVERITIES = [
  { value: "mild", label: "Mild" },
  { value: "moderate", label: "Moderate" },
  { value: "severe", label: "Severe (Anaphylaxis / Auto-injector)" },
];

export const SEVERITY_LABELS = {
  mild: "Mild",
  moderate: "Moderate",
  severe: "Severe",
};

export function createEmptyAllergyEntry() {
  return {
    allergen: "",
    severity: "",
    symptoms: "",
    action_plan: "",
    medicine: "",
    review_date: "",
  };
}

export function normalizeStructuredAllergies(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      allergen: String(item.allergen || "").trim(),
      severity: String(item.severity || "").trim().toLowerCase(),
      symptoms: String(item.symptoms || "").trim(),
      action_plan: String(item.action_plan || "").trim(),
      medicine: String(item.medicine || "").trim(),
      review_date: String(item.review_date || "").trim(),
    }))
    .filter((item) => item.allergen);
}

export function validateStructuredAllergies(entries) {
  const list = Array.isArray(entries) ? entries : [];
  for (let i = 0; i < list.length; i += 1) {
    const e = list[i];
    const hasAny =
      String(e.allergen || "").trim() ||
      String(e.severity || "").trim() ||
      String(e.symptoms || "").trim() ||
      String(e.action_plan || "").trim() ||
      String(e.medicine || "").trim() ||
      String(e.review_date || "").trim();
    if (!hasAny) continue;
    if (!String(e.allergen || "").trim()) {
      return `Allergy entry ${i + 1} needs an allergen name.`;
    }
    if (!["mild", "moderate", "severe"].includes(String(e.severity || "").toLowerCase())) {
      return `Choose Mild, Moderate or Severe severity for "${String(e.allergen).trim()}".`;
    }
  }
  return "";
}

export function summarizeAllergyEntries(entries) {
  const clean = normalizeStructuredAllergies(entries);
  if (clean.length === 0) return "";
  return clean
    .map((e) => {
      const sev = SEVERITY_LABELS[e.severity] || e.severity;
      return `${e.allergen} (${sev}${e.medicine ? ` — ${e.medicine}` : ""})`;
    })
    .join("; ");
}

export function classifyChildAllergies(child) {
  const structured = normalizeStructuredAllergies(child?.allergies_structured);
  if (structured.length > 0) {
    const isSevere = structured.some((e) => e.severity === "severe");
    const isModerate = structured.some((e) => e.severity === "moderate");
    return {
      hasAllergy: true,
      isSevere,
      isModerate,
      needsSeverityConfirm: false,
      entries: structured,
      label: summarizeAllergyEntries(structured),
    };
  }
  const text = String(child?.allergies || "").trim();
  if (!text || /^(none|none recorded|no known allergies|n\/a)$/i.test(text)) {
    return {
      hasAllergy: false,
      isSevere: false,
      isModerate: false,
      needsSeverityConfirm: false,
      entries: [],
      label: "No known allergies",
    };
  }
  // Legacy free-text entry: severity is NEVER guessed from wording; staff must confirm.
  return {
    hasAllergy: true,
    isSevere: false,
    isModerate: false,
    needsSeverityConfirm: true,
    entries: [],
    label: text,
  };
}
