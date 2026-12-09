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
      accentColor: "#2b7a5b",
      lineColor: "#b5c9bc",
      lineOpacity: 0.85,
      lineWidth: 1,
      shadeOffset: 0
    }
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    showHeaderButton: true,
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
    accentColor: PRESETS.charcoal.accentColor,
    lineColor: PRESETS.charcoal.lineColor,
    lineOpacity: PRESETS.charcoal.lineOpacity,
    lineWidth: PRESETS.charcoal.lineWidth,
    cornerRadius: 12,       // 0 to 24 px
    emailGap: 0,            // 0 to 18 px
    rowPaddingY: 8,         // 2 to 18 px
    fontScale: 100          // 85 to 125 %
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
    const nextL = clamp(hsl.l + offsetPct / 100, 0.01, 0.99);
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

  function sanitizeSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const validModes = new Set(["theme", "invert", "native"]);
    let presetName = DEFAULT_SETTINGS.preset;
    if (typeof src.preset === "string") {
      presetName =
        src.preset === "custom" || Object.prototype.hasOwnProperty.call(PRESETS, src.preset)
          ? src.preset
          : "custom";
    }
    return {
      enabled: typeof src.enabled === "boolean" ? src.enabled : DEFAULT_SETTINGS.enabled,
      showHeaderButton: typeof src.showHeaderButton === "boolean" ? src.showHeaderButton : DEFAULT_SETTINGS.showHeaderButton,
      preset: presetName,
      emailBodyMode: validModes.has(src.emailBodyMode) ? src.emailBodyMode : DEFAULT_SETTINGS.emailBodyMode,
      shadeOffset: clamp(Number.isFinite(Number(src.shadeOffset)) ? Number(src.shadeOffset) : DEFAULT_SETTINGS.shadeOffset, -25, 25),
      bgCanvas: normalizeHex(src.bgCanvas, DEFAULT_SETTINGS.bgCanvas),
      bgSidebar: normalizeHex(src.bgSidebar, DEFAULT_SETTINGS.bgSidebar),
      bgHeader: normalizeHex(src.bgHeader, DEFAULT_SETTINGS.bgHeader),
      bgSurface: normalizeHex(src.bgSurface, DEFAULT_SETTINGS.bgSurface),
      bgEmailBody: normalizeHex(src.bgEmailBody, DEFAULT_SETTINGS.bgEmailBody),
      bgUnread: normalizeHex(src.bgUnread, DEFAULT_SETTINGS.bgUnread),
      bgHover: normalizeHex(src.bgHover, DEFAULT_SETTINGS.bgHover),
      textPrimary: normalizeHex(src.textPrimary, DEFAULT_SETTINGS.textPrimary),
      textMuted: normalizeHex(src.textMuted, DEFAULT_SETTINGS.textMuted),
      sidebarText: normalizeHex(src.sidebarText, DEFAULT_SETTINGS.sidebarText),
      accentColor: normalizeHex(src.accentColor, DEFAULT_SETTINGS.accentColor),
      lineColor: normalizeHex(src.lineColor, DEFAULT_SETTINGS.lineColor),
      lineOpacity: clamp(Number.isFinite(Number(src.lineOpacity)) ? Number(src.lineOpacity) : DEFAULT_SETTINGS.lineOpacity, 0, 1),
      lineWidth: clamp(Number.isFinite(Number(src.lineWidth)) ? Number(src.lineWidth) : DEFAULT_SETTINGS.lineWidth, 0, 4),
      cornerRadius: clamp(Number.isFinite(Number(src.cornerRadius)) ? Number(src.cornerRadius) : DEFAULT_SETTINGS.cornerRadius, 0, 24),
      emailGap: clamp(Number.isFinite(Number(src.emailGap)) ? Number(src.emailGap) : DEFAULT_SETTINGS.emailGap, 0, 18),
      rowPaddingY: clamp(Number.isFinite(Number(src.rowPaddingY)) ? Number(src.rowPaddingY) : DEFAULT_SETTINGS.rowPaddingY, 2, 18),
      fontScale: clamp(Number.isFinite(Number(src.fontScale)) ? Number(src.fontScale) : DEFAULT_SETTINGS.fontScale, 85, 125)
    };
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
    const headerText = headerIsDark === isDark
      ? s.textPrimary
      : (headerIsDark ? "#e6e9ef" : "#1f2328");
    const headerMuted = headerIsDark === isDark
      ? s.textMuted
      : (headerIsDark ? "#9aa3b2" : "#59636e");
    const activePill = sidebarIsDark
      ? mixHex(sidebar, s.accentColor, 0.28)
      : mixHex(sidebar, s.accentColor, 0.22);
    const selectedRow = isDark
      ? mixHex(surface, s.accentColor, 0.24)
      : mixHex(surface, s.accentColor, 0.18);
    const inputBg = isDark
      ? shiftLightness(surface, 5)
      : shiftLightness(surface, -3);
    const chipBg = isDark
      ? shiftLightness(surface, 8)
      : shiftLightness(surface, -6);

    const lineRgba = hexToRgba(s.lineColor, s.lineOpacity);
    const radius = s.cornerRadius;
    const radiusSm = Math.round(radius * 0.65);
    const radiusLg = Math.round(radius * 1.25);

    return {
      isDark,
      sidebarIsDark,
      headerIsDark,
      hasEmailGap: s.emailGap > 0,
      vars: {
        "--gmc-bg-canvas": canvas,
        "--gmc-bg-sidebar": sidebar,
        "--gmc-bg-header": header,
        "--gmc-bg-surface": surface,
        "--gmc-bg-email": emailBody,
        "--gmc-bg-unread": unread,
        "--gmc-bg-hover": hover,
        "--gmc-bg-selected": selectedRow,
        "--gmc-bg-pill": activePill,
        "--gmc-bg-input": inputBg,
        "--gmc-bg-chip": chipBg,
        "--gmc-text-primary": s.textPrimary,
        "--gmc-text-muted": s.textMuted,
        "--gmc-header-text": headerText,
        "--gmc-header-muted": headerMuted,
        "--gmc-sidebar-text": s.sidebarText,
        "--gmc-accent": s.accentColor,
        "--gmc-accent-text": getLuminance(s.accentColor) > 0.45 ? "#101216" : "#ffffff",
        "--gmc-line-color": lineRgba,
        "--gmc-line-width": `${s.lineWidth}px`,
        "--gmc-radius": `${radius}px`,
        "--gmc-radius-sm": `${radiusSm}px`,
        "--gmc-radius-lg": `${radiusLg}px`,
        "--gmc-email-gap": `${s.emailGap}px`,
        "--gmc-row-py": `${s.rowPaddingY}px`,
        "--gmc-font-scale": `${s.fontScale}%`
      }
    };
  }

  globalScope.GMC = {
    STORAGE_KEY: "gmcSettings",
    PRESETS,
    DEFAULT_SETTINGS,
    sanitizeSettings,
    computeThemeTokens,
    shiftLightness,
    getLuminance,
    hexToRgba
  };
})(globalThis);
