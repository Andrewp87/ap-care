// Safeguarding referral options, used by the form, the vault and the child profile.
export const REFERRAL_OPTIONS = [
  ["refSocialCare", "children_social_care", "Children's Social Care"],
  ["refPolice", "police", "Police"],
  ["refLado", "lado", "LADO"],
  ["refOfsted", "ofsted", "Ofsted"],
];

export function describeReferrals(referrals) {
  const r = referrals && typeof referrals === "object" ? referrals : {};
  const names = REFERRAL_OPTIONS.filter(([, column]) => r[column]).map(([, , label]) => label);
  return (names.join(", ") || "no one recorded") + (r.notes ? ` (${r.notes})` : "");
}
