// Safeguarding referral options, used by the form, the vault and the child profile.
export const REFERRAL_OPTIONS = [
  ["refSocialCare", "children_social_care", "Children's Social Care"],
  ["refPolice", "police", "Police"],
  ["refLado", "lado", "LADO"],
  ["refOfsted", "ofsted", "Ofsted"],
];

export const SAFEGUARDING_STATUSES = ["Open", "Monitoring", "Referred", "Closed"];

// Window when the referral checkboxes were missing from the safeguarding form UI
// (commit 2fa595c on 31 Dec 2026 15:09 UTC until v6.1 merge on 1 Jan 2027 17:57 UTC).
export const MISSING_REFERRALS_WINDOW_START = "2026-12-31T15:09:00Z";
export const MISSING_REFERRALS_WINDOW_END = "2027-01-01T18:05:00Z";

export function hasRecordedReferral(referrals) {
  const r = referrals && typeof referrals === "object" ? referrals : {};
  return Boolean(
    REFERRAL_OPTIONS.some(([, column]) => Boolean(r[column])) ||
      (typeof r.notes === "string" && r.notes.trim())
  );
}

export function needsReferralCheck(rec) {
  if (!rec || rec.referrals_checked_at) return false;
  if (hasRecordedReferral(rec.referrals)) return false;
  const createdMs = rec.created_at ? new Date(rec.created_at).getTime() : NaN;
  if (Number.isNaN(createdMs)) return false;
  return (
    createdMs >= new Date(MISSING_REFERRALS_WINDOW_START).getTime() &&
    createdMs <= new Date(MISSING_REFERRALS_WINDOW_END).getTime()
  );
}

export function getSafeguardingEntries(rec) {
  if (!rec) return [];
  if (Array.isArray(rec.chronology) && rec.chronology.length > 0) {
    return rec.chronology;
  }
  if (rec.chronology_note) {
    return [
      {
        at: rec.created_at || null,
        date: rec.incident_date || null,
        by: "Initial log",
        note: rec.chronology_note,
        action_taken: rec.action_taken || null,
        status: rec.status || "Open",
      },
    ];
  }
  return [];
}

export function describeReferrals(referrals) {
  const r = referrals && typeof referrals === "object" ? referrals : {};
  const names = REFERRAL_OPTIONS.filter(([, column]) => r[column]).map(([, , label]) => label);
  return (names.join(", ") || "no one recorded") + (r.notes ? ` (${r.notes})` : "");
}
