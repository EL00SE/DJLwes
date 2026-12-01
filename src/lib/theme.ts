/** The few colors needed outside CSS (browser chrome, home-screen manifest,
 * the last-resort error page). Each entry mirrors its block in
 * src/app/themes.css; tests/theme.spec.ts keeps the two in step.
 * `topBar` colors the phone browser's own bar, to match the site's. */
export const THEMES = {
  default: { background: "#08060d", topBar: "#08060d", ink: "#f5f1fb", inkMuted: "#ab9fc7", accent: "#aa39f5", onAccent: "#ffffff" },
  christmas: { background: "#07100b", topBar: "#120405", ink: "#fbf6ec", inkMuted: "#bfcbbd", accent: "#15833f", onAccent: "#ffffff" },
  gold: { background: "#0a0805", topBar: "#0a0805", ink: "#fcf6e9", inkMuted: "#c6b699", accent: "#e5b04a", onAccent: "#1a1204" },
  frost: { background: "#050a15", topBar: "#050a15", ink: "#f0f7ff", inkMuted: "#a9bdd8", accent: "#1c6dd0", onAccent: "#ffffff" },
} as const;

export type ThemeName = keyof typeof THEMES;

/** The colorway the whole site wears. Set to "default" to go back to the
 * original violet look. */
export const ACTIVE_THEME: ThemeName = "christmas";

export const activeTheme = THEMES[ACTIVE_THEME];
