(function initGmailCustomizerDefaults(globalScope) {
  "use strict";

  /* ========================================================================
     1. Presets, Options & Default Settings
     ======================================================================== */

  const PRESETS = {
    charcoal: {
      label: "Charcoal Dark",
      bgCanvas: "#14161a",
      bgSidebar: "#181b20",
      bgHeader: "#181b20",
      bgSurface: "#1e2229",
      bgEmailBody: "#22262e",
      bgUnread: "#262d3a",
      bgHover: "#2a303c",
      textPrimary: "#e6e9ef",
      textMuted: "#9aa3b2",
      sidebarText: "#dce2ec",
      sidebarIconColor: "#dce2ec",
      accentColor: "#6ea8fe",
      lineColor: "#383f4c",
      lineOpacity: 0.75,
      lineWidth: 1,
      shadeOffset: 0
    },
    oled: {
      label: "Midnight OLED",
      bgCanvas: "#07080a",
      bgSidebar: "#0c0e12",
      bgHeader: "#0c0e12",
      bgSurface: "#11141a",
      bgEmailBody: "#141820",
      bgUnread: "#192231",
      bgHover: "#1c212b",
      textPrimary: "#eceff4",
      textMuted: "#8d96a6",
      sidebarText: "#dfe5ef",
      sidebarIconColor: "#dfe5ef",
      accentColor: "#7aa2f7",
      lineColor: "#2a303c",
      lineOpacity: 0.8,
      lineWidth: 1,
      shadeOffset: 0
    },
    slate: {
      label: "Soft Slate",
      bgCanvas: "#232832",
      bgSidebar: "#282e39",
      bgHeader: "#282e39",
      bgSurface: "#2e3542",
      bgEmailBody: "#323a48",
      bgUnread: "#384457",
      bgHover: "#3b4354",
      textPrimary: "#eceff4",
      textMuted: "#adb6c6",
      sidebarText: "#e2e7f0",
      sidebarIconColor: "#e2e7f0",
      accentColor: "#88c0d0",
      lineColor: "#4c566a",
      lineOpacity: 0.7,
      lineWidth: 1,
      shadeOffset: 0
    },
    espresso: {
      label: "Warm Charcoal",
      bgCanvas: "#191614",
      bgSidebar: "#201c19",
      bgHeader: "#201c19",
      bgSurface: "#26211d",
      bgEmailBody: "#2a2520",
      bgUnread: "#352b23",
      bgHover: "#332c27",
      textPrimary: "#efeae4",
      textMuted: "#aba095",
      sidebarText: "#e7e0d8",
      sidebarIconColor: "#e7e0d8",
      accentColor: "#e0a96d",
      lineColor: "#453b33",
      lineOpacity: 0.75,
      lineWidth: 1,
      shadeOffset: 0
    },
    omarchy: {
      label: "Omarchy",
      bgCanvas: "#060b1e",
      bgSidebar: "#091029",
      bgHeader: "#080e24",
      bgSurface: "#0b132e",
      bgEmailBody: "#0d1635",
      bgUnread: "#162047",
      bgHover: "#252e56",
      textPrimary: "#ffcead",
      textMuted: "#b49382",
      sidebarText: "#ffcead",
      sidebarIconColor: "#ffcead",
      accentColor: "#7d82d9",
      lineColor: "#6d7db6",
      lineOpacity: 0.55,
      lineWidth: 1,
      shadeOffset: 0
    },
    sage: {
      label: "Soft Sage",
      bgCanvas: "#e3ece6",
      bgSidebar: "#d8e4dc",
      bgHeader: "#d8e4dc",
      bgSurface: "#f1f6f3",
      bgEmailBody: "#f7faf8",
      bgUnread: "#ffffff",
      bgHover: "#e5efe9",
      textPrimary: "#1b2820",
      textMuted: "#586d60",
      sidebarText: "#1f2e25",
      sidebarIconColor: "#1f2e25",
      accentColor: "#2b7a5b",
      lineColor: "#b5c9bc",
      lineOpacity: 0.85,
      lineWidth: 1,
      shadeOffset: 0
    },
    mocha: {
      label: "Catppuccin Mocha",
      bgCanvas: "#11111b",
      bgSidebar: "#181825",
      bgHeader: "#181825",
      bgSurface: "#1e1e2e",
      bgEmailBody: "#242436",
      bgUnread: "#2a2b42",
      bgHover: "#313244",
      textPrimary: "#cdd6f4",
      textMuted: "#a6adc8",
      sidebarText: "#cdd6f4",
      sidebarIconColor: "#cba6f7",
      accentColor: "#cba6f7",
      lineColor: "#45475a",
      lineOpacity: 0.78,
      lineWidth: 1,
      shadeOffset: 0
    },
    everforest: {
      label: "Everforest Dark",
      bgCanvas: "#181c1f",
      bgSidebar: "#1e2326",
      bgHeader: "#1e2326",
      bgSurface: "#272e33",
      bgEmailBody: "#2d353b",
      bgUnread: "#323d43",
      bgHover: "#374145",
      textPrimary: "#d3c6aa",
      textMuted: "#9da9a0",
      sidebarText: "#d3c6aa",
      sidebarIconColor: "#a7c080",
      accentColor: "#a7c080",
      lineColor: "#414b50",
      lineOpacity: 0.8,
      lineWidth: 1,
      shadeOffset: 0
    },
    tokyo: {
      label: "Tokyo Night",
      bgCanvas: "#101118",
      bgSidebar: "#16161e",
      bgHeader: "#16161e",
      bgSurface: "#1a1b26",
      bgEmailBody: "#1f2335",
      bgUnread: "#252b45",
      bgHover: "#292e42",
      textPrimary: "#c0caf5",
      textMuted: "#7aa2f7",
      sidebarText: "#c0caf5",
      sidebarIconColor: "#7dcfff",
      accentColor: "#7dcfff",
      lineColor: "#3b4261",
      lineOpacity: 0.78,
      lineWidth: 1,
      shadeOffset: 0
    },
    paper: {
      label: "Warm Paper",
      bgCanvas: "#ebe0d6",
      bgSidebar: "#f2e9e1",
      bgHeader: "#f2e9e1",
      bgSurface: "#faf4ed",
      bgEmailBody: "#fffaf3",
      bgUnread: "#ffffff",
      bgHover: "#f4ede8",
      textPrimary: "#575279",
      textMuted: "#797593",
      sidebarText: "#575279",
      sidebarIconColor: "#907aa9",
      accentColor: "#907aa9",
      lineColor: "#d6cabf",
      lineOpacity: 0.85,
      lineWidth: 1,
      shadeOffset: 0
    }
  };

  const HEADER_LOGOS = [
    { id: "default", label: "Default" },
    { id: "folded", label: "Folded M" },
    { id: "wireframe", label: "Wireframe" },
    { id: "plane", label: "Paper Plane" },
    { id: "dualtone", label: "Dual-Tone" },
    { id: "terminal", label: "Terminal" }
  ];

  const UNREAD_TIME_MODES = [
    { id: "none", label: "Standard" },
    { id: "accent", label: "Accent Time" },
    { id: "pill", label: "Time Pill" },
    { id: "new_badge", label: "NEW Tag" }
  ];

  const FAVICON_STYLES = [
    { id: "default", label: "Default" },
    { id: "tile", label: "Rounded Tile" },
    { id: "folded", label: "Folded M" },
    { id: "outline", label: "Outline" },
    { id: "solid", label: "Solid Fill" }
  ];

  const FAVICON_BADGE_MODES = [
    { id: "count", label: "Count" },
    { id: "dot", label: "Dot" },
    { id: "none", label: "Hidden" }
  ];

  const FAVICON_BADGE_COLOR_MODES = [
    { id: "accent", label: "Accent" },
    { id: "red", label: "Classic Red" },
    { id: "custom", label: "Custom" }
  ];

  const REQUIRED_BASE_COLOR_KEYS = [
    "bgCanvas",
    "bgSidebar",
    "bgHeader",
    "bgSurface",
    "bgEmailBody",
    "bgUnread",
    "bgHover",
    "textPrimary",
    "textMuted",
    "accentColor",
    "lineColor"
  ];

  const OPTIONAL_COLOR_KEYS = [
    "headerText",
    "bgInput",
    "bgChip",
    "bgSelected",
    "bgPill",
    "accentText"
  ];

  const THEME_COLOR_KEYS = [
    "bgCanvas",
    "bgSidebar",
    "bgHeader",
    "bgSurface",
    "bgEmailBody",
    "bgUnread",
    "bgHover",
    "textPrimary",
    "textMuted",
    "sidebarText",
    "sidebarIconColor",
    "accentColor",
    "lineColor",
    ...OPTIONAL_COLOR_KEYS
  ];

  const MAX_CUSTOM_THEMES = 24;
  const DARK_SURFACE_LUM_THRESHOLD = 0.42;
  const ACCENT_DARK_LUM_THRESHOLD = 0.19;
  const FAVICON_CLASSIC_RED = "#d93025";

  const VALID_EMAIL_MODES = new Set(["theme", "invert", "native"]);
  const VALID_HEADER_LOGOS = new Set(HEADER_LOGOS.map((item) => item.id));
  const VALID_UNREAD_TIME_MODES = new Set(UNREAD_TIME_MODES.map((item) => item.id));
  const VALID_FAVICON_STYLES = new Set(FAVICON_STYLES.map((item) => item.id));
  const VALID_FAVICON_BADGE_MODES = new Set(FAVICON_BADGE_MODES.map((item) => item.id));
  const VALID_FAVICON_BADGE_COLOR_MODES = new Set(FAVICON_BADGE_COLOR_MODES.map((item) => item.id));
  const VALID_FAVICON_BADGE_TEXT_MODES = new Set(["auto", "custom"]);

  const { label: _charcoalLabel, ...charcoalBase } = PRESETS.charcoal;

  const DEFAULT_SETTINGS = {
    enabled: true,
    showHeaderButton: true,
    headerLogo: "default",
    preset: "charcoal",
    emailBodyMode: "theme", // "theme" | "invert" | "native"
    ...charcoalBase,
    headerText: "",
    bgInput: "",
    bgChip: "",
    bgSelected: "",
    bgPill: "",
    accentText: "",
    emailLineWidth: PRESETS.charcoal.lineWidth,
    cornerRadius: 12,       // 0 to 24 px
    emailGap: 0,            // 0 to 18 px
    rowPaddingY: 8,         // 2 to 18 px
    fontScale: 100,         // 85 to 125 %
    sidebarFontScale: 100,  // 85 to 150 %
    sidebarIconScale: 100,  // 85 to 150 %
    sidebarCountScale: 100, // 85 to 175 %
    composeBtnScale: 100,   // 75 to 150 %
    composeBtnHeight: 36,   // 28 to 56 px
    composeBtnWidth: 0,     // 0 = Auto, or 50 to 100 (% of sidebar Inbox pill width)
    composeBtnRadius: 28,   // 4 to 28 px (>= height/2 -> 999px pill)
    unreadUseAccentColor: true,
    unreadAccentColor: PRESETS.charcoal.accentColor,
    unreadStripeWidth: 0,   // 0 to 6 px
    unreadDot: false,
    unreadTimeMode: "none", // "none" | "accent" | "pill" | "new_badge"
    unreadBorderBoost: false,
    unreadBgBoost: 0,       // 0 to 40 %
    faviconStyle: "default",        // "default" | "tile" | "folded" | "outline" | "solid"
    faviconPreset: "auto",          // "auto" | key in PRESETS
    faviconIconScale: 100,          // 50 to 100 %
    faviconBadgeMode: "count",      // "count" | "dot" | "none"
    faviconBadgeColorMode: "accent", // "accent" | "red" | "custom"
    faviconBadgeColor: FAVICON_CLASSIC_RED,
    faviconBadgeTextColorMode: "auto", // "auto" | "custom"
    faviconBadgeTextColor: "#ffffff",
    faviconBadgeScale: 125,         // 100 to 200 %
    customThemes: []
  };

  /* ========================================================================
     2. Color Math & CSS Filter Solver
     ======================================================================== */

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function parseFiniteNumber(rawValue) {
    if (rawValue === null || rawValue === undefined || typeof rawValue === "boolean") {
      return NaN;
    }
    if (typeof rawValue === "string" && rawValue.trim() === "") {
      return NaN;
    }
    const n = Number(rawValue);
    return Number.isFinite(n) ? n : NaN;
  }

  function clampNumber(rawValue, fallback, min, max) {
    const n = parseFiniteNumber(rawValue);
    return clamp(Number.isFinite(n) ? n : fallback, min, max);
  }

  function normalizeHex(hex, fallback) {
    if (typeof hex !== "string") {
      return fallback;
    }
    const trimmed = hex.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
      return trimmed.toLowerCase();
    }
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
      return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toLowerCase();
    }
    return fallback;
  }

  function hexToRgb(hex) {
    const clean = normalizeHex(hex, "#000000").slice(1);
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) {
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
      } else if (max === gn) {
        h = (bn - rn) / d + 2;
      } else {
        h = (rn - gn) / d + 4;
      }
      h /= 6;
    }

    return { h, s, l };
  }

  function hue2rgb(p, q, t) {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  }

  function hslToRgb(h, s, l) {
    if (s === 0) {
      const v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return {
      r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, h) * 255),
      b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    };
  }

  /**
   * Shifts a hex color's HSL lightness by offsetPct (-40..+40) while preserving hue/saturation.
   */
  function shiftLightness(hex, offsetPct) {
    if (!offsetPct) {
      return normalizeHex(hex, "#181a1f");
    }
    const { r, g, b } = hexToRgb(hex);
    const hsl = rgbToHsl(r, g, b);
    const nextL = clamp(hsl.l + offsetPct / 100, 0, 1);
    const shifted = hslToRgb(hsl.h, hsl.s, nextL);
    return rgbToHex(shifted.r, shifted.g, shifted.b);
  }

  /**
   * WCAG relative luminance (0 = black, 1 = white) used to classify dark vs light surfaces.
   */
  function getLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const channel = (v) => {
      const n = v / 255;
      return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  }

  function hexToRgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${clamp(Number(alpha), 0, 1)})`;
  }

  function mixHex(hexA, hexB, weightB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const w = clamp(Number(weightB), 0, 1);
    return rgbToHex(
      a.r * (1 - w) + b.r * w,
      a.g * (1 - w) + b.g * w,
      a.b * (1 - w) + b.b * w
    );
  }

  /**
   * Maps 0..100 slider position to a shade ramp between black (0), baseHex (50), and white (100).
   */
  function computeShade(baseHex, shadeVal) {
    const clean = normalizeHex(baseHex, "#8aadf4");
    const { r, g, b } = hexToRgb(clean);
    const val = clampNumber(shadeVal, 50, 0, 100);
    if (val <= 50) {
      const f = val / 50;
      return rgbToHex(r * f, g * f, b * f);
    }
    const f = (val - 50) / 50;
    return rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
  }

  const cssFilterCache = new Map();

  // Simulates CSS filter pipeline starting from pure black (brightness(0) output).
  function evalCssFilterRgb(f) {
    const inv = f[0] / 100;
    let r = inv * 255;
    let g = r;
    let b = r;

    const kSep = 1 - f[1] / 100;
    let nr = clamp(r * (0.393 + 0.607 * kSep) + g * (0.769 - 0.769 * kSep) + b * (0.189 - 0.189 * kSep), 0, 255);
    let ng = clamp(r * (0.349 - 0.349 * kSep) + g * (0.686 + 0.314 * kSep) + b * (0.168 - 0.168 * kSep), 0, 255);
    let nb = clamp(r * (0.272 - 0.272 * kSep) + g * (0.534 - 0.534 * kSep) + b * (0.131 + 0.869 * kSep), 0, 255);
    r = nr;
    g = ng;
    b = nb;

    const sat = f[2] / 100;
    nr = clamp(r * (0.213 + 0.787 * sat) + g * (0.715 - 0.715 * sat) + b * (0.072 - 0.072 * sat), 0, 255);
    ng = clamp(r * (0.213 - 0.213 * sat) + g * (0.715 + 0.285 * sat) + b * (0.072 - 0.072 * sat), 0, 255);
    nb = clamp(r * (0.213 - 0.213 * sat) + g * (0.715 - 0.715 * sat) + b * (0.072 + 0.928 * sat), 0, 255);
    r = nr;
    g = ng;
    b = nb;

    const rad = (f[3] * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    nr = clamp(
      r * (0.213 + cos * 0.787 - sin * 0.213) +
      g * (0.715 - cos * 0.715 - sin * 0.715) +
      b * (0.072 - cos * 0.072 + sin * 0.928),
      0,
      255
    );
    ng = clamp(
      r * (0.213 - cos * 0.213 + sin * 0.143) +
      g * (0.715 + cos * 0.285 + sin * 0.14) +
      b * (0.072 - cos * 0.072 - sin * 0.283),
      0,
      255
    );
    nb = clamp(
      r * (0.213 - cos * 0.213 - sin * 0.787) +
      g * (0.715 - cos * 0.715 + sin * 0.715) +
      b * (0.072 + cos * 0.928 + sin * 0.072),
      0,
      255
    );

    const br = f[4] / 100;
    const ct = f[5] / 100;
    return [
      clamp((clamp(nr * br, 0, 255) - 127.5) * ct + 127.5, 0, 255),
      clamp((clamp(ng * br, 0, 255) - 127.5) * ct + 127.5, 0, 255),
      clamp((clamp(nb * br, 0, 255) - 127.5) * ct + 127.5, 0, 255)
    ];
  }

  /**
   * Solves a CSS filter chain that normalizes dark raster sprites/icons to pure black and tints them to hex.
   * Needed because Gmail renders many sidebar/companion icons via background-image sprites rather than SVG.
   */
  function hexToCssFilter(hex) {
    const clean = normalizeHex(hex, "#e2e7f0");
    if (cssFilterCache.has(clean)) {
      const cached = cssFilterCache.get(clean);
      cssFilterCache.delete(clean);
      cssFilterCache.set(clean, cached);
      return cached;
    }
    const cacheAndReturn = (value) => {
      if (cssFilterCache.size >= 64) {
        const oldestKey = cssFilterCache.keys().next().value;
        if (oldestKey !== undefined) {
          cssFilterCache.delete(oldestKey);
        }
      }
      cssFilterCache.set(clean, value);
      return value;
    };
    const { r: tr, g: tg, b: tb } = hexToRgb(clean);
    if (Math.max(tr, tg, tb) - Math.min(tr, tg, tb) <= 2) {
      const pct = Math.round(((tr + tg + tb) / 3 / 255) * 100);
      return cacheAndReturn(`brightness(0) invert(${pct}%)`);
    }

    const loss = (f) => {
      const rgb = evalCssFilterRgb(f);
      return Math.abs(rgb[0] - tr) + Math.abs(rgb[1] - tg) + Math.abs(rgb[2] - tb);
    };

    const clampVec = (v) => {
      v[0] = clamp(v[0], 0, 100);
      v[1] = clamp(v[1], 0, 100);
      v[2] = clamp(v[2], 0, 4500);
      v[3] = ((v[3] % 360) + 360) % 360;
      v[4] = clamp(v[4], 0, 400);
      v[5] = clamp(v[5], 0, 400);
      return v;
    };

    const descend = (seed, initSteps, rounds) => {
      let cur = seed.slice();
      let curLoss = loss(cur);
      const steps = initSteps.slice();
      for (let round = 0; round < rounds && curLoss > 0.5; round += 1) {
        let improved = false;
        for (let i = 0; i < 6; i += 1) {
          for (const dir of [-1, 1]) {
            const next = cur.slice();
            next[i] += dir * steps[i];
            clampVec(next);
            const nl = loss(next);
            if (nl < curLoss) {
              cur = next;
              curLoss = nl;
              improved = true;
            }
          }
        }
        // Pairwise refinement escapes channel-clamp ridges where single-axis moves stall.
        if (!improved) {
          for (const [a, b] of [[0, 4], [2, 3], [0, 5], [4, 5], [1, 2]]) {
            for (const da of [-1, 1]) {
              for (const db of [-1, 1]) {
                const next = cur.slice();
                next[a] += da * steps[a];
                next[b] += db * steps[b];
                clampVec(next);
                const nl = loss(next);
                if (nl < curLoss) {
                  cur = next;
                  curLoss = nl;
                }
              }
            }
          }
        }
        for (let i = 0; i < 6; i += 1) {
          steps[i] *= 0.6;
        }
      }
      return { cur, curLoss };
    };

    const top = [];
    for (let h = 0; h < 360; h += 20) {
      for (const inv of [15, 40, 70]) {
        for (const sat of [100, 500, 1800]) {
          const cand = [inv, 100, sat, h, 100, 100];
          const l = loss(cand);
          if (top.length < 3 || l < top[top.length - 1].l) {
            top.push({ cand, l });
            top.sort((a, b) => a.l - b.l);
            if (top.length > 3) {
              top.pop();
            }
          }
        }
      }
    }

    let best = { cur: top[0].cand, curLoss: top[0].l };
    for (const entry of top) {
      const res = descend(entry.cand, [20, 25, 400, 24, 30, 25], 18);
      if (res.curLoss < best.curLoss) {
        best = res;
      }
      if (best.curLoss <= 0.5) {
        break;
      }
    }

    if (best.curLoss > 4) {
      const baseHue = (((rgbToHsl(tr, tg, tb).h * 360) - 38) % 360 + 360) % 360;
      for (const seed of [
        [50, 50, 350, baseHue, 100, 90],
        [60, 80, 700, baseHue, 95, 85],
        [75, 35, 300, baseHue, 100, 90],
        [85, 100, 250, baseHue, 95, 95]
      ]) {
        const res = descend(seed, [20, 25, 350, 24, 30, 25], 20);
        if (res.curLoss < best.curLoss) {
          best = res;
        }
        if (best.curLoss <= 0.5) {
          break;
        }
      }
    }

    const cur = best.cur;
    const res = `brightness(0) saturate(100%) invert(${cur[0].toFixed(1)}%) sepia(${cur[1].toFixed(1)}%) saturate(${cur[2].toFixed(1)}%) hue-rotate(${cur[3].toFixed(1)}deg) brightness(${cur[4].toFixed(1)}%) contrast(${cur[5].toFixed(1)}%)`;
    return cacheAndReturn(res);
  }

  /* ========================================================================
     3. Settings Sanitization & Theme Extraction
     ======================================================================== */

  function extractOptionalHex(val, fbVal) {
    if (val === "") {
      return "";
    }
    return normalizeHex(val, "") || normalizeHex(fbVal, "");
  }

  function extractThemeColors(source, fallback) {
    const src = source && typeof source === "object" ? source : {};
    const fb = fallback && typeof fallback === "object" ? fallback : DEFAULT_SETTINGS;
    const out = {};

    for (const key of REQUIRED_BASE_COLOR_KEYS) {
      out[key] = normalizeHex(src[key], normalizeHex(fb[key], DEFAULT_SETTINGS[key]));
    }

    const sidebarText = normalizeHex(src.sidebarText, normalizeHex(fb.sidebarText, DEFAULT_SETTINGS.sidebarText));
    const hasValidSrcSidebarText = typeof src.sidebarText === "string" && normalizeHex(src.sidebarText, "") !== "";
    const fbIconColor = normalizeHex(fb.sidebarIconColor, sidebarText);
    out.sidebarText = sidebarText;
    // Older saved themes only stored sidebarText; derive sidebarIconColor from it unless overridden.
    out.sidebarIconColor = normalizeHex(src.sidebarIconColor, hasValidSrcSidebarText ? sidebarText : fbIconColor);

    for (const key of OPTIONAL_COLOR_KEYS) {
      out[key] = extractOptionalHex(src[key], fb[key]);
    }
    return out;
  }

  function sanitizeCustomThemes(rawList) {
    if (!Array.isArray(rawList)) {
      return [];
    }
    const clean = [];
    const seenIds = new Set();
    for (let i = 0; i < rawList.length && clean.length < MAX_CUSTOM_THEMES; i += 1) {
      const item = rawList[i];
      if (!item || typeof item !== "object") {
        continue;
      }
      const rawId = typeof item.id === "string" ? item.id.trim() : "";
      let safeId;
      if (rawId.startsWith("saved:") && rawId.length > 6) {
        safeId = rawId.slice(0, 64);
        if (seenIds.has(safeId)) {
          continue;
        }
      } else {
        let fallbackIdx = clean.length + 1;
        do {
          safeId = `saved:theme_${fallbackIdx}`;
          fallbackIdx += 1;
        } while (seenIds.has(safeId));
      }
      seenIds.add(safeId);
      const rawLabel = typeof item.label === "string" ? item.label.trim().replace(/\s+/g, " ") : "";
      clean.push({
        id: safeId,
        label: (rawLabel || `Custom ${clean.length + 1}`).slice(0, 32),
        ...extractThemeColors(item, DEFAULT_SETTINGS)
      });
    }
    return clean;
  }

  function sanitizeSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const customThemes = sanitizeCustomThemes(src.customThemes);
    const savedThemeIds = new Set(customThemes.map((item) => item.id));

    let presetName = DEFAULT_SETTINGS.preset;
    if (typeof src.preset === "string") {
      presetName =
        src.preset === "custom" ||
        Object.prototype.hasOwnProperty.call(PRESETS, src.preset) ||
        savedThemeIds.has(src.preset)
          ? src.preset
          : "custom";
    }

    const hasLineWidth = Number.isFinite(parseFiniteNumber(src.lineWidth));
    const lineWidth = clampNumber(src.lineWidth, DEFAULT_SETTINGS.lineWidth, 0, 4);
    const emailLineFallback = hasLineWidth ? lineWidth : DEFAULT_SETTINGS.emailLineWidth;

    return {
      enabled: typeof src.enabled === "boolean" ? src.enabled : DEFAULT_SETTINGS.enabled,
      showHeaderButton: typeof src.showHeaderButton === "boolean"
        ? src.showHeaderButton
        : DEFAULT_SETTINGS.showHeaderButton,
      headerLogo: VALID_HEADER_LOGOS.has(src.headerLogo) ? src.headerLogo : DEFAULT_SETTINGS.headerLogo,
      preset: presetName,
      emailBodyMode: VALID_EMAIL_MODES.has(src.emailBodyMode) ? src.emailBodyMode : DEFAULT_SETTINGS.emailBodyMode,
      shadeOffset: clampNumber(src.shadeOffset, DEFAULT_SETTINGS.shadeOffset, -25, 25),
      ...extractThemeColors(src, DEFAULT_SETTINGS),
      lineOpacity: clampNumber(src.lineOpacity, DEFAULT_SETTINGS.lineOpacity, 0, 1),
      lineWidth,
      emailLineWidth: clampNumber(src.emailLineWidth, emailLineFallback, 0, 4),
      cornerRadius: clampNumber(src.cornerRadius, DEFAULT_SETTINGS.cornerRadius, 0, 24),
      emailGap: clampNumber(src.emailGap, DEFAULT_SETTINGS.emailGap, 0, 18),
      rowPaddingY: clampNumber(src.rowPaddingY, DEFAULT_SETTINGS.rowPaddingY, 2, 18),
      fontScale: clampNumber(src.fontScale, DEFAULT_SETTINGS.fontScale, 85, 125),
      sidebarFontScale: clampNumber(src.sidebarFontScale, DEFAULT_SETTINGS.sidebarFontScale, 85, 150),
      sidebarIconScale: clampNumber(src.sidebarIconScale, DEFAULT_SETTINGS.sidebarIconScale, 85, 150),
      sidebarCountScale: clampNumber(src.sidebarCountScale, DEFAULT_SETTINGS.sidebarCountScale, 85, 175),
      composeBtnScale: clampNumber(src.composeBtnScale, DEFAULT_SETTINGS.composeBtnScale, 75, 150),
      composeBtnHeight: clampNumber(src.composeBtnHeight, DEFAULT_SETTINGS.composeBtnHeight, 28, 56),
      composeBtnWidth: (() => {
        const n = parseFiniteNumber(src.composeBtnWidth);
        if (!Number.isFinite(n) || n <= 0) {
          return 0;
        }
        // Migrate legacy px values (>100) cleanly to percent of a 240px sidebar row.
        const pct = n > 100 ? Math.round((n / 240) * 100) : Math.round(n);
        return clamp(pct, 50, 100);
      })(),
      composeBtnRadius: clampNumber(src.composeBtnRadius, DEFAULT_SETTINGS.composeBtnRadius, 4, 28),
      unreadUseAccentColor: typeof src.unreadUseAccentColor === "boolean"
        ? src.unreadUseAccentColor
        : DEFAULT_SETTINGS.unreadUseAccentColor,
      unreadAccentColor: normalizeHex(src.unreadAccentColor, DEFAULT_SETTINGS.unreadAccentColor),
      unreadStripeWidth: clampNumber(src.unreadStripeWidth, DEFAULT_SETTINGS.unreadStripeWidth, 0, 6),
      unreadDot: typeof src.unreadDot === "boolean" ? src.unreadDot : DEFAULT_SETTINGS.unreadDot,
      unreadTimeMode: VALID_UNREAD_TIME_MODES.has(src.unreadTimeMode)
        ? src.unreadTimeMode
        : DEFAULT_SETTINGS.unreadTimeMode,
      unreadBorderBoost: typeof src.unreadBorderBoost === "boolean"
        ? src.unreadBorderBoost
        : DEFAULT_SETTINGS.unreadBorderBoost,
      unreadBgBoost: clampNumber(src.unreadBgBoost, DEFAULT_SETTINGS.unreadBgBoost, 0, 40),
      faviconStyle: VALID_FAVICON_STYLES.has(src.faviconStyle)
        ? src.faviconStyle
        : DEFAULT_SETTINGS.faviconStyle,
      faviconPreset: typeof src.faviconPreset === "string" &&
        (src.faviconPreset === "auto" || Object.prototype.hasOwnProperty.call(PRESETS, src.faviconPreset))
        ? src.faviconPreset
        : DEFAULT_SETTINGS.faviconPreset,
      faviconIconScale: clampNumber(src.faviconIconScale, DEFAULT_SETTINGS.faviconIconScale, 50, 100),
      faviconBadgeMode: VALID_FAVICON_BADGE_MODES.has(src.faviconBadgeMode)
        ? src.faviconBadgeMode
        : DEFAULT_SETTINGS.faviconBadgeMode,
      faviconBadgeColorMode: VALID_FAVICON_BADGE_COLOR_MODES.has(src.faviconBadgeColorMode)
        ? src.faviconBadgeColorMode
        : DEFAULT_SETTINGS.faviconBadgeColorMode,
      faviconBadgeColor: normalizeHex(src.faviconBadgeColor, DEFAULT_SETTINGS.faviconBadgeColor),
      faviconBadgeTextColorMode: VALID_FAVICON_BADGE_TEXT_MODES.has(src.faviconBadgeTextColorMode)
        ? src.faviconBadgeTextColorMode
        : DEFAULT_SETTINGS.faviconBadgeTextColorMode,
      faviconBadgeTextColor: normalizeHex(src.faviconBadgeTextColor, DEFAULT_SETTINGS.faviconBadgeTextColor),
      faviconBadgeScale: clampNumber(src.faviconBadgeScale, DEFAULT_SETTINGS.faviconBadgeScale, 100, 200),
      customThemes
    };
  }

  /**
   * Applies only color tokens from a preset or saved custom theme while preserving
   * all layout, typography, opacity, line width, shade, and unread settings.
   */
  function applyThemeColors(settings, sourceColors, presetId) {
    const base = sanitizeSettings(settings);
    const colors = extractThemeColors(sourceColors, DEFAULT_SETTINGS);
    return sanitizeSettings({
      ...base,
      preset: typeof presetId === "string" && presetId ? presetId : "custom",
      ...colors
    });
  }

  /* ========================================================================
     4. Theme Token Computation & Header Logo SVG Builder
     ======================================================================== */

  function contrastInkFor(bgHex) {
    return getLuminance(bgHex) > ACCENT_DARK_LUM_THRESHOLD ? "#101216" : "#ffffff";
  }

  /**
   * Computes final CSS variable tokens from sanitized user settings, resolving
   * surface lightness shifts, dark/light scheme polarity, and optional auto colors.
   */
  function computeThemeTokens(settings, skipSanitize = false) {
    const s = skipSanitize ? settings : sanitizeSettings(settings);
    const canvas = shiftLightness(s.bgCanvas, s.shadeOffset);
    const sidebar = shiftLightness(s.bgSidebar, s.shadeOffset);
    const header = shiftLightness(s.bgHeader, s.shadeOffset);
    const surface = shiftLightness(s.bgSurface, s.shadeOffset);
    const emailBody = shiftLightness(s.bgEmailBody, s.shadeOffset);
    const unread = shiftLightness(s.bgUnread, s.shadeOffset);
    const hover = shiftLightness(s.bgHover, s.shadeOffset);

    const isDark = getLuminance(surface) < DARK_SURFACE_LUM_THRESHOLD;
    const sidebarIsDark = getLuminance(sidebar) < DARK_SURFACE_LUM_THRESHOLD;
    const headerIsDark = getLuminance(header) < DARK_SURFACE_LUM_THRESHOLD;
    const accentIsDark = getLuminance(s.accentColor) <= ACCENT_DARK_LUM_THRESHOLD;

    const headerText = s.headerText || (headerIsDark === isDark
      ? s.textPrimary
      : (headerIsDark ? "#e6e9ef" : "#1f2328"));
    const activePill = s.bgPill || mixHex(sidebar, s.accentColor, sidebarIsDark ? 0.28 : 0.22);
    const selectedRow = s.bgSelected || mixHex(surface, s.accentColor, isDark ? 0.24 : 0.18);
    const inputBg = s.bgInput || shiftLightness(surface, isDark ? 5 : -3);
    const chipBg = s.bgChip || shiftLightness(surface, isDark ? 8 : -6);
    const accentText = s.accentText || contrastInkFor(s.accentColor);

    const unreadAccent = s.unreadUseAccentColor ? s.accentColor : s.unreadAccentColor;
    const unreadBg = s.unreadBgBoost > 0 ? mixHex(unread, unreadAccent, s.unreadBgBoost / 100) : unread;
    const unreadBorder = mixHex(s.lineColor, unreadAccent, 0.72);
    const unreadTimePill = mixHex(unreadBg, unreadAccent, isDark ? 0.28 : 0.2);

    const composeIsPill = s.composeBtnRadius >= s.composeBtnHeight / 2;
    const composeBtnRadiusVal = composeIsPill ? "999px" : `${s.composeBtnRadius}px`;
    const composeBtnIconSize = clamp(Math.round(s.composeBtnHeight * 0.46), 14, 22);
    const composeBtnFontSize = s.composeBtnHeight <= 32 ? "13px" : (s.composeBtnHeight <= 40 ? "13.5px" : "14px");
    const composeBtnWidthVal = s.composeBtnWidth > 0
      ? `calc(var(--gmc-compose-track-width, 240px) * ${(s.composeBtnWidth / 100).toFixed(2)})`
      : "auto";

    return {
      isDark,
      sidebarIsDark,
      headerIsDark,
      accentIsDark,
      hasEmailGap: s.emailGap > 0,
      hasSidebarFontScale: s.sidebarFontScale !== 100,
      hasSidebarIconScale: s.sidebarIconScale !== 100,
      hasSidebarCountScale: s.sidebarCountScale !== 100,
      hasComposeBtnScale: s.composeBtnScale !== 100,
      hasUnreadStripe: s.unreadStripeWidth > 0,
      hasUnreadDot: s.unreadDot,
      unreadTimeMode: s.unreadTimeMode,
      hasUnreadBorder: s.unreadBorderBoost,
      vars: {
        "--gmc-bg-canvas": canvas,
        "--gmc-bg-sidebar": sidebar,
        "--gmc-bg-header": header,
        "--gmc-bg-surface": surface,
        "--gmc-bg-email": emailBody,
        "--gmc-bg-unread": unreadBg,
        "--gmc-bg-hover": hover,
        "--gmc-bg-selected": selectedRow,
        "--gmc-bg-pill": activePill,
        "--gmc-bg-input": inputBg,
        "--gmc-bg-chip": chipBg,
        "--gmc-text-primary": s.textPrimary,
        "--gmc-text-muted": s.textMuted,
        "--gmc-header-text": headerText,
        "--gmc-sidebar-text": s.sidebarText,
        "--gmc-sidebar-icon-color": s.sidebarIconColor,
        "--gmc-sidebar-icon-filter": hexToCssFilter(s.sidebarIconColor),
        "--gmc-sidebar-icon-scale": (s.sidebarIconScale / 100).toFixed(3),
        "--gmc-accent": s.accentColor,
        "--gmc-accent-text": accentText,
        "--gmc-unread-accent": unreadAccent,
        "--gmc-unread-accent-text": contrastInkFor(unreadAccent),
        "--gmc-unread-stripe-width": `${s.unreadStripeWidth}px`,
        "--gmc-unread-border": unreadBorder,
        "--gmc-unread-time-pill": unreadTimePill,
        "--gmc-line-color": hexToRgba(s.lineColor, s.lineOpacity),
        "--gmc-line-width": `${s.lineWidth}px`,
        "--gmc-email-line-width": `${s.emailLineWidth}px`,
        "--gmc-radius": `${s.cornerRadius}px`,
        "--gmc-radius-sm": `${Math.round(s.cornerRadius * 0.65)}px`,
        "--gmc-radius-lg": `${Math.round(s.cornerRadius * 1.25)}px`,
        "--gmc-email-gap": `${s.emailGap}px`,
        "--gmc-row-py": `${s.rowPaddingY}px`,
        "--gmc-font-scale": `${s.fontScale}%`,
        "--gmc-sidebar-font-size": `${((14 * s.sidebarFontScale) / 100).toFixed(2)}px`,
        "--gmc-sidebar-count-size": `${((12 * s.sidebarCountScale) / 100).toFixed(2)}px`,
        "--gmc-compose-btn-scale": (s.composeBtnScale / 100).toFixed(3),
        "--gmc-compose-btn-height": `${s.composeBtnHeight}px`,
        "--gmc-compose-btn-width": composeBtnWidthVal,
        "--gmc-compose-btn-radius": composeBtnRadiusVal,
        "--gmc-compose-btn-icon-size": `${composeBtnIconSize}px`,
        "--gmc-compose-btn-font-size": composeBtnFontSize
      }
    };
  }

  const HEADER_LOGO_SHAPES = {
    folded: [
      ["path", { d: "M3 7.5v14.5a2 2 0 0 0 2 2h4.5V12.2L3 7.5z", fill: "#4285f4" }],
      ["path", { d: "M33 7.5v14.5a2 2 0 0 1-2 2h-4.5V12.2L33 7.5z", fill: "#34a853" }],
      ["path", { d: "M9.5 12.2L18 18.6l8.5-6.4V5.2L18 11.6 9.5 5.2v7z", fill: "#ea4335" }],
      ["path", { d: "M3 7.5C3 5.57 4.57 4 6.5 4h1l2 1.2v7L3 7.5z", fill: "#c5221f" }],
      ["path", { d: "M33 7.5C33 5.57 31.43 4 29.5 4h-1l-2 1.2v7L33 7.5z", fill: "#fbbc04" }]
    ],
    wireframe: [
      ["rect", { x: "2.5", y: "3.5", width: "31", height: "21", rx: "5.5", fill: "none", "stroke-width": "2.4", class: "gmc-stroke-accent" }],
      ["path", { d: "M4 6.5L18 16.5 32 6.5", fill: "none", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", class: "gmc-stroke-header-text" }],
      ["circle", { cx: "29.5", cy: "7.5", r: "2.2", class: "gmc-fill-accent" }]
    ],
    plane: [
      ["path", { d: "M3 13.5L32.5 3.5 23.5 24.5 16.5 17 3 13.5z", class: "gmc-fill-accent" }],
      ["path", { d: "M32.5 3.5L14 16.4l2.5 6.8 3.2-4.6L32.5 3.5z", opacity: "0.88", class: "gmc-fill-header-text" }]
    ],
    dualtone: [
      ["rect", { x: "2", y: "3", width: "32", height: "22", rx: "6", class: "gmc-fill-accent" }],
      ["path", { d: "M5 7.5L18 16.5 31 7.5", fill: "none", "stroke-width": "2.7", "stroke-linecap": "round", "stroke-linejoin": "round", class: "gmc-stroke-header-bg" }]
    ],
    terminal: [
      ["rect", { x: "2", y: "3", width: "32", height: "22", rx: "4.5", "stroke-width": "2", class: "gmc-fill-accent-tint gmc-stroke-accent" }],
      ["path", { d: "M9 19V9l9 6.5L27 9v10", fill: "none", "stroke-width": "2.4", "stroke-linecap": "round", "stroke-linejoin": "round", class: "gmc-stroke-header-text" }]
    ]
  };

  function addSvgNode(doc, tag, attrs) {
    const el = doc.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, String(val));
    }
    return el;
  }

  /**
   * Builds a 2D vector SVG icon for one of the selectable header logo styles.
   */
  function createLogoSvg(logoId, doc = globalScope.document, width = 28, height = 22) {
    const shapes = logoId && logoId !== "default" ? HEADER_LOGO_SHAPES[logoId] : null;
    if (!doc || !shapes) {
      return null;
    }
    const svg = addSvgNode(doc, "svg", {
      viewBox: "0 0 36 28",
      width,
      height,
      "aria-hidden": "true",
      class: "gmc-logo-svg"
    });
    for (const [tag, attrs] of shapes) {
      svg.appendChild(addSvgNode(doc, tag, attrs));
    }
    return svg;
  }

  function resolveFaviconPalette(settings) {
    const s = settings || DEFAULT_SETTINGS;
    const presetId = s.faviconPreset && s.faviconPreset !== "auto" && PRESETS[s.faviconPreset]
      ? s.faviconPreset
      : "auto";
    if (presetId !== "auto") {
      const p = PRESETS[presetId];
      return {
        bgSurface: p.bgSurface,
        bgHeader: p.bgHeader,
        accentColor: p.accentColor,
        textPrimary: p.textPrimary,
        textMuted: p.textMuted,
        sidebarIconColor: p.sidebarIconColor || p.accentColor,
        lineColor: p.lineColor
      };
    }
    const shadeOffset = clampNumber(s.shadeOffset, 0, -25, 25);
    const accent = normalizeHex(s.accentColor, DEFAULT_SETTINGS.accentColor);
    return {
      bgSurface: shiftLightness(normalizeHex(s.bgSurface, DEFAULT_SETTINGS.bgSurface), shadeOffset),
      bgHeader: shiftLightness(normalizeHex(s.bgHeader, DEFAULT_SETTINGS.bgHeader), shadeOffset),
      accentColor: accent,
      textPrimary: normalizeHex(s.textPrimary, DEFAULT_SETTINGS.textPrimary),
      textMuted: normalizeHex(s.textMuted, DEFAULT_SETTINGS.textMuted),
      sidebarIconColor: normalizeHex(s.sidebarIconColor || accent, accent),
      lineColor: normalizeHex(s.lineColor, DEFAULT_SETTINGS.lineColor)
    };
  }

  function resolveFaviconBadgeColors(settings, palette) {
    const s = settings || DEFAULT_SETTINGS;
    const mode = VALID_FAVICON_BADGE_COLOR_MODES.has(s.faviconBadgeColorMode)
      ? s.faviconBadgeColorMode
      : "accent";
    let fill = palette.accentColor;
    if (mode === "red") {
      fill = FAVICON_CLASSIC_RED;
    } else if (mode === "custom") {
      fill = normalizeHex(s.faviconBadgeColor, FAVICON_CLASSIC_RED);
    }
    const autoInk = contrastInkFor(fill);
    const ink = s.faviconBadgeTextColorMode === "custom"
      ? normalizeHex(s.faviconBadgeTextColor, autoInk)
      : autoInk;
    return { fill, ink };
  }

  function buildFaviconShapes(styleId, palette) {
    const darkSurface = getLuminance(palette.bgSurface) < DARK_SURFACE_LUM_THRESHOLD;
    const leftFold = mixHex(palette.accentColor, palette.textPrimary, 0.25);
    const rightFold = mixHex(palette.accentColor, palette.sidebarIconColor || palette.accentColor, 0.55);
    const centerV = palette.accentColor;
    const shoulder = mixHex(palette.accentColor, palette.lineColor, 0.35);
    const wing = darkSurface ? palette.textPrimary : palette.textMuted;

    if (styleId === "folded") {
      return [
        ["path", { d: "M1 16v35a6 6 0 0 0 6 6h10V30L1 16z", fill: leftFold }],
        ["path", { d: "M63 16v35a6 6 0 0 1-6 6H47V30l16-14z", fill: rightFold }],
        ["path", { d: "M17 30l15 13.5L47 30V13L32 26.5 17 13v17z", fill: centerV }],
        ["path", { d: "M1 16c0-5.5 4.5-9.5 10-9.5h3.5l2.5 6.5v17L1 16z", fill: shoulder }],
        ["path", { d: "M63 16c0-5.5-4.5-9.5-10-9.5h-3.5L47 13v17l16-14z", fill: wing, opacity: "0.9" }]
      ];
    }
    if (styleId === "tile") {
      return [
        ["rect", { x: "1.5", y: "1.5", width: "61", height: "61", rx: "14", fill: palette.bgSurface, stroke: palette.lineColor, "stroke-width": "3" }],
        ["path", { d: "M13 47V20l19 15 19-15v27", fill: "none", stroke: palette.accentColor, "stroke-width": "6.6", "stroke-linecap": "round", "stroke-linejoin": "round" }]
      ];
    }
    if (styleId === "outline") {
      return [
        ["rect", { x: "2.6", y: "7", width: "58.8", height: "50", rx: "10", fill: "none", stroke: palette.accentColor, "stroke-width": "5.2" }],
        ["path", { d: "M5 13l27 21 27-21", fill: "none", stroke: palette.textPrimary, "stroke-width": "5", "stroke-linecap": "round", "stroke-linejoin": "round" }]
      ];
    }
    if (styleId === "solid") {
      const ink = contrastInkFor(palette.accentColor);
      return [
        ["rect", { x: "1", y: "4", width: "62", height: "56", rx: "12", fill: palette.accentColor }],
        ["path", { d: "M9 17l23 18 23-18", fill: "none", stroke: ink, "stroke-width": "6.4", "stroke-linecap": "round", "stroke-linejoin": "round" }]
      ];
    }
    return [];
  }

  function buildFaviconBadgeShapes(badgeMode, unreadCount, badgeColors, palette, badgeScale = DEFAULT_SETTINGS.faviconBadgeScale) {
    const safeCount = Math.max(0, Math.floor(Number(unreadCount) || 0));
    if (badgeMode === "none" || safeCount <= 0) {
      return [];
    }
    const k = clampNumber(badgeScale, DEFAULT_SETTINGS.faviconBadgeScale, 100, 200) / 100;
    const ring = getLuminance(palette.bgSurface) < DARK_SURFACE_LUM_THRESHOLD ? "#101216" : "#ffffff";
    if (badgeMode === "dot") {
      const strokeW = Number(Math.min(3.4, Math.max(2.6, 2.6 + (k - 1) * 0.8)).toFixed(2));
      const r = Number(Math.min(22.5, 10.5 + (k - 1) * 12).toFixed(2));
      const cx = Number((64 - r - strokeW / 2 - 0.5).toFixed(2));
      const cy = Number((r + strokeW / 2 + 0.5).toFixed(2));
      return [
        ["circle", { cx: String(cx), cy: String(cy), r: String(r), fill: badgeColors.fill, stroke: ring, "stroke-width": String(strokeW) }]
      ];
    }
    const label = safeCount > 99 ? "99+" : String(safeCount);
    const strokeW = Number(Math.min(3.2, Math.max(2.4, 2.4 + (k - 1) * 0.8)).toFixed(2));
    const maxW = 64 - strokeW - 0.8;
    const maxH = 52;
    const h = Number(Math.min(maxH, 26 * k).toFixed(2));
    const rawW = label.length >= 3 ? h * 1.56 : (label.length === 2 ? h * 1.24 : h);
    const w = Number(Math.min(maxW, rawW).toFixed(2));
    const x = Number(Math.max(strokeW / 2 + 0.4, 64 - w - strokeW / 2 - 0.4).toFixed(2));
    const y = Number((strokeW / 2 + 0.4).toFixed(2));
    const rx = Number((Math.min(h, w) / 2).toFixed(2));
    const fs = Number((
      label.length >= 3
        ? Math.min(h * 0.62, (w - 6) / 1.95)
        : Math.min(h * 0.72, (w - 4) / (label.length === 1 ? 0.8 : 1.28))
    ).toFixed(2));
    return [
      ["rect", { x: String(x), y: String(y), width: String(w), height: String(h), rx: String(rx), fill: badgeColors.fill, stroke: ring, "stroke-width": String(strokeW) }],
      ["text", {
        x: String(Number((x + w / 2).toFixed(2))),
        y: String(Number((y + h / 2).toFixed(2))),
        fill: badgeColors.ink,
        "font-family": "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
        "font-size": String(fs),
        "font-weight": "800",
        "text-anchor": "middle",
        "dominant-baseline": "central"
      }, label]
    ];
  }

  function wrapIconShapesForScale(shapes, iconScale) {
    const pct = clampNumber(iconScale, DEFAULT_SETTINGS.faviconIconScale, 50, 100);
    if (pct >= 100) {
      return shapes;
    }
    const k = pct / 100;
    const offset = Number((32 * (1 - k)).toFixed(2));
    return [["g", { transform: `translate(${offset} ${offset}) scale(${Number(k.toFixed(4))})` }, shapes]];
  }

  function getFaviconRenderParts(settings, unreadCount = 0, styleOverride = null) {
    const s = settings || DEFAULT_SETTINGS;
    const styleId = styleOverride || s.faviconStyle;
    if (!styleId || styleId === "default") {
      return null;
    }
    const palette = resolveFaviconPalette(s);
    const shapes = buildFaviconShapes(styleId, palette);
    if (!shapes.length) {
      return null;
    }
    const scaledShapes = wrapIconShapesForScale(shapes, s.faviconIconScale);
    const badgeColors = resolveFaviconBadgeColors(s, palette);
    const badgeMode = VALID_FAVICON_BADGE_MODES.has(s.faviconBadgeMode) ? s.faviconBadgeMode : "count";
    const badgeShapes = buildFaviconBadgeShapes(badgeMode, unreadCount, badgeColors, palette, s.faviconBadgeScale);
    return [...scaledShapes, ...badgeShapes];
  }

  function appendSvgPart(doc, parent, [tag, attrs, content]) {
    const node = addSvgNode(doc, tag, attrs);
    if (Array.isArray(content)) {
      for (const child of content) {
        appendSvgPart(doc, node, child);
      }
    } else if (typeof content === "string") {
      node.textContent = content;
    }
    parent.appendChild(node);
  }

  function createFaviconSvg(settings, unreadCount = 0, doc = globalScope.document, size = 32, styleOverride = null) {
    if (!doc) {
      return null;
    }
    const nodes = getFaviconRenderParts(settings, unreadCount, styleOverride);
    if (!nodes) {
      return null;
    }
    const svg = addSvgNode(doc, "svg", {
      viewBox: "0 0 64 64",
      width: size,
      height: size,
      "aria-hidden": "true"
    });
    for (const part of nodes) {
      appendSvgPart(doc, svg, part);
    }
    return svg;
  }

  function serializeFaviconSvgDataUrl(settings, unreadCount = 0) {
    const nodes = getFaviconRenderParts(settings, unreadCount, null);
    if (!nodes) {
      return "";
    }
    const esc = (str) => String(str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const renderNode = ([tag, attrs, content]) => {
      const attrStr = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(" ");
      if (Array.isArray(content)) {
        return `<${tag} ${attrStr}>${content.map(renderNode).join("")}</${tag}>`;
      }
      if (typeof content === "string") {
        return `<${tag} ${attrStr}>${esc(content)}</${tag}>`;
      }
      return `<${tag} ${attrStr}/>`;
    };

    const body = nodes.map(renderNode).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${body}</svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  globalScope.GMC = {
    STORAGE_KEY: "gmcSettings",
    HEADER_LOGOS,
    UNREAD_TIME_MODES,
    FAVICON_STYLES,
    FAVICON_BADGE_MODES,
    FAVICON_BADGE_COLOR_MODES,
    THEME_COLOR_KEYS,
    MAX_CUSTOM_THEMES,
    DARK_SURFACE_LUM_THRESHOLD,
    PRESETS,
    DEFAULT_SETTINGS,
    extractThemeColors,
    applyThemeColors,
    sanitizeSettings,
    computeThemeTokens,
    createLogoSvg,
    resolveFaviconPalette,
    resolveFaviconBadgeColors,
    createFaviconSvg,
    serializeFaviconSvgDataUrl,
    normalizeHex,
    computeShade,
    shiftLightness,
    getLuminance,
    hexToRgba,
    hexToCssFilter
  };
})(globalThis);
