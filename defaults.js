(function initGmailCustomizerDefaults(globalScope) {
  "use strict";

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
    "headerText",
    "bgInput",
    "bgChip",
    "bgSelected",
    "bgPill",
    "accentText"
  ];

  const MAX_CUSTOM_THEMES = 24;

  const DEFAULT_SETTINGS = {
    enabled: true,
    showHeaderButton: true,
    headerLogo: "default",
    preset: "charcoal",
    emailBodyMode: "theme", // "theme" | "invert" | "native"
    shadeOffset: 0,         // -25 to +25 lightness shift applied to surfaces
    bgCanvas: PRESETS.charcoal.bgCanvas,
    bgSidebar: PRESETS.charcoal.bgSidebar,
    bgHeader: PRESETS.charcoal.bgHeader,
    bgSurface: PRESETS.charcoal.bgSurface,
    bgEmailBody: PRESETS.charcoal.bgEmailBody,
    bgUnread: PRESETS.charcoal.bgUnread,
    bgHover: PRESETS.charcoal.bgHover,
    textPrimary: PRESETS.charcoal.textPrimary,
    textMuted: PRESETS.charcoal.textMuted,
    sidebarText: PRESETS.charcoal.sidebarText,
    sidebarIconColor: PRESETS.charcoal.sidebarIconColor,
    accentColor: PRESETS.charcoal.accentColor,
    lineColor: PRESETS.charcoal.lineColor,
    headerText: "",
    bgInput: "",
    bgChip: "",
    bgSelected: "",
    bgPill: "",
    accentText: "",
    lineOpacity: PRESETS.charcoal.lineOpacity,
    lineWidth: PRESETS.charcoal.lineWidth,
    emailLineWidth: PRESETS.charcoal.lineWidth,
    cornerRadius: 12,       // 0 to 24 px
    emailGap: 0,            // 0 to 18 px
    rowPaddingY: 8,         // 2 to 18 px
    fontScale: 100,         // 85 to 125 %
    sidebarFontScale: 100,  // 85 to 150 %
    sidebarIconScale: 100,  // 85 to 150 %
    sidebarCountScale: 100, // 85 to 175 %
    composeBtnScale: 100,   // 75 to 150 %
    unreadUseAccentColor: true,
    unreadAccentColor: PRESETS.charcoal.accentColor,
    unreadStripeWidth: 0,   // 0 to 6 px
    unreadDot: false,
    unreadTimeMode: "none", // "none" | "accent" | "pill" | "new_badge"
    unreadBorderBoost: false,
    unreadBgBoost: 0,       // 0 to 40 %
    customThemes: []
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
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
      const r = trimmed[1];
      const g = trimmed[2];
      const b = trimmed[3];
      return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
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
      switch (max) {
        case rn:
          h = (gn - bn) / d + (gn < bn ? 6 : 0);
          break;
        case gn:
          h = (bn - rn) / d + 2;
          break;
        default:
          h = (rn - gn) / d + 4;
          break;
      }
      h /= 6;
    }

    return { h, s, l };
  }

  function hslToRgb(h, s, l) {
    if (s === 0) {
      const v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    const hue2rgb = (p, q, t) => {
      let tn = t;
      if (tn < 0) tn += 1;
      if (tn > 1) tn -= 1;
      if (tn < 1 / 6) return p + (q - p) * 6 * tn;
      if (tn < 1 / 2) return q;
      if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return {
      r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, h) * 255),
      b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    };
  }

  /**
   * Shifts a hex color's lightness by offsetPct (-40..+40) while preserving hue and saturation.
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
   * Relative luminance (0 = black, 1 = white) for deciding dark vs light polarity.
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
    const a = clamp(Number(alpha), 0, 1);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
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
   * Computes a shaded hex color across black (0), baseHex (50), and white (100).
   */
  function computeShade(baseHex, shadeVal) {
    const clean = normalizeHex(baseHex, "#8aadf4");
    const { r, g, b } = hexToRgb(clean);
    const val = clamp(Number.isFinite(Number(shadeVal)) ? Number(shadeVal) : 50, 0, 100);
    if (val <= 50) {
      const f = val / 50;
      return rgbToHex(r * f, g * f, b * f);
    }
    const f = (val - 50) / 50;
    return rgbToHex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
  }

  const cssFilterCache = new Map();
  const evalCssFilterRgb = (f) => {
    let r = 0;
    let g = 0;
    let b = 0;
    const mul = (m) => {
      const nr = clamp(r * m[0] + g * m[1] + b * m[2], 0, 255);
      const ng = clamp(r * m[3] + g * m[4] + b * m[5], 0, 255);
      const nb = clamp(r * m[6] + g * m[7] + b * m[8], 0, 255);
      r = nr;
      g = ng;
      b = nb;
    };
    const inv = f[0] / 100;
    r = (1 - inv) * r + inv * (255 - r);
    g = (1 - inv) * g + inv * (255 - g);
    b = (1 - inv) * b + inv * (255 - b);
    const sep = f[1] / 100;
    mul([
      0.393 + 0.607 * (1 - sep), 0.769 - 0.769 * (1 - sep), 0.189 - 0.189 * (1 - sep),
      0.349 - 0.349 * (1 - sep), 0.686 + 0.314 * (1 - sep), 0.168 - 0.168 * (1 - sep),
      0.272 - 0.272 * (1 - sep), 0.534 - 0.534 * (1 - sep), 0.131 + 0.869 * (1 - sep)
    ]);
    const sat = f[2] / 100;
    mul([
      0.213 + 0.787 * sat, 0.715 - 0.715 * sat, 0.072 - 0.072 * sat,
      0.213 - 0.213 * sat, 0.715 + 0.285 * sat, 0.072 - 0.072 * sat,
      0.213 - 0.213 * sat, 0.715 - 0.715 * sat, 0.072 + 0.928 * sat
    ]);
    const rad = (f[3] * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    mul([
      0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928,
      0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.140, 0.072 - cos * 0.072 - sin * 0.283,
      0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072
    ]);
    const br = f[4] / 100;
    r = clamp(r * br, 0, 255);
    g = clamp(g * br, 0, 255);
    b = clamp(b * br, 0, 255);
    const ct = f[5] / 100;
    return [
      clamp((r - 127.5) * ct + 127.5, 0, 255),
      clamp((g - 127.5) * ct + 127.5, 0, 255),
      clamp((b - 127.5) * ct + 127.5, 0, 255)
    ];
  };

  /**
   * Converts an sRGB hex color into a CSS filter chain that normalizes monochrome
   * source icons to pure black and tints them to match the target color uniformly.
   */
  function hexToCssFilter(hex) {
    const clean = normalizeHex(hex, "#e2e7f0");
    if (cssFilterCache.has(clean)) {
      return cssFilterCache.get(clean);
    }
    if (cssFilterCache.size >= 64) {
      cssFilterCache.clear();
    }
    const { r: tr, g: tg, b: tb } = hexToRgb(clean);
    if (Math.max(tr, tg, tb) - Math.min(tr, tg, tb) <= 2) {
      const pct = Math.round(((tr + tg + tb) / 3 / 255) * 100);
      const res = `brightness(0) invert(${pct}%)`;
      cssFilterCache.set(clean, res);
      return res;
    }
    const loss = (f) => {
      const [r, g, b] = evalCssFilterRgb(f);
      return Math.abs(r - tr) + Math.abs(g - tg) + Math.abs(b - tb);
    };
    let best = [50, 100, 500, 0, 100, 100];
    let bestLoss = Infinity;
    for (let h = 0; h < 360; h += 30) {
      for (const inv of [15, 50, 85]) {
        for (const sat of [100, 800, 2500]) {
          const cand = [inv, 100, sat, h, 100, 100];
          const l = loss(cand);
          if (l < bestLoss) {
            bestLoss = l;
            best = cand;
          }
        }
      }
    }
    let cur = best.slice();
    let curLoss = bestLoss;
    const steps = [25, 25, 450, 30, 35, 25];
    for (let round = 0; round < 14; round++) {
      for (let i = 0; i < 6; i++) {
        for (const dir of [-1, 1]) {
          const next = cur.slice();
          next[i] += dir * steps[i];
          if (i <= 1) next[i] = clamp(next[i], 0, 100);
          else if (i === 3) next[i] = ((next[i] % 360) + 360) % 360;
          else next[i] = clamp(next[i], 0, 4500);
          const nl = loss(next);
          if (nl < curLoss) {
            cur = next;
            curLoss = nl;
          }
        }
      }
      for (let i = 0; i < 6; i++) {
        steps[i] *= 0.6;
      }
    }
    const res = `brightness(0) saturate(100%) invert(${cur[0].toFixed(1)}%) sepia(${cur[1].toFixed(1)}%) saturate(${cur[2].toFixed(1)}%) hue-rotate(${cur[3].toFixed(1)}deg) brightness(${cur[4].toFixed(1)}%) contrast(${cur[5].toFixed(1)}%)`;
    cssFilterCache.set(clean, res);
    return res;
  }

  function extractOptionalHex(val, fbVal) {
    if (val === "") {
      return "";
    }
    const normalized = normalizeHex(val, "");
    if (normalized) {
      return normalized;
    }
    return normalizeHex(fbVal, "");
  }

  function extractThemeColors(source, fallback) {
    const src = source && typeof source === "object" ? source : {};
    const fb = fallback && typeof fallback === "object" ? fallback : DEFAULT_SETTINGS;
    const sidebarText = normalizeHex(src.sidebarText, normalizeHex(fb.sidebarText, DEFAULT_SETTINGS.sidebarText));
    const hasValidSrcSidebarText = typeof src.sidebarText === "string" && normalizeHex(src.sidebarText, "") !== "";
    const fbIconColor = normalizeHex(fb.sidebarIconColor, sidebarText);
    return {
      bgCanvas: normalizeHex(src.bgCanvas, normalizeHex(fb.bgCanvas, DEFAULT_SETTINGS.bgCanvas)),
      bgSidebar: normalizeHex(src.bgSidebar, normalizeHex(fb.bgSidebar, DEFAULT_SETTINGS.bgSidebar)),
      bgHeader: normalizeHex(src.bgHeader, normalizeHex(fb.bgHeader, DEFAULT_SETTINGS.bgHeader)),
      bgSurface: normalizeHex(src.bgSurface, normalizeHex(fb.bgSurface, DEFAULT_SETTINGS.bgSurface)),
      bgEmailBody: normalizeHex(src.bgEmailBody, normalizeHex(fb.bgEmailBody, DEFAULT_SETTINGS.bgEmailBody)),
      bgUnread: normalizeHex(src.bgUnread, normalizeHex(fb.bgUnread, DEFAULT_SETTINGS.bgUnread)),
      bgHover: normalizeHex(src.bgHover, normalizeHex(fb.bgHover, DEFAULT_SETTINGS.bgHover)),
      textPrimary: normalizeHex(src.textPrimary, normalizeHex(fb.textPrimary, DEFAULT_SETTINGS.textPrimary)),
      textMuted: normalizeHex(src.textMuted, normalizeHex(fb.textMuted, DEFAULT_SETTINGS.textMuted)),
      sidebarText,
      sidebarIconColor: normalizeHex(src.sidebarIconColor, hasValidSrcSidebarText ? sidebarText : fbIconColor),
      accentColor: normalizeHex(src.accentColor, normalizeHex(fb.accentColor, DEFAULT_SETTINGS.accentColor)),
      lineColor: normalizeHex(src.lineColor, normalizeHex(fb.lineColor, DEFAULT_SETTINGS.lineColor)),
      headerText: extractOptionalHex(src.headerText, fb.headerText),
      bgInput: extractOptionalHex(src.bgInput, fb.bgInput),
      bgChip: extractOptionalHex(src.bgChip, fb.bgChip),
      bgSelected: extractOptionalHex(src.bgSelected, fb.bgSelected),
      bgPill: extractOptionalHex(src.bgPill, fb.bgPill),
      accentText: extractOptionalHex(src.accentText, fb.accentText)
    };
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
      const label = (rawLabel || `Custom ${clean.length + 1}`).slice(0, 32);
      clean.push({
        id: safeId,
        label,
        ...extractThemeColors(item, DEFAULT_SETTINGS)
      });
    }
    return clean;
  }

  function sanitizeSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const validModes = new Set(["theme", "invert", "native"]);
    const validLogos = new Set(HEADER_LOGOS.map((item) => item.id));
    const validUnreadTimes = new Set(UNREAD_TIME_MODES.map((item) => item.id));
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
    const colors = extractThemeColors(src, DEFAULT_SETTINGS);
    const hasLineWidth = src.lineWidth !== undefined && Number.isFinite(Number(src.lineWidth));
    const lineWidth = clamp(hasLineWidth ? Number(src.lineWidth) : DEFAULT_SETTINGS.lineWidth, 0, 4);
    const hasEmailLineWidth = src.emailLineWidth !== undefined && Number.isFinite(Number(src.emailLineWidth));
    const emailLineWidth = clamp(
      hasEmailLineWidth ? Number(src.emailLineWidth) : (hasLineWidth ? lineWidth : DEFAULT_SETTINGS.emailLineWidth),
      0,
      4
    );
    return {
      enabled: typeof src.enabled === "boolean" ? src.enabled : DEFAULT_SETTINGS.enabled,
      showHeaderButton: typeof src.showHeaderButton === "boolean" ? src.showHeaderButton : DEFAULT_SETTINGS.showHeaderButton,
      headerLogo: validLogos.has(src.headerLogo) ? src.headerLogo : DEFAULT_SETTINGS.headerLogo,
      preset: presetName,
      emailBodyMode: validModes.has(src.emailBodyMode) ? src.emailBodyMode : DEFAULT_SETTINGS.emailBodyMode,
      shadeOffset: clamp(Number.isFinite(Number(src.shadeOffset)) ? Number(src.shadeOffset) : DEFAULT_SETTINGS.shadeOffset, -25, 25),
      ...colors,
      lineOpacity: clamp(Number.isFinite(Number(src.lineOpacity)) ? Number(src.lineOpacity) : DEFAULT_SETTINGS.lineOpacity, 0, 1),
      lineWidth,
      emailLineWidth,
      cornerRadius: clamp(Number.isFinite(Number(src.cornerRadius)) ? Number(src.cornerRadius) : DEFAULT_SETTINGS.cornerRadius, 0, 24),
      emailGap: clamp(Number.isFinite(Number(src.emailGap)) ? Number(src.emailGap) : DEFAULT_SETTINGS.emailGap, 0, 18),
      rowPaddingY: clamp(Number.isFinite(Number(src.rowPaddingY)) ? Number(src.rowPaddingY) : DEFAULT_SETTINGS.rowPaddingY, 2, 18),
      fontScale: clamp(Number.isFinite(Number(src.fontScale)) ? Number(src.fontScale) : DEFAULT_SETTINGS.fontScale, 85, 125),
      sidebarFontScale: clamp(
        Number.isFinite(Number(src.sidebarFontScale)) ? Number(src.sidebarFontScale) : DEFAULT_SETTINGS.sidebarFontScale,
        85,
        150
      ),
      sidebarIconScale: clamp(
        Number.isFinite(Number(src.sidebarIconScale)) ? Number(src.sidebarIconScale) : DEFAULT_SETTINGS.sidebarIconScale,
        85,
        150
      ),
      sidebarCountScale: clamp(
        Number.isFinite(Number(src.sidebarCountScale)) ? Number(src.sidebarCountScale) : DEFAULT_SETTINGS.sidebarCountScale,
        85,
        175
      ),
      composeBtnScale: clamp(
        Number.isFinite(Number(src.composeBtnScale)) ? Number(src.composeBtnScale) : DEFAULT_SETTINGS.composeBtnScale,
        75,
        150
      ),
      unreadUseAccentColor: typeof src.unreadUseAccentColor === "boolean"
        ? src.unreadUseAccentColor
        : DEFAULT_SETTINGS.unreadUseAccentColor,
      unreadAccentColor: normalizeHex(src.unreadAccentColor, DEFAULT_SETTINGS.unreadAccentColor),
      unreadStripeWidth: clamp(
        Number.isFinite(Number(src.unreadStripeWidth)) ? Number(src.unreadStripeWidth) : DEFAULT_SETTINGS.unreadStripeWidth,
        0,
        6
      ),
      unreadDot: typeof src.unreadDot === "boolean" ? src.unreadDot : DEFAULT_SETTINGS.unreadDot,
      unreadTimeMode: validUnreadTimes.has(src.unreadTimeMode) ? src.unreadTimeMode : DEFAULT_SETTINGS.unreadTimeMode,
      unreadBorderBoost: typeof src.unreadBorderBoost === "boolean"
        ? src.unreadBorderBoost
        : DEFAULT_SETTINGS.unreadBorderBoost,
      unreadBgBoost: clamp(
        Number.isFinite(Number(src.unreadBgBoost)) ? Number(src.unreadBgBoost) : DEFAULT_SETTINGS.unreadBgBoost,
        0,
        40
      ),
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

  /**
   * Computes final CSS variable tokens from user settings, including shadeOffset and polarity.
   */
  function computeThemeTokens(settings) {
    const s = sanitizeSettings(settings);
    const canvas = shiftLightness(s.bgCanvas, s.shadeOffset);
    const sidebar = shiftLightness(s.bgSidebar, s.shadeOffset);
    const header = shiftLightness(s.bgHeader, s.shadeOffset);
    const surface = shiftLightness(s.bgSurface, s.shadeOffset);
    const emailBody = shiftLightness(s.bgEmailBody, s.shadeOffset);
    const unread = shiftLightness(s.bgUnread, s.shadeOffset);
    const hover = shiftLightness(s.bgHover, s.shadeOffset);

    const isDark = getLuminance(surface) < 0.42;
    const sidebarIsDark = getLuminance(sidebar) < 0.42;
    const headerIsDark = getLuminance(header) < 0.42;
    const ACCENT_DARK_LUM_THRESHOLD = 0.19;
    const accentIsDark = getLuminance(s.accentColor) <= ACCENT_DARK_LUM_THRESHOLD;
    const contrastInkFor = (bgHex) => (getLuminance(bgHex) > ACCENT_DARK_LUM_THRESHOLD ? "#101216" : "#ffffff");
    const headerText = s.headerText || (headerIsDark === isDark
      ? s.textPrimary
      : (headerIsDark ? "#e6e9ef" : "#1f2328"));
    const activePill = s.bgPill || (sidebarIsDark
      ? mixHex(sidebar, s.accentColor, 0.28)
      : mixHex(sidebar, s.accentColor, 0.22));
    const selectedRow = s.bgSelected || (isDark
      ? mixHex(surface, s.accentColor, 0.24)
      : mixHex(surface, s.accentColor, 0.18));
    const inputBg = s.bgInput || (isDark
      ? shiftLightness(surface, 5)
      : shiftLightness(surface, -3));
    const chipBg = s.bgChip || (isDark
      ? shiftLightness(surface, 8)
      : shiftLightness(surface, -6));
    const accentText = s.accentText || contrastInkFor(s.accentColor);

    const lineRgba = hexToRgba(s.lineColor, s.lineOpacity);
    const radius = s.cornerRadius;
    const radiusSm = Math.round(radius * 0.65);
    const radiusLg = Math.round(radius * 1.25);

    const unreadAccent = s.unreadUseAccentColor ? s.accentColor : s.unreadAccentColor;
    const unreadBg = s.unreadBgBoost > 0 ? mixHex(unread, unreadAccent, s.unreadBgBoost / 100) : unread;
    const unreadBorder = mixHex(s.lineColor, unreadAccent, 0.72);
    const unreadTimePill = isDark
      ? mixHex(unreadBg, unreadAccent, 0.28)
      : mixHex(unreadBg, unreadAccent, 0.2);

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
        "--gmc-line-color": lineRgba,
        "--gmc-line-width": `${s.lineWidth}px`,
        "--gmc-email-line-width": `${s.emailLineWidth}px`,
        "--gmc-radius": `${radius}px`,
        "--gmc-radius-sm": `${radiusSm}px`,
        "--gmc-radius-lg": `${radiusLg}px`,
        "--gmc-email-gap": `${s.emailGap}px`,
        "--gmc-row-py": `${s.rowPaddingY}px`,
        "--gmc-font-scale": `${s.fontScale}%`,
        "--gmc-sidebar-font-size": `${((14 * s.sidebarFontScale) / 100).toFixed(2)}px`,
        "--gmc-sidebar-count-size": `${((12 * s.sidebarCountScale) / 100).toFixed(2)}px`,
        "--gmc-compose-btn-scale": (s.composeBtnScale / 100).toFixed(3)
      }
    };
  }

  function addSvgNode(doc, tag, attrs) {
    const el = doc.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, String(val));
    }
    return el;
  }

  /**
   * Builds a clean 2D vector SVG icon for one of the selectable header logo styles.
   */
  function createLogoSvg(logoId, doc = globalScope.document, width = 28, height = 22) {
    if (!doc || !logoId || logoId === "default") {
      return null;
    }
    const svg = addSvgNode(doc, "svg", {
      viewBox: "0 0 36 28",
      width,
      height,
      "aria-hidden": "true",
      class: "gmc-logo-svg"
    });

    if (logoId === "folded") {
      const parts = [
        { d: "M3 7.5v14.5a2 2 0 0 0 2 2h4.5V12.2L3 7.5z", fill: "#4285f4" },
        { d: "M33 7.5v14.5a2 2 0 0 1-2 2h-4.5V12.2L33 7.5z", fill: "#34a853" },
        { d: "M9.5 12.2L18 18.6l8.5-6.4V5.2L18 11.6 9.5 5.2v7z", fill: "#ea4335" },
        { d: "M3 7.5C3 5.57 4.57 4 6.5 4h1l2 1.2v7L3 7.5z", fill: "#c5221f" },
        { d: "M33 7.5C33 5.57 31.43 4 29.5 4h-1l-2 1.2v7L33 7.5z", fill: "#fbbc04" }
      ];
      for (const part of parts) {
        svg.appendChild(addSvgNode(doc, "path", part));
      }
      return svg;
    }

    if (logoId === "wireframe") {
      svg.appendChild(
        addSvgNode(doc, "rect", {
          x: "2.5",
          y: "3.5",
          width: "31",
          height: "21",
          rx: "5.5",
          fill: "none",
          "stroke-width": "2.4",
          class: "gmc-stroke-accent"
        })
      );
      svg.appendChild(
        addSvgNode(doc, "path", {
          d: "M4 6.5L18 16.5 32 6.5",
          fill: "none",
          "stroke-width": "2.2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          class: "gmc-stroke-header-text"
        })
      );
      svg.appendChild(
        addSvgNode(doc, "circle", {
          cx: "29.5",
          cy: "7.5",
          r: "2.2",
          class: "gmc-fill-accent"
        })
      );
      return svg;
    }

    if (logoId === "plane") {
      svg.appendChild(
        addSvgNode(doc, "path", {
          d: "M3 13.5L32.5 3.5 23.5 24.5 16.5 17 3 13.5z",
          class: "gmc-fill-accent"
        })
      );
      svg.appendChild(
        addSvgNode(doc, "path", {
          d: "M32.5 3.5L14 16.4l2.5 6.8 3.2-4.6L32.5 3.5z",
          opacity: "0.88",
          class: "gmc-fill-header-text"
        })
      );
      return svg;
    }

    if (logoId === "dualtone") {
      svg.appendChild(
        addSvgNode(doc, "rect", {
          x: "2",
          y: "3",
          width: "32",
          height: "22",
          rx: "6",
          class: "gmc-fill-accent"
        })
      );
      svg.appendChild(
        addSvgNode(doc, "path", {
          d: "M5 7.5L18 16.5 31 7.5",
          fill: "none",
          "stroke-width": "2.7",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          class: "gmc-stroke-header-bg"
        })
      );
      return svg;
    }

    if (logoId === "terminal") {
      svg.appendChild(
        addSvgNode(doc, "rect", {
          x: "2",
          y: "3",
          width: "32",
          height: "22",
          rx: "4.5",
          "stroke-width": "2",
          class: "gmc-fill-accent-tint gmc-stroke-accent"
        })
      );
      svg.appendChild(
        addSvgNode(doc, "path", {
          d: "M9 19V9l9 6.5L27 9v10",
          fill: "none",
          "stroke-width": "2.4",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          class: "gmc-stroke-header-text"
        })
      );
      return svg;
    }

    return null;
  }

  globalScope.GMC = {
    STORAGE_KEY: "gmcSettings",
    HEADER_LOGOS,
    UNREAD_TIME_MODES,
    THEME_COLOR_KEYS,
    MAX_CUSTOM_THEMES,
    PRESETS,
    DEFAULT_SETTINGS,
    extractThemeColors,
    applyThemeColors,
    sanitizeSettings,
    computeThemeTokens,
    createLogoSvg,
    normalizeHex,
    computeShade,
    shiftLightness,
    getLuminance,
    hexToRgba,
    hexToCssFilter
  };
})(globalThis);
