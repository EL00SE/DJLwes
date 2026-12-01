import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";
import { ACTIVE_THEME, THEMES, type ThemeName } from "../src/lib/theme";

// Source checks (no browser) for the colorways in src/app/themes.css.

const css = readFileSync("src/app/themes.css", "utf8");

function palette(name: ThemeName): Record<string, string> {
  const marker = name === "default" ? "@theme static {" : `:root[data-theme="${name}"] {`;
  const start = css.indexOf(marker);
  expect(start, `${name} has no block in themes.css`).toBeGreaterThanOrEqual(0);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...block.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
}

function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const STATUS = ["magenta", "mint"]; // shared by every theme, defined once

test.describe("themes", () => {
  test("the live theme exists", () => {
    expect(Object.keys(THEMES)).toContain(ACTIVE_THEME);
  });

  test("the original violet look is still saved as the default", () => {
    expect(palette("default")).toMatchObject({
      bg: "#08060d", "bg-raised": "#120b1c", ink: "#f5f1fb", accent: "#aa39f5",
      "accent-bright": "#d287ff", glow: "#b13bff", "glow-1": "#aa39f5", "glow-2": "#ff3fb0",
    });
  });

  for (const name of Object.keys(THEMES) as ThemeName[]) {
    test(`${name}: complete, matches theme.ts, and readable`, () => {
      const colors = palette(name);
      for (const token of Object.keys(palette("default")).filter((t) => !STATUS.includes(t))) {
        expect(colors[token], `${name} is missing --color-${token}`).toBeTruthy();
      }
      const mirrored = THEMES[name];
      expect(mirrored).toEqual({
        // The phone browser's bar matches the page, or a theme's own top bar.
        topBar: expect.stringMatching(/^#[0-9a-f]{6}$/),
        background: colors.bg, ink: colors.ink, inkMuted: colors["ink-muted"],
        accent: colors.accent, onAccent: colors["on-accent"],
      });
      // WCAG AA for normal-size text.
      for (const [text, behind] of [
        ["ink", "bg"], ["ink-muted", "bg"], ["ink-faint", "bg"], ["accent-bright", "bg"],
        ["accent-bright", "bg-raised-2"], ["ink-muted", "bg-raised-2"], ["on-accent", "accent"],
      ]) {
        expect(contrast(colors[text], colors[behind]), `${name}: ${text} on ${behind}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  test("the phone browser's bar matches the Christmas top bar", () => {
    const bar = css.match(/\.site-header \{[^}]*linear-gradient\(to bottom, (#[0-9a-f]{6})/)![1];
    expect(THEMES.christmas.topBar).toBe(bar);
    // Menu and logo text stay readable on the red.
    for (const red of ["#22090c", "#2c0f12", "#3d1416", "#3d1518"]) {
      expect(contrast(THEMES.christmas.ink, red)).toBeGreaterThanOrEqual(4.5);
      expect(contrast("#e6cfc9", red)).toBeGreaterThanOrEqual(4.5);
    }
  });

  // A color written straight into a component ignores the chosen theme.
  test("no component hard-codes the violet colors", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((entry) => {
        const path = join(dir, entry);
        return statSync(path).isDirectory() ? files(path) : /\.tsx$/.test(entry) ? [path] : [];
      });
    for (const path of files("src")) {
      expect(readFileSync(path, "utf8"), path).not.toMatch(/rgba?\(\s*177|#b13bff|#aa39f5|#08060d|\btext-white\b/);
    }
  });
});
