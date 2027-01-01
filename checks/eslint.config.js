// Finds names that do not exist. A mistake like that blanked the app when a child's Health tab was opened.
import react from "eslint-plugin-react";

const browser = Object.fromEntries(
  ["window", "document", "navigator", "fetch", "console", "crypto", "process", "WebSocket", "TextEncoder", "AbortController",
    "URL", "setTimeout", "clearTimeout", "setInterval", "clearInterval"].map((name) => [name, "readonly"])
);

export default [
  { ignores: ["**/node_modules/**", "**/dist/**", "**/checks/**", "**/*.config.js"] },
  {
    files: ["**/*.js", "**/*.jsx"],
    plugins: { react },
    settings: { react: { version: "18" } },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: { "no-undef": "error", "react/jsx-no-undef": "error", "no-dupe-keys": "error", "no-const-assign": "error" },
  },
];
