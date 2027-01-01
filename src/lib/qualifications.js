// EYFS 2026 paras 3.48–3.51 qualification checks for counting staff in a room (Part 3.10).

/**
 * Returns numeric qualification tier:
 *   3+ for Level 3, Level 4/5, Level 6/Degree, or QTS/EYPS/EYTS
 *   2  for Level 2
 *   0  for Unqualified / Apprentice / Level 1
 *   null when not recorded / unknown
 */
export function parseQualificationTier(staffMember) {
  if (!staffMember) return null;
  if (staffMember.has_qts_eyps_eyts) return 6;
  const raw = String(staffMember.qualification_level || "").trim().toLowerCase();
  if (!raw) return null;
  if (/\b(qts|eyps|eyts|level\s*[3-7]|degree|ba\b|pgce|eyt)\b/.test(raw)) return 3;
  if (/\blevel\s*2\b/.test(raw)) return 2;
  if (/\b(unqualified|apprentice|level\s*1|trainee|student|none)\b/.test(raw)) return 0;
  return null;
}

/**
 * Checks EYFS 2026 paras 3.48–3.51 for a room with children signed in:
 * - At least one counting staff member must hold a full and relevant Level 3+ (or QTS/EYPS/EYTS)
 * - At least half of all other counting staff must hold at least a full and relevant Level 2+
 * - If any counting staff member has no qualification level recorded, flag a check warning.
 */
export function checkRoomQualifications(countingStaff = [], childCount = 0) {
  if (!childCount || childCount <= 0 || !Array.isArray(countingStaff) || countingStaff.length === 0) {
    return { ok: true, warning: "", reason: "" };
  }

  const tiers = countingStaff.map((st) => parseQualificationTier(st));
  const unknownCount = tiers.filter((t) => t === null).length;

  const level3Idx = tiers.findIndex((t) => t !== null && t >= 3);
  if (level3Idx === -1) {
    if (unknownCount > 0) {
      return {
        ok: false,
        warning: "Check qualifications",
        reason: "Qualification level is missing for staff in this room (EYFS 3.48–3.51 requires at least one Level 3+).",
      };
    }
    return {
      ok: false,
      warning: "Check qualifications",
      reason: "At least one counting staff member must hold Level 3+ (EYFS 3.48–3.51).",
    };
  }

  // Remaining "other" staff excluding the single Level 3 lead
  const otherTiers = tiers.filter((_, idx) => idx !== level3Idx);
  if (otherTiers.length > 0) {
    const level2PlusOthers = otherTiers.filter((t) => t !== null && t >= 2).length;
    const neededHalf = Math.ceil(otherTiers.length / 2);
    if (level2PlusOthers < neededHalf) {
      const hasUnknownOthers = otherTiers.some((t) => t === null);
      return {
        ok: false,
        warning: "Check qualifications",
        reason: hasUnknownOthers
          ? "Qualification level is missing for other staff in this room (EYFS 3.48–3.51 requires at least half of other staff at Level 2+)."
          : `At least half of other staff (${neededHalf} of ${otherTiers.length}) must hold Level 2+ (EYFS 3.48–3.51).`,
      };
    }
  }

  return { ok: true, warning: "", reason: "" };
}
