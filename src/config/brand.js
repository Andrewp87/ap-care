// Configurable brand & schema settings (ap-care-brands-and-schemas.md).
// Schemas are named by function (`core` + `early_years`), so any future
// brand name or accent colour change stays in this configuration file.

const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};

export const BRAND = {
  parentName: "AP Care",
  armName: "Early Years & Clubs",
  name: env.VITE_BRAND_NAME || "Sapling",
  mark: env.VITE_BRAND_MARK || "SP",
  tagline: "Early Years & Clubs · by AP Care",
  accentHex: env.VITE_ACCENT_COLOR || "#0B5D44",
  coreSchema: "core",
  armSchema: "early_years",
};

export default BRAND;
