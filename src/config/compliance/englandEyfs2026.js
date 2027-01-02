// ============================================================================
// AP Care — Modular Compliance Rule Pack: England EYFS 2026
// Single source of truth for statutory thresholds, ratios, and citations.
// When DfE / Ofsted guidance updates, add a new effective-dated pack without
// breaking historical snapshots.
// ============================================================================

export const ENGLAND_EYFS_2026 = {
  packId: "england_eyfs_2026_v1",
  jurisdiction: "england_eyfs",
  effectiveFrom: "2026-09-01",
  defaultTimezone: "Europe/London",
  defaultLocale: "en-GB",

  ratios: {
    under2: 3,
    age2: 5,
    age3plusStandard: 8,
    age3plusQts: 13,
  },

  thresholds: {
    defaultSleepPolicyIntervalMinutes: 10,
    sleepUnder6mAdultInRoomMaxMonths: 6,
    sleepClearCotMaxMonths: 12,
    pfaExpiringSoonDays: 60,
    ofstedNotificationDays: 14,
    twoYearCheckMinMonths: 24,
    twoYearCheckMaxMonths: 36,
    ukhsaGastroExclusionHours: 48,
  },

  refs: {
    NAMED_DSL: "EYFS 2026 para 3.4",
    ALLEGATIONS_OFSTED: "EYFS 2026 para 3.10",
    ABSENCE_FOLLOW_UP: "EYFS 2026 para 3.11–3.12",
    SCR_VETTING: "EYFS 2026 para 3.17–3.20",
    SUPERVISION: "EYFS 2026 para 3.35–3.36",
    PFA_COVER: "EYFS 2026 para 3.37",
    MEDICATION: "EYFS 2026 para 3.61–3.62",
    WEANING_CHOKING: "EYFS 2026 para 3.71",
    CHOKING_INCIDENT: "EYFS 2026 para 3.71",
    PHYSICAL_INTERVENTION: "EYFS 2026 para 3.76",
    ACCIDENTS_CHOKING: "EYFS 2026 para 3.71, 3.78–3.79",
    ACCIDENT_NOTIFICATION: "EYFS 2026 para 3.79",
    SAFER_SLEEP: "EYFS 2026 para 3.86",
    COLLECTION_SAFETY: "EYFS 2026 para 3.89",
    OUTINGS: "EYFS 2026 para 3.91",
    SCREEN_USE: "EYFS 2026 para 3.94",
    RETENTION: "EYFS 2026 para 3.98",
    CHILD_CONTACTS: "EYFS 2026 para 3.99",
    TWO_YEAR_CHECK: "EYFS 2026 para 2.6–2.10",
  },

  policyNotes: {
    saferSleepInterval:
      "Your setting's own sleep-check policy (EYFS 2026 para 3.86 requires frequent physical checks but sets no fixed number of minutes).",
  },
};

export default ENGLAND_EYFS_2026;
