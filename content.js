(function initGmailCustomizerContent(globalScope) {
  "use strict";

  const GMC = globalScope.GMC;
  if (!GMC) {
    return;
  }

  /* ========================================================================
     1. State, Constants & Style / Color Utilities
     ======================================================================== */

  const LOCAL_CACHE_KEY = "__gmc_cached_settings_v1";
  const GMC_SVG_NS = "http://www.w3.org/2000/svg";
  const LABEL_FILLED_PATH = "M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z";
  const SYSTEM_FOLDER_LABEL_RX = /^(?:Inbox|Starred|Snoozed|Sent|Drafts|Important|Chats|Scheduled|All Mail|Spam|Trash)\b/i;

  const HASH_TO_FOLDER_CLASS = {
    "#inbox": ".aHS-bnt",
    "#starred": ".aHS-bnw",
    "#snoozed": ".aHS-bu1",
    "#sent": ".aHS-bnu",
    "#drafts": ".aHS-bnq",
    "#imp": ".aHS-bns",
    "#chats": ".aHS-aHO",
    "#scheduled": ".aHS-nd",
    "#all": ".aHS-aHP",
    "#spam": ".aHS-bnv",
    "#trash": ".aHS-bnx"
  };

  const EXTENSION_NODE_IDS = new Set([
    "gmc-settings-modal-host",
    "gmc-custom-logo",
    "gmc-default-wordmark",
    "gmc-header-btn",
    "gmc-custom-favicon"
  ]);

  const EXTENSION_GLYPH_CLASSES = [
    "gmc-bq-glyph",
    "gmc-comp-glyph",
    "gmc-compose-glyph",
    "gmc-compose-hdr-glyph",
    "gmc-thread-glyph",
    "gmc-nav-glyph",
    "gmc-label-svg",
    "gmc-logo-svg",
    "gmc-logo-wordmark",
    "gmc-tb-glyph",
    "gmc-check-glyph",
    "gmc-imp-glyph"
  ];

  const RESET_SYNC_ATTRS = [
    "data-gmc-footer-bar-scanned",
    "data-gmc-footer-icons-scanned",
    "data-gmc-tb-synced",
    "data-gmc-check-synced",
    "data-gmc-imp-synced",
    "data-gmc-comp-synced",
    "data-gmc-compose-synced",
    "data-gmc-compose-hdr-synced",
    "data-gmc-thread-synced",
    "data-gmc-nav-synced",
    "data-gmc-sys-scan-sig"
  ];
  const RESET_SYNC_SEL = RESET_SYNC_ATTRS.map((a) => `[${a}]`).join(", ");

  const RESET_MISS_ATTRS = [
    "data-gmc-tb-miss",
    "data-gmc-check-miss",
    "data-gmc-imp-miss",
    "data-gmc-thread-miss",
    "data-gmc-compose-miss",
    "data-gmc-compose-hdr-miss",
    "data-gmc-comp-miss-count",
    "data-gmc-nav-miss",
    "data-gmc-miss-sig",
    "data-gmc-star-sig",
    "data-gmc-sprite-sig"
  ];
  const RESET_MISS_SEL = RESET_MISS_ATTRS.map((a) => `[${a}]`).join(", ");

  const TB_SPRITE_HOST_SEL = '[data-gmc-tb-icon-node="true"], [data-gmc-tb-before="true"], [data-gmc-tb-after="true"], .gmc-tb-glyph:not([data-gmc-masked="true"])';
  const THREAD_SPRITE_HOST_SEL = '[data-gmc-thread-icon="true"], [data-gmc-thread-before="true"], [data-gmc-thread-after="true"], .gmc-thread-glyph:not([data-gmc-masked="true"])';

  const POPOVER_CONTAINER_SEL = '.ZF-zT, .b2P, .Kj-JD, .J-M, [role="menu"], [data-gmc-popover="true"], .gstl_50, .gssb_c, form[role="search"]';
  const COMPANION_CONTAINER_SEL = '[role="complementary"], .bAw, .brC-aT5-aOt-Jw, .bse-bvF-I, .brC-dA-I, .aT5-aOt-I';
  const ROW_TB_CONTAINER_SEL = '.G-atb, .aeH, [gh="tm"], [gh="mtb"], .b8, .vh, .ya, .Wg, .T-I, .T-Jo, .oZ-jc, .pG, .T-KT';
  const POPOVER_ALIVE_SEL = '[data-gmc-popover="true"], .ZF-zT, .b2P, .Kj-JD, .J-M, [role="menu"], [role="dialog"], .a5q, .ita-kd-dropdown-menu';

  const ROOT_CLEAR_ATTRS = [
    "data-gmc-header-logo",
    "data-gmc-scheme",
    "data-gmc-native-icons",
    "data-gmc-sidebar-scheme",
    "data-gmc-header-scheme",
    "data-gmc-accent-scheme",
    "data-gmc-email-mode",
    "data-gmc-has-gap",
    "data-gmc-sidebar-font-scaled",
    "data-gmc-sidebar-icon-scaled",
    "data-gmc-sidebar-count-scaled",
    "data-gmc-compose-btn-scaled",
    "data-gmc-unread-stripe",
    "data-gmc-unread-dot",
    "data-gmc-unread-time",
    "data-gmc-unread-border"
  ];

  let currentSettings = GMC.sanitizeSettings(GMC.DEFAULT_SETTINGS);
  let saveTimer = null;
  let pendingSaveSettings = null;
  let localSaveEpoch = 0;
  let lastLocalSerialized = "";
  let footerSyncTimer = null;
  let appliedRootEnabled = null;
  let appliedRootLogoId = null;
  let lastFaviconSig = "";
  let lastFaviconDataUrl = "";
  let isApplyingFavicon = false;
  let faviconObserver = null;
  let faviconHeadWaitObserver = null;
  let faviconSyncTimer = null;
  let faviconBurstCount = 0;
  let faviconBurstWindowStart = 0;
  let appliedSettingsEditorSig = "";
  let spriteProbeRevision = 1;
  const appliedRootAttrs = Object.create(null);
  const appliedRootVars = Object.create(null);
  const observedNavResizeEls = typeof WeakSet === "function" ? new WeakSet() : null;
  let navResizeObserver = null;
  let navResizeRaf = null;

  function getClassStr(el) {
    if (!el) {
      return "";
    }
    if (typeof el.className === "string") {
      return el.className;
    }
    return typeof el.getAttribute === "function" ? (el.getAttribute("class") || "") : "";
  }

  function hasVisualPaint(styleObj) {
    if (!styleObj) {
      return false;
    }
    const c = styleObj.backgroundColor;
    const img = styleObj.backgroundImage;
    const hasColor = c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent";
    const hasImage = img && img !== "none";
    const borderTop = parseFloat(styleObj.borderTopWidth) > 0 && styleObj.borderTopColor !== "rgba(0, 0, 0, 0)";
    return hasColor || hasImage || borderTop;
  }

  function hasCssGraphic(styleObj, isPseudo) {
    if (!styleObj) {
      return false;
    }
    const bgImg = styleObj.backgroundImage;
    const maskImg = styleObj.maskImage || styleObj.webkitMaskImage;
    const contentUrl = isPseudo && styleObj.content && styleObj.content.includes("url(");
    return Boolean(
      (bgImg && bgImg !== "none" && !bgImg.includes("-gradient(") && !bgImg.includes("cleardot.gif")) ||
      (maskImg && maskImg !== "none" && !maskImg.includes("cleardot.gif")) ||
      contentUrl
    );
  }

  function isStyleVisible(styleObj, isPseudo = false) {
    if (!styleObj || styleObj.display === "none" || styleObj.visibility === "hidden") {
      return false;
    }
    if (isPseudo && (styleObj.content === "none" || styleObj.content === "normal")) {
      return false;
    }
    const op = parseFloat(styleObj.opacity);
    if (Number.isFinite(op) && op <= 0.05) {
      return false;
    }
    if (isPseudo && !(styleObj.content && styleObj.content.includes("url("))) {
      const zeroW = styleObj.width === "0px" && parseFloat(styleObj.paddingLeft || "0") === 0 && parseFloat(styleObj.paddingRight || "0") === 0;
      const zeroH = styleObj.height === "0px" && parseFloat(styleObj.paddingTop || "0") === 0 && parseFloat(styleObj.paddingBottom || "0") === 0;
      if (zeroW || zeroH) {
        return false;
      }
    }
    return true;
  }

  function detectSurfaceGraphicKind(styleObj) {
    if (!styleObj) {
      return null;
    }
    const bgImg = styleObj.backgroundImage;
    const hasBgGraphic = Boolean(bgImg && bgImg !== "none" && !bgImg.includes("-gradient(") && !bgImg.includes("cleardot.gif"));
    const maskImg = styleObj.maskImage || styleObj.webkitMaskImage;
    if (maskImg && maskImg !== "none" && !hasBgGraphic) {
      return "masked";
    }
    if (hasBgGraphic) {
      return "graphic";
    }
    return null;
  }

  function parseCssRgb(colorStr) {
    const s = String(colorStr || "").trim();
    const m = /^rgba?\(\s*([\d.]+)\s*(?:,\s*|\s+)([\d.]+)\s*(?:,\s*|\s+)([\d.]+)(?:\s*(?:,|\/)\s*([\d.]+%?))?\s*\)$/i.exec(s);
    if (!m) {
      return null;
    }
    const r = Number(m[1]);
    const g = Number(m[2]);
    const b = Number(m[3]);
    let a = 1;
    if (m[4] !== undefined) {
      a = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : Number(m[4]);
    }
    return { r, g, b, a, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
  }

  function cssHexToRgb(colorStr) {
    const s = String(colorStr || "").trim();
    if (/^#[0-9a-f]{6}$/i.test(s)) {
      return `rgb(${parseInt(s.slice(1, 3), 16)}, ${parseInt(s.slice(3, 5), 16)}, ${parseInt(s.slice(5, 7), 16)})`;
    }
    return s.toLowerCase();
  }

  function isReddishBadgeColor(bgStr) {
    const c = parseCssRgb(bgStr);
    return Boolean(c && c.a > 0.5 && c.r >= 150 && c.g <= 85 && c.b <= 85);
  }

  /* ========================================================================
     2. Icon Graphic Isolation & Sprite Polarity Engine
     ======================================================================== */

  function makeIconConfig(attrPrefix, glyphClass, opts) {
    const cfg = {
      sigAttr: opts.sigAttr || `${attrPrefix}-synced`,
      missAttr: opts.missAttr || `${attrPrefix}-miss`,
      maxMissCount: opts.maxMissCount || 2,
      glyphClass,
      svgAttr: `${attrPrefix}-svg`,
      beforeAttr: `${attrPrefix}-before`,
      afterAttr: `${attrPrefix}-after`,
      beforeMaskedAttr: `${attrPrefix}-before-masked`,
      afterMaskedAttr: `${attrPrefix}-after-masked`,
      iconAttr: opts.iconAttr || `${attrPrefix}-icon`,
      maskedAttr: `${attrPrefix}-masked`,
      selfGlyphAttr: `${attrPrefix}-glyph`,
      skipChildSelector: opts.skipChildSelector || "",
      preferChildSelector: opts.preferChildSelector || "",
      requireVisible: Boolean(opts.requireVisible),
      requireEmptyTextForSelf: opts.requireEmptyTextForSelf !== false
    };
    cfg._clearAttrs = [
      cfg.svgAttr,
      cfg.beforeAttr,
      cfg.afterAttr,
      cfg.beforeMaskedAttr,
      cfg.afterMaskedAttr,
      cfg.iconAttr,
      cfg.maskedAttr,
      cfg.selfGlyphAttr
    ];
    cfg._clearSel = cfg._clearAttrs.map((a) => `[${a}]`).join(", ");
    return cfg;
  }

  const COMPANION_ICON_CFG = makeIconConfig("data-gmc-companion", "gmc-comp-glyph", {
    sigAttr: "data-gmc-comp-synced",
    missAttr: "data-gmc-comp-miss-count",
    maxMissCount: 25,
    skipChildSelector: '[data-gmc-companion-app="true"], [role="tablist"]',
    requireEmptyTextForSelf: false
  });
  const COMPOSE_HDR_CFG = makeIconConfig("data-gmc-compose-hdr", "gmc-compose-hdr-glyph", {});
  const COMPOSE_ICON_CFG = makeIconConfig("data-gmc-compose", "gmc-compose-glyph", { maxMissCount: 12 });
  const THREAD_ICON_CFG = makeIconConfig("data-gmc-thread", "gmc-thread-glyph", {});
  const NAV_ICON_CFG = makeIconConfig("data-gmc-nav", "gmc-nav-glyph", {
    maxMissCount: 12,
    iconAttr: "data-gmc-nav-icon-node"
  });
  const TOOLBAR_ICON_CFG = makeIconConfig("data-gmc-tb", "gmc-tb-glyph", {
    iconAttr: "data-gmc-tb-icon-node",
    skipChildSelector: ".T-Jo, .oZ-jc",
    requireVisible: true
  });
  const CHECK_ICON_CFG = makeIconConfig("data-gmc-check", "gmc-check-glyph", {
    iconAttr: "data-gmc-check-icon-node",
    preferChildSelector: ".T-Jo-auh"
  });
  const IMP_ICON_CFG = makeIconConfig("data-gmc-imp", "gmc-imp-glyph", {
    iconAttr: "data-gmc-imp-icon-node"
  });

  function clearIsolatedGlyph(host, glyphClass) {
    const oldGlyph = host.querySelector(`:scope > .${glyphClass}`);
    if (oldGlyph) {
      oldGlyph.remove();
    }
    if (host.dataset.gmcPosForced === "1") {
      host.style.removeProperty("position");
      delete host.dataset.gmcPosForced;
    }
  }

  // Moves background/mask icon graphics into an isolated child span so CSS filters
  // never invert hover backgrounds or border fills on the host control.
  function isolateSelfGraphic(host, selfStyle, glyphClass, attrName, attrValue) {
    const glyph = document.createElement("span");
    glyph.className = glyphClass;
    glyph.setAttribute("aria-hidden", "true");
    glyph.style.boxSizing = "border-box";
    glyph.style.paddingTop = selfStyle.paddingTop;
    glyph.style.paddingRight = selfStyle.paddingRight;
    glyph.style.paddingBottom = selfStyle.paddingBottom;
    glyph.style.paddingLeft = selfStyle.paddingLeft;
    const bgImg = selfStyle.backgroundImage;
    if (bgImg && bgImg !== "none" && !bgImg.includes("-gradient(")) {
      glyph.style.backgroundImage = bgImg;
      glyph.style.backgroundPosition = selfStyle.backgroundPosition;
      glyph.style.backgroundSize = selfStyle.backgroundSize;
      glyph.style.backgroundRepeat = selfStyle.backgroundRepeat;
      glyph.style.backgroundOrigin = selfStyle.backgroundOrigin;
      glyph.style.backgroundClip = selfStyle.backgroundClip;
    } else {
      const maskImg = selfStyle.maskImage || selfStyle.webkitMaskImage;
      if (maskImg && maskImg !== "none") {
        glyph.style.maskImage = maskImg;
        glyph.style.webkitMaskImage = maskImg;
        glyph.style.maskPosition = selfStyle.maskPosition || selfStyle.webkitMaskPosition || "center";
        glyph.style.maskSize = selfStyle.maskSize || selfStyle.webkitMaskSize || "contain";
        glyph.style.maskRepeat = selfStyle.maskRepeat || selfStyle.webkitMaskRepeat || "no-repeat";
        glyph.setAttribute("data-gmc-masked", "true");
      }
    }
    if (selfStyle.position === "static") {
      host.style.position = "relative";
      host.dataset.gmcPosForced = "1";
    }
    host.appendChild(glyph);
    host.setAttribute(attrName, attrValue);
  }

  function clearButtonGraphicAttrs(btn, cfg) {
    if (!btn) {
      return;
    }
    for (const attr of cfg._clearAttrs) {
      btn.removeAttribute(attr);
    }
    for (const prev of btn.querySelectorAll(cfg._clearSel)) {
      for (const attr of cfg._clearAttrs) {
        prev.removeAttribute(attr);
      }
    }
    clearIsolatedGlyph(btn, cfg.glyphClass);
  }

  function collectPseudoGraphic(el, pseudoName, attr, maskedAttr, desired) {
    const ps = globalScope.getComputedStyle(el, pseudoName);
    if (!isStyleVisible(ps, true) || !hasCssGraphic(ps, true)) {
      return false;
    }
    if (maskedAttr && !(ps.content && ps.content.includes("url(")) && detectSurfaceGraphicKind(ps) === "masked") {
      desired.push([el, maskedAttr]);
    } else {
      desired.push([el, attr]);
    }
    return true;
  }

  function syncButtonGraphicLayer(btn, cfg, sigExtra = "") {
    if (!btn) {
      return;
    }
    const hasGlyph = btn.childElementCount > 0 && btn.querySelector(`:scope > .${cfg.glyphClass}`) !== null;
    const baseChildren = btn.childElementCount - (hasGlyph ? 1 : 0);
    const fullSig = `${getClassStr(btn)}|${baseChildren}|${sigExtra}`;
    if (btn.getAttribute(cfg.sigAttr) === fullSig) {
      return;
    }
    if (cfg.requireVisible && !isStyleVisible(globalScope.getComputedStyle(btn))) {
      return;
    }
    const prevMissCount = Number(btn.getAttribute(cfg.missAttr) || "0");
    if (prevMissCount >= cfg.maxMissCount && btn.dataset.gmcMissSig === fullSig) {
      return;
    }

    const desired = [];
    let foundGraphic = false;

    const collectSprites = (el) => {
      const hasBefore = collectPseudoGraphic(el, "::before", cfg.beforeAttr, cfg.beforeMaskedAttr, desired);
      const hasAfter = collectPseudoGraphic(el, "::after", cfg.afterAttr, cfg.afterMaskedAttr, desired);
      return hasBefore || hasAfter;
    };

    const recordCssGraphic = (el, styleObj) => {
      const kind = detectSurfaceGraphicKind(styleObj);
      if (kind === "masked") {
        desired.push([el, cfg.maskedAttr]);
        return true;
      }
      if (kind === "graphic") {
        desired.push([el, cfg.iconAttr]);
        return true;
      }
      return false;
    };

    const scanSubtree = (rootEl, includeSelfRoot) => {
      let hit = false;
      if (rootEl.localName === "svg" || rootEl.tagName === "SVG") {
        desired.push([rootEl, cfg.svgAttr]);
        hit = true;
      }
      for (const svg of rootEl.querySelectorAll("svg")) {
        if (cfg.skipChildSelector && svg.closest(cfg.skipChildSelector) && !rootEl.matches(cfg.skipChildSelector)) {
          continue;
        }
        desired.push([svg, cfg.svgAttr]);
        hit = true;
      }
      if (includeSelfRoot && collectSprites(rootEl)) {
        hit = true;
      }
      const parentWrappers = [];
      for (const child of rootEl.querySelectorAll("img, span, div, i")) {
        if (child.classList.contains(cfg.glyphClass)) {
          continue;
        }
        if (cfg.skipChildSelector && child.closest(cfg.skipChildSelector) && !rootEl.matches(cfg.skipChildSelector)) {
          continue;
        }
        const hasPseudo = collectSprites(child);
        if (hasPseudo) {
          hit = true;
        }
        if (hasPseudo || child.querySelector("svg")) {
          continue;
        }
        if (child.tagName !== "IMG") {
          if ((child.textContent || "").trim() !== "") {
            continue;
          }
          if (child.children.length > 0) {
            parentWrappers.push(child);
            continue;
          }
        }
        const childStyle = globalScope.getComputedStyle(child);
        if (!isStyleVisible(childStyle)) {
          continue;
        }
        if (recordCssGraphic(child, childStyle)) {
          hit = true;
        } else if (child.tagName === "IMG" && !(child.getAttribute("src") || "").includes("cleardot.gif")) {
          desired.push([child, cfg.iconAttr]);
          hit = true;
        }
      }
      if (!hit && parentWrappers.length > 0) {
        for (let i = parentWrappers.length - 1; i >= 0; i -= 1) {
          const wrap = parentWrappers[i];
          const wrapStyle = globalScope.getComputedStyle(wrap);
          if (isStyleVisible(wrapStyle) && recordCssGraphic(wrap, wrapStyle)) {
            hit = true;
            break;
          }
        }
      }
      return hit;
    };

    if (cfg.preferChildSelector) {
      for (const pref of btn.querySelectorAll(cfg.preferChildSelector)) {
        if (scanSubtree(pref, true)) {
          foundGraphic = true;
        } else {
          const prefStyle = globalScope.getComputedStyle(pref);
          if (isStyleVisible(prefStyle) && recordCssGraphic(pref, prefStyle)) {
            foundGraphic = true;
          }
        }
      }
    }

    if (!foundGraphic && scanSubtree(btn, true)) {
      foundGraphic = true;
    }

    let keepSelfGlyph = false;
    if (!foundGraphic) {
      if (btn.tagName === "IMG") {
        const selfStyle = globalScope.getComputedStyle(btn);
        if (hasCssGraphic(selfStyle) || (btn.getAttribute("src") && !btn.getAttribute("src").includes("cleardot.gif"))) {
          desired.push([btn, cfg.iconAttr]);
          foundGraphic = true;
        }
      } else if (!cfg.requireEmptyTextForSelf || (btn.textContent || "").trim() === "") {
        if (btn.hasAttribute(cfg.selfGlyphAttr)) {
          btn.removeAttribute(cfg.selfGlyphAttr);
        }
        const selfStyle = globalScope.getComputedStyle(btn);
        if (hasCssGraphic(selfStyle) && isStyleVisible(selfStyle)) {
          clearIsolatedGlyph(btn, cfg.glyphClass);
          isolateSelfGraphic(btn, selfStyle, cfg.glyphClass, cfg.selfGlyphAttr, "true");
          desired.push([btn, cfg.selfGlyphAttr]);
          keepSelfGlyph = true;
          foundGraphic = true;
        }
      }
    }

    if (!keepSelfGlyph && hasGlyph) {
      clearIsolatedGlyph(btn, cfg.glyphClass);
    }

    const desiredMap = new Map();
    for (const [el, attr] of desired) {
      let set = desiredMap.get(el);
      if (!set) {
        set = new Set();
        desiredMap.set(el, set);
      }
      set.add(attr);
    }

    const btnDesired = desiredMap.get(btn);
    for (const attr of cfg._clearAttrs) {
      if (!btnDesired || !btnDesired.has(attr)) {
        btn.removeAttribute(attr);
      }
    }
    for (const prev of btn.querySelectorAll(cfg._clearSel)) {
      const prevDesired = desiredMap.get(prev);
      for (const attr of cfg._clearAttrs) {
        if ((!prevDesired || !prevDesired.has(attr)) && prev.hasAttribute(attr)) {
          prev.removeAttribute(attr);
        }
      }
    }
    for (const [el, attrSet] of desiredMap.entries()) {
      for (const attr of attrSet) {
        if (el.getAttribute(attr) !== "true") {
          el.setAttribute(attr, "true");
        }
      }
    }

    if (foundGraphic) {
      btn.setAttribute(cfg.sigAttr, fullSig);
      btn.removeAttribute(cfg.missAttr);
      btn.removeAttribute("data-gmc-miss-sig");
    } else {
      btn.removeAttribute(cfg.sigAttr);
      const nextMiss = btn.dataset.gmcMissSig === fullSig ? prevMissCount + 1 : 1;
      btn.setAttribute(cfg.missAttr, String(Math.min(nextMiss, cfg.maxMissCount)));
      btn.dataset.gmcMissSig = fullSig;
    }
  }

  function tagGraphicLayer(el, attrName) {
    if (!el) {
      return false;
    }
    const psBefore = globalScope.getComputedStyle(el, "::before");
    if (isStyleVisible(psBefore, true) && hasCssGraphic(psBefore, true)) {
      el.setAttribute(attrName, "before");
      return true;
    }
    const psAfter = globalScope.getComputedStyle(el, "::after");
    if (isStyleVisible(psAfter, true) && hasCssGraphic(psAfter, true)) {
      el.setAttribute(attrName, "after");
      return true;
    }
    const selfStyle = globalScope.getComputedStyle(el);
    if (isStyleVisible(selfStyle) && hasCssGraphic(selfStyle)) {
      el.setAttribute(attrName, "self");
      return true;
    }
    if (el.localName === "svg" || el.tagName === "SVG" || el.querySelector(":scope > svg")) {
      el.setAttribute(attrName, "svg");
      return true;
    }
    if (el.tagName === "IMG" || el.querySelector(":scope > img")) {
      el.setAttribute(attrName, "img");
      return true;
    }
    return false;
  }

  function syncOutermostBarIcons(bars, selector, cfg, skipFn) {
    const seen = new Set();
    for (const bar of bars) {
      for (const ctrl of bar.querySelectorAll(selector)) {
        if (seen.has(ctrl) || (skipFn && skipFn(ctrl, bar))) {
          continue;
        }
        const parentCtrl = ctrl.parentElement && ctrl.parentElement.closest(selector);
        if (parentCtrl && bar.contains(parentCtrl)) {
          continue;
        }
        seen.add(ctrl);
        const iconChild = ctrl.querySelector(".T-I-J3, .asa");
        const label = `${ctrl.getAttribute("aria-label") || ""}|${ctrl.getAttribute("data-tooltip") || ""}|${ctrl.getAttribute("aria-pressed") || ""}|${ctrl.getAttribute("aria-expanded") || ""}|${iconChild ? iconChild.className : ""}`;
        syncButtonGraphicLayer(ctrl, cfg, label);
      }
    }
  }

  function resetIconMissTracking(scopeEl = document) {
    if (!scopeEl || typeof scopeEl.querySelectorAll !== "function") {
      return;
    }
    const targets = scopeEl.matches && scopeEl.matches(RESET_MISS_SEL)
      ? [scopeEl, ...scopeEl.querySelectorAll(RESET_MISS_SEL)]
      : scopeEl.querySelectorAll(RESET_MISS_SEL);
    for (const el of targets) {
      for (const attr of RESET_MISS_ATTRS) {
        el.removeAttribute(attr);
      }
    }
  }

  // Sprite / Icon URL Polarity Probing
  const spritePolarityCache = new Map();
  const MAX_SPRITE_CACHE_SIZE = 128;

  function spriteCacheKey(url) {
    if (url.length <= 160 || !url.startsWith("data:")) {
      return url;
    }
    let h = 2166136261;
    for (let i = 0; i < url.length; i += 1) {
      h ^= url.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `data:${url.length}:${(h >>> 0).toString(36)}:${url.slice(0, 32)}`;
  }

  function getCachedSpritePolarity(url) {
    const key = spriteCacheKey(url);
    if (!spritePolarityCache.has(key)) {
      return undefined;
    }
    const val = spritePolarityCache.get(key);
    spritePolarityCache.delete(key);
    spritePolarityCache.set(key, val);
    return val;
  }

  function setCachedSpritePolarity(url, val) {
    const key = spriteCacheKey(url);
    if (spritePolarityCache.has(key)) {
      spritePolarityCache.delete(key);
    } else if (spritePolarityCache.size >= MAX_SPRITE_CACHE_SIZE) {
      const oldestKey = spritePolarityCache.keys().next().value;
      if (oldestKey !== undefined) {
        spritePolarityCache.delete(oldestKey);
      }
    }
    spritePolarityCache.set(key, val);
  }

  function hasCachedSpritePolarity(url) {
    return spritePolarityCache.has(spriteCacheKey(url));
  }

  function classifyIconUrlString(url) {
    if (!url || typeof url !== "string" || url.includes("cleardot.gif")) {
      return null;
    }
    if (/(?:_|\/|-)(?:white|nv200|nv100|p100)(?:_|_?\d*dp|1x|2x|\.|x|-)/i.test(url)) {
      return "light";
    }
    if (/data:image\/svg\+xml/i.test(url)) {
      if (/(?:%23|#)(?:fff|ffffff|e8eaed|f1f3f4|e3e3e3)\b|(?:fill|stroke)=['"]?(?:white|#fff)/i.test(url)) {
        return "light";
      }
      if (/(?:%23|#)(?:000|000000|202124|1f1f1f|5f6368|444|444746)\b|(?:fill|stroke)=['"]?(?:black|#000)/i.test(url)) {
        return "dark";
      }
    }
    if (/(?:_|\/|-)(?:black|nv700|nv600|nv500|p500|gm_grey\d*|grey\d*)(?:_|_?\d*dp|1x|2x|\.|x|-)|googlegrey|grey600|gm_grey|nv700|nv600|p500/i.test(url)) {
      return "dark";
    }
    return null;
  }

  function extractUrlStrings(cssVal) {
    if (!cssVal || cssVal === "none") {
      return [];
    }
    const urls = [];
    const re = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/g;
    let m;
    while ((m = re.exec(cssVal)) !== null) {
      const candidate = m[1] || m[2] || m[3] || "";
      if (candidate && !candidate.includes("cleardot.gif")) {
        urls.push(candidate);
      }
    }
    return urls;
  }

  function collectElementSpriteUrls(el, includeAfter) {
    const hostCs = globalScope.getComputedStyle(el);
    const bfCs = globalScope.getComputedStyle(el, "::before");
    const afCs = includeAfter ? globalScope.getComputedStyle(el, "::after") : null;
    const imgSrc = el.tagName === "IMG" ? (el.getAttribute("src") || el.src || "") : "";
    return [
      ...extractUrlStrings(hostCs.backgroundImage),
      ...(bfCs ? [...extractUrlStrings(bfCs.content), ...extractUrlStrings(bfCs.backgroundImage)] : []),
      ...(afCs ? [...extractUrlStrings(afCs.content), ...extractUrlStrings(afCs.backgroundImage)] : []),
      ...(imgSrc && !imgSrc.includes("cleardot.gif") ? [imgSrc] : [])
    ];
  }

  function probeSpriteUrlPolarity(url) {
    if (!url || hasCachedSpritePolarity(url)) {
      return;
    }
    setCachedSpritePolarity(url, "pending");
    try {
      const img = new globalScope.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const w = Math.min(img.naturalWidth || img.width || 0, 48);
          const h = Math.min(img.naturalHeight || img.height || 0, 48);
          if (w <= 0 || h <= 0) {
            setCachedSpritePolarity(url, null);
            return;
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) {
            setCachedSpritePolarity(url, null);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let lumSum = 0;
          let count = 0;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 24) {
              lumSum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
              count += 1;
            }
          }
          if (count === 0) {
            setCachedSpritePolarity(url, null);
            return;
          }
          const avgLum = lumSum / count;
          const polarity = avgLum >= 0.58 ? "light" : avgLum <= 0.45 ? "dark" : null;
          setCachedSpritePolarity(url, polarity);
          if (polarity === "dark" || polarity === "light") {
            spriteProbeRevision += 1;
            detectNativeIconPolarity();
            syncToolbarIcons();
            syncStarControls();
            syncSearchAutocompleteIcons();
            syncThreadActionIcons();
            syncDynamicPopovers();
          }
        } catch (_err) {
          setCachedSpritePolarity(url, null);
        }
      };
      img.onerror = () => {
        setCachedSpritePolarity(url, null);
      };
      img.src = url;
    } catch (_err) {
      setCachedSpritePolarity(url, null);
    }
  }

  function syncElementSpritePolarity(iconHost, ctxSig = "") {
    if (!iconHost) {
      return;
    }
    const spriteSig = `${spriteProbeRevision}|${ctxSig}|${getClassStr(iconHost)}|${iconHost.getAttribute("src") || ""}|${iconHost.getAttribute("style") || ""}`;
    if (iconHost.dataset.gmcSpriteSig === spriteSig) {
      return;
    }
    const urls = collectElementSpriteUrls(iconHost, true);
    if (urls.some((u) => classifyIconUrlString(u) === "light" || getCachedSpritePolarity(u) === "light")) {
      iconHost.setAttribute("data-gmc-light-sprite", "true");
      iconHost.removeAttribute("data-gmc-dark-sprite");
      iconHost.dataset.gmcSpriteSig = spriteSig;
      return;
    }
    if (urls.some((u) => classifyIconUrlString(u) === "dark" || getCachedSpritePolarity(u) === "dark")) {
      iconHost.setAttribute("data-gmc-dark-sprite", "true");
      iconHost.removeAttribute("data-gmc-light-sprite");
      iconHost.dataset.gmcSpriteSig = spriteSig;
      return;
    }
    iconHost.removeAttribute("data-gmc-light-sprite");
    iconHost.removeAttribute("data-gmc-dark-sprite");
    iconHost.dataset.gmcSpriteSig = spriteSig;
    for (const u of urls) {
      probeSpriteUrlPolarity(u);
    }
  }

  function syncSpriteHosts(container, selector, ctxSig) {
    for (const iconHost of container.querySelectorAll(selector)) {
      syncElementSpritePolarity(iconHost, ctxSig);
    }
  }

  function detectNativeIconPolarity() {
    const root = document.documentElement;
    if (!root || !currentSettings.enabled) {
      return;
    }
    const probes = document.querySelectorAll(
      '.T-KT:not(.T-KT-Jp), .T-Jo-auh, .G-atb .T-I-J3, .aeH .T-I-J3, .G-atb .asf, .G-atb .amI, [data-gmc-tb-icon-node="true"], [data-gmc-tb-before="true"], [data-gmc-check-icon-node="true"], [data-gmc-check-before="true"]'
    );
    let lightHits = 0;
    let darkHits = 0;
    let inspectedCount = 0;
    for (const el of probes) {
      if (inspectedCount >= 20) {
        break;
      }
      if (
        el.hasAttribute("data-gmc-tb-masked") ||
        el.hasAttribute("data-gmc-check-masked") ||
        el.closest('form[role="search"], .gstl_50, .gssb_c, .ZF-zT, .b2P, .Kj-JD, .J-M, [role="menu"]')
      ) {
        continue;
      }
      inspectedCount += 1;
      for (const url of collectElementSpriteUrls(el, false)) {
        let pol = classifyIconUrlString(url);
        if (!pol && hasCachedSpritePolarity(url)) {
          const cachedPol = getCachedSpritePolarity(url);
          if (cachedPol === "light" || cachedPol === "dark") {
            pol = cachedPol;
          }
        } else if (!pol) {
          probeSpriteUrlPolarity(url);
        }
        if (pol === "light") {
          lightHits += 1;
        } else if (pol === "dark") {
          darkHits += 1;
        }
      }
      if (lightHits + darkHits >= 4) {
        break;
      }
    }
    setRootAttr(root, "data-gmc-native-icons", lightHits > 0 && lightHits >= darkHits ? "light" : "dark");
  }

  /* ========================================================================
     3. Header Button & Logo Lockup
     ======================================================================== */

  function createHeaderButton() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "gmc-header-btn";
    btn.setAttribute("aria-label", "Gmail UI Customizer");
    btn.title = "Gmail UI Customizer";

    const svg = document.createElementNS(GMC_SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(GMC_SVG_NS, "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute(
      "d",
      "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"
    );
    svg.appendChild(path);
    btn.appendChild(svg);

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (GMC.modal) {
        GMC.modal.toggle(currentSettings, (nextSettings, immediate) => {
          persistSettings(nextSettings, immediate);
        });
      }
    });

    return btn;
  }

  function syncHeaderButton() {
    const banner = document.querySelector('header[role="banner"]');
    if (!banner) {
      return;
    }
    const existing = document.getElementById("gmc-header-btn");
    if (existing && banner.contains(existing)) {
      return;
    }
    if (existing) {
      existing.remove();
    }

    const settingsEl =
      banner.querySelector(
        '[aria-label="Settings"], [data-tooltip="Settings"], [aria-label*="Settings" i][role="button"], button[aria-label*="Settings" i], a[aria-label*="Settings" i], .FI'
      ) ||
      banner.querySelector('[aria-label*="Support" i], [data-tooltip*="Support" i]');

    if (!settingsEl || !settingsEl.parentElement || settingsEl.closest('form[role="search"]')) {
      return;
    }

    let anchor = settingsEl;
    while (anchor.parentElement && anchor.parentElement !== banner && anchor.parentElement.children.length === 1) {
      anchor = anchor.parentElement;
    }

    anchor.parentElement.insertBefore(createHeaderButton(), anchor);
  }

  function syncHeaderLogo() {
    const banner = document.querySelector('header[role="banner"]');
    if (!banner) {
      return;
    }

    const nativeImg =
      banner.querySelector('img[data-gmc-native-logo="true"]') ||
      banner.querySelector('img[src*="logo_gmail"], a[aria-label="Gmail" i] img, a[title="Gmail" i] img');
    if (!nativeImg || !nativeImg.parentElement) {
      return;
    }

    nativeImg.setAttribute("data-gmc-native-logo", "true");
    const hostParent = nativeImg.parentElement;
    hostParent.setAttribute("data-gmc-logo-host", "true");

    const logoId = currentSettings.enabled ? currentSettings.headerLogo || "default" : "default";
    let customEl = document.getElementById("gmc-custom-logo");
    let defaultWordmark = document.getElementById("gmc-default-wordmark");

    if (logoId === "default") {
      if (customEl) {
        customEl.removeAttribute("data-gmc-logo-id");
      }
      if (currentSettings.enabled && (!defaultWordmark || !hostParent.contains(defaultWordmark))) {
        if (defaultWordmark) {
          defaultWordmark.remove();
        }
        defaultWordmark = document.createElement("span");
        defaultWordmark.id = "gmc-default-wordmark";
        defaultWordmark.className = "gmc-logo-wordmark";
        defaultWordmark.textContent = "Gmail";
        hostParent.insertBefore(defaultWordmark, nativeImg.nextSibling);
      }
      return;
    }

    if (customEl && banner.contains(customEl) && customEl.dataset.gmcLogoId === logoId) {
      return;
    }

    if (!customEl || !banner.contains(customEl)) {
      if (customEl) {
        customEl.remove();
      }
      customEl = document.createElement("span");
      customEl.id = "gmc-custom-logo";
      hostParent.insertBefore(customEl, nativeImg.nextSibling);
    }

    customEl.dataset.gmcLogoId = logoId;
    customEl.textContent = "";

    if (typeof GMC.createLogoSvg === "function") {
      const svg = GMC.createLogoSvg(logoId, document, 28, 22);
      if (svg) {
        customEl.appendChild(svg);
      }
    }
    const wordmark = document.createElement("span");
    wordmark.className = "gmc-logo-wordmark";
    wordmark.textContent = "Gmail";
    customEl.appendChild(wordmark);
  }

  /* ========================================================================
     4. Sidebar Navigation, Labels & Collapsed Badges
     ======================================================================== */

  function markSystemNavRows(nav) {
    const systemRows = new Set();
    const markRow = (el) => {
      if (!el || el.closest(".aHS-bnr, .ajl") || el.matches(".aHS-bnr")) {
        return;
      }
      const row = el.closest(".TO") || el.closest(".TN") || el.closest(".aim") || el;
      if (!row || row.matches(".aHS-bnr") || row.querySelector('.aHS-bnr, a[href*="#label/"]')) {
        return;
      }
      systemRows.add(row);
      if (row.getAttribute("data-gmc-system-nav") !== "true") {
        row.setAttribute("data-gmc-system-nav", "true");
      }
    };

    for (const el of nav.querySelectorAll('[class*="aHS-"]:not(.aHS-bnr)')) {
      markRow(el);
    }
    for (const anchor of nav.querySelectorAll("a[href]")) {
      const rawHref = anchor.getAttribute("href") || "";
      const hashIdx = rawHref.indexOf("#");
      if (hashIdx === -1) {
        continue;
      }
      const hashPrefix = rawHref.slice(hashIdx).split("?")[0].split("/")[0];
      if (HASH_TO_FOLDER_CLASS[hashPrefix] || hashPrefix === "#category") {
        markRow(anchor);
      }
    }
    for (const el of nav.querySelectorAll('a, [role="link"], [role="treeitem"], [role="button"]')) {
      const label = (el.getAttribute("aria-label") || el.getAttribute("data-tooltip") || "").trim();
      if (SYSTEM_FOLDER_LABEL_RX.test(label)) {
        markRow(el);
      }
    }
    for (const prev of nav.querySelectorAll('[data-gmc-system-nav="true"]')) {
      if (!systemRows.has(prev)) {
        prev.removeAttribute("data-gmc-system-nav");
        delete prev.dataset.gmcSysScanSig;
      }
    }
  }

  function clearUserLabelIcon(el) {
    if (!el) {
      return;
    }
    el.removeAttribute("data-gmc-label-icon");
    el.removeAttribute("data-gmc-label-tint");
    el.style.removeProperty("--gmc-label-color");
    delete el.dataset.gmcLabelSig;
    delete el.dataset.gmcLabelTintSig;
    const svg = el.querySelector(":scope > .gmc-label-svg");
    if (svg) {
      svg.remove();
    }
  }

  function resetUserLabelIcons() {
    for (const el of document.querySelectorAll("[data-gmc-label-icon], [data-gmc-label-tint]")) {
      clearUserLabelIcon(el);
    }
  }

  function hasAnyGraphicSurface(el) {
    if (!el) {
      return false;
    }
    if (el.querySelector("svg:not(.gmc-label-svg), img")) {
      return true;
    }
    const selfCs = globalScope.getComputedStyle(el);
    const bfCs = globalScope.getComputedStyle(el, "::before");
    const afCs = globalScope.getComputedStyle(el, "::after");
    if (
      hasCssGraphic(selfCs, false) ||
      (isStyleVisible(bfCs, true) && hasCssGraphic(bfCs, true)) ||
      (isStyleVisible(afCs, true) && hasCssGraphic(afCs, true))
    ) {
      return true;
    }
    const selfBg = parseCssRgb(selfCs && selfCs.backgroundColor);
    const selfIsSolidBox = (selfBg && selfBg.a > 0.35) || (selfCs && parseFloat(selfCs.borderTopWidth || "0") >= 4);
    const qr = !selfIsSolidBox && el.querySelector(".qr");
    if (qr) {
      const qrCs = globalScope.getComputedStyle(qr);
      const qrBf = globalScope.getComputedStyle(qr, "::before");
      if (hasCssGraphic(qrCs, false) || (isStyleVisible(qrBf, true) && hasCssGraphic(qrBf, true))) {
        return true;
      }
    }
    return false;
  }

  function detectSquareLabelColor(iconEl) {
    for (const node of [iconEl, ...iconEl.querySelectorAll("div, span")]) {
      if (node.classList && node.classList.contains("gmc-label-svg")) {
        continue;
      }
      const cs = globalScope.getComputedStyle(node);
      const bg = parseCssRgb(cs && cs.backgroundColor);
      if (bg && bg.a > 0.35) {
        return bg;
      }
      if (cs && parseFloat(cs.borderTopWidth || "0") >= 4) {
        const bd = parseCssRgb(cs.borderTopColor);
        if (bd && bd.a > 0.35) {
          return bd;
        }
      }
    }
    return null;
  }

  function findRowLabelIconCandidate(tnRow) {
    if (!tnRow) {
      return null;
    }
    const aio = tnRow.querySelector(".aio");
    const known = tnRow.querySelector(".qj:not(.TH):not(.aJ6), .qr, .aEe, .p6, .pM");
    if (known && !known.closest(".aio")) {
      const hasSiblingAfter = known.classList.contains("p9") && tnRow.querySelector(".qj:not(.p9), .qr, .aEe");
      if (!hasSiblingAfter) {
        return known;
      }
    }
    const nodes = tnRow.querySelectorAll("div, span");
    for (let i = nodes.length - 1; i >= 0; i -= 1) {
      const el = nodes[i];
      if (
        el.classList.contains("gmc-label-svg") ||
        el.classList.contains("TH") ||
        el.classList.contains("aJ6") ||
        el.classList.contains("aio") ||
        el.closest(".aio") ||
        (el.textContent || "").trim() !== ""
      ) {
        continue;
      }
      if (aio && (aio.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING) === 0) {
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.width > 26 || r.height < 6 || r.height > 26) {
        continue;
      }
      const cs = globalScope.getComputedStyle(el);
      if (!el.matches(".qj, .qr, .aEe, .p6, .pM") && cs.borderTopLeftRadius !== "0px") {
        continue;
      }
      return el;
    }
    return null;
  }

  // Replaces Gmail's solid-square user label placeholders with crisp Material label SVGs.
  function syncUserLabelIcons(scopeRoot) {
    if (!scopeRoot || !currentSettings.enabled) {
      return;
    }
    const seenRows = new Set();
    for (const trigger of scopeRoot.querySelectorAll('a[href*="#label/"], .byl .TN, .aHS-bnr, .ajl .TN')) {
      const tnRow = trigger.matches(".TN")
        ? trigger
        : trigger.closest(".TN") || trigger.closest(".TO") || trigger.closest(".aim");
      if (!tnRow || seenRows.has(tnRow)) {
        continue;
      }
      seenRows.add(tnRow);
      if (
        tnRow.matches('[class*="aHS-"]:not(.aHS-bnr), [data-gmc-system-nav="true"], .CL') ||
        tnRow.closest('[class*="aHS-"]:not(.aHS-bnr), .CL')
      ) {
        continue;
      }
      const isLabelRow = Boolean(tnRow.querySelector('a[href*="#label/"]') || tnRow.matches(".aHS-bnr") || tnRow.closest(".ajl, .byl"));
      if (!isLabelRow && tnRow.closest('[data-gmc-system-nav="true"], .n6, .H2, .aAv')) {
        continue;
      }
      const iconEl = findRowLabelIconCandidate(tnRow);
      if (!iconEl) {
        continue;
      }
      if (iconEl.hasAttribute("data-gmc-nav-glyph") || iconEl.hasAttribute("data-gmc-nav-synced")) {
        clearButtonGraphicAttrs(iconEl, NAV_ICON_CFG);
        iconEl.removeAttribute(NAV_ICON_CFG.sigAttr);
        iconEl.removeAttribute(NAV_ICON_CFG.missAttr);
      }
      const styleSig = `${iconEl.getAttribute("style") || ""}|${iconEl.className}`;
      if (iconEl.hasAttribute("data-gmc-label-icon")) {
        if (iconEl.dataset.gmcLabelSig === styleSig) {
          continue;
        }
        clearUserLabelIcon(iconEl);
      }
      if (hasAnyGraphicSurface(iconEl)) {
        if (iconEl.dataset.gmcLabelTintSig === styleSig) {
          continue;
        }
        iconEl.removeAttribute("data-gmc-label-tint");
        const selfCs = globalScope.getComputedStyle(iconEl);
        const selfMask = selfCs && (selfCs.maskImage || selfCs.webkitMaskImage);
        const maskColor = selfMask && selfMask !== "none" ? detectSquareLabelColor(iconEl) : null;
        if (maskColor) {
          const sat = Math.max(maskColor.r, maskColor.g, maskColor.b) - Math.min(maskColor.r, maskColor.g, maskColor.b);
          if (sat < 24) {
            iconEl.setAttribute("data-gmc-label-tint", "default");
          }
        }
        iconEl.dataset.gmcLabelTintSig = styleSig;
        continue;
      }
      const rect = iconEl.getBoundingClientRect();
      if (rect.width < 6 || rect.width > 26 || rect.height < 6 || rect.height > 26) {
        continue;
      }
      const colorInfo = detectSquareLabelColor(iconEl);
      if (!colorInfo) {
        continue;
      }
      const saturation = Math.max(colorInfo.r, colorInfo.g, colorInfo.b) - Math.min(colorInfo.r, colorInfo.g, colorInfo.b);
      const isColored = saturation >= 24;
      const svg = document.createElementNS(GMC_SVG_NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("class", "gmc-label-svg");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(GMC_SVG_NS, "path");
      path.setAttribute("d", LABEL_FILLED_PATH);
      svg.appendChild(path);

      // Keep --gmc-label-color on the child SVG rather than iconEl so styleSig stays invariant.
      if (isColored) {
        svg.style.setProperty("--gmc-label-color", `rgb(${colorInfo.r}, ${colorInfo.g}, ${colorInfo.b})`);
        iconEl.setAttribute("data-gmc-label-icon", "colored");
      } else {
        iconEl.setAttribute("data-gmc-label-icon", "default");
      }
      iconEl.appendChild(svg);
      iconEl.dataset.gmcLabelSig = `${iconEl.getAttribute("style") || ""}|${iconEl.className}`;
    }
  }

  function syncNavFolderIcons(rootNav) {
    const navs = rootNav ? [rootNav] : Array.from(document.querySelectorAll('div[role="navigation"]'));
    for (const nav of navs) {
      markSystemNavRows(nav);

      const candidates = new Set(
        nav.querySelectorAll(
          '[class*="aHS-"]:not(.aHS-bnr) .qj, .qj[class*="aHS-"]:not(.aHS-bnr), [data-gmc-system-nav="true"] .qj, [data-gmc-system-nav="true"] .qr, [data-gmc-system-nav="true"] [data-gmc-nav-synced], .n6 .qj:not([style]), .CL, .H2 [role="button"], .aAv [role="button"]'
        )
      );

      const scannedFallbackRows = new Set();
      for (const row of nav.querySelectorAll('[data-gmc-system-nav="true"]')) {
        const rowStructSig = `${row.childElementCount}:${row.getElementsByTagName("*").length}`;
        const hasKnownIcon = Boolean(
          row.querySelector(
            ".qj, .qr, [data-gmc-nav-synced], [data-gmc-nav-before], [data-gmc-nav-after], [data-gmc-nav-before-masked], [data-gmc-nav-after-masked]"
          )
        );
        if (row.dataset.gmcSysScanSig === rowStructSig && hasKnownIcon) {
          continue;
        }
        row.dataset.gmcSysScanSig = rowStructSig;
        scannedFallbackRows.add(row);
        for (const el of row.querySelectorAll("div, span, img, svg, i, a")) {
          if (
            el.matches('.bsU, .n0, .nU, .aio, .gmc-nav-glyph, [data-gmc-badge-pill="true"], [data-gmc-badge-pill="true"] *') ||
            el.closest('.bsU, .gmc-nav-glyph, [data-gmc-badge-pill="true"]') ||
            el.querySelector(".qj, .qr, a[href], .bsU, .aio")
          ) {
            continue;
          }
          if (el.tagName === "IMG" || el.localName === "svg" || el.tagName === "SVG") {
            if (!(el.parentElement && el.parentElement.matches(".qj, .qr"))) {
              candidates.add(el);
            }
            continue;
          }
          if ((el.textContent || "").trim() === "") {
            const cs = globalScope.getComputedStyle(el);
            const psBefore = globalScope.getComputedStyle(el, "::before");
            const psAfter = globalScope.getComputedStyle(el, "::after");
            if (
              hasCssGraphic(cs, false) ||
              (isStyleVisible(psBefore, true) && hasCssGraphic(psBefore, true)) ||
              (isStyleVisible(psAfter, true) && hasCssGraphic(psAfter, true))
            ) {
              candidates.add(el);
            }
          }
        }
      }

      for (const iconEl of candidates) {
        if (iconEl.classList.contains("p9") || iconEl.closest(".gmc-nav-glyph")) {
          continue;
        }
        if (iconEl.matches(".aHS-bnr, .aHS-bnr *, .aEe") || iconEl.closest(".aHS-bnr")) {
          clearButtonGraphicAttrs(iconEl, NAV_ICON_CFG);
          iconEl.removeAttribute(NAV_ICON_CFG.sigAttr);
          iconEl.removeAttribute(NAV_ICON_CFG.missAttr);
          continue;
        }
        const isSystemRow = Boolean(
          iconEl.closest('[class*="aHS-"]:not(.aHS-bnr), [data-gmc-system-nav="true"]') ||
          iconEl.matches('[class*="aHS-"]:not(.aHS-bnr), [data-gmc-system-nav="true"]')
        );
        const inlineStyle = iconEl.getAttribute("style") || "";
        if (
          !isSystemRow &&
          inlineStyle &&
          /(?:color|background|fill)\s*:/i.test(inlineStyle) &&
          !/(?:background-image|mask-image|-webkit-mask-image)\s*:/i.test(inlineStyle)
        ) {
          continue;
        }
        const aimEl = iconEl.closest(".aim");
        const toEl = iconEl.closest(".TO");
        const tnEl = iconEl.closest(".TN");
        const inlineGraphicSig = iconEl.style
          ? `${iconEl.style.backgroundImage || ""}|${iconEl.style.maskImage || iconEl.style.webkitMaskImage || ""}`
          : "";
        const rowSig = [
          aimEl ? aimEl.className : "",
          toEl ? `${toEl.className}:${toEl.getAttribute("data-gmc-active-nav") || ""}` : "",
          tnEl ? tnEl.className : "",
          inlineGraphicSig
        ].join("|");
        syncButtonGraphicLayer(iconEl, NAV_ICON_CFG, rowSig);
      }

      const taggedIconSel = "[data-gmc-nav-before], [data-gmc-nav-after], [data-gmc-nav-before-masked], [data-gmc-nav-after-masked], [data-gmc-nav-icon-node], [data-gmc-nav-svg], [data-gmc-nav-glyph]";
      for (const row of scannedFallbackRows) {
        const hosts = [row, ...row.querySelectorAll(".TN, .TO, a")];
        const hasChildTagged = Array.from(row.querySelectorAll(taggedIconSel)).some((node) => !hosts.includes(node));
        for (const host of hosts) {
          if (candidates.has(host)) {
            continue;
          }
          host.removeAttribute(NAV_ICON_CFG.beforeAttr);
          host.removeAttribute(NAV_ICON_CFG.beforeMaskedAttr);
          host.removeAttribute(NAV_ICON_CFG.afterAttr);
          host.removeAttribute(NAV_ICON_CFG.afterMaskedAttr);
          if (!hasChildTagged) {
            const hostDesired = [];
            collectPseudoGraphic(host, "::before", NAV_ICON_CFG.beforeAttr, NAV_ICON_CFG.beforeMaskedAttr, hostDesired);
            collectPseudoGraphic(host, "::after", NAV_ICON_CFG.afterAttr, NAV_ICON_CFG.afterMaskedAttr, hostDesired);
            for (const [el, attr] of hostDesired) {
              el.setAttribute(attr, "true");
            }
          }
        }
      }
      syncUserLabelIcons(nav);
    }

    if (!rootNav) {
      const seenNavs = new Set(navs);
      for (const shell of document.querySelectorAll(".aeN")) {
        if (!seenNavs.has(shell)) {
          syncUserLabelIcons(shell);
        }
      }
    }
  }

  function syncActiveSidebarItem() {
    if (!currentSettings.enabled) {
      return;
    }
    const nav = document.querySelector('div[role="navigation"]');
    if (!nav) {
      return;
    }

    let rawHash = (globalScope.location.hash || "#inbox").split("?")[0];
    if (!rawHash || rawHash === "#") {
      rawHash = "#inbox";
    }

    let activeEl = null;
    let bestLen = -1;
    for (const anchor of nav.querySelectorAll("a[href]")) {
      const rawHref = anchor.getAttribute("href") || "";
      const hashIdx = rawHref.indexOf("#");
      if (hashIdx === -1) {
        continue;
      }
      const anchorHash = rawHref.slice(hashIdx).split("?")[0];
      if (anchorHash && (rawHash === anchorHash || rawHash.startsWith(`${anchorHash}/`)) && anchorHash.length > bestLen) {
        bestLen = anchorHash.length;
        activeEl = anchor;
      }
    }

    if (!activeEl && rawHash.startsWith("#category/")) {
      activeEl = nav.querySelector(".aHS-bnt");
    }
    if (!activeEl) {
      const folderSelector = HASH_TO_FOLDER_CLASS[rawHash.split("/")[0]];
      if (folderSelector) {
        activeEl = nav.querySelector(folderSelector);
      }
    }
    if (!activeEl) {
      activeEl = nav.querySelector('.aim.ain > .TO, .TO.nZ, .TN.nZ, [aria-current="page"], [aria-selected="true"]');
    }

    const activeRow = activeEl
      ? activeEl.closest(".TO") || activeEl.closest(".TN") || activeEl.closest('[role="treeitem"]') || activeEl.closest(".aim") || activeEl
      : null;

    for (const prev of nav.querySelectorAll('[data-gmc-active-nav="true"]')) {
      if (prev !== activeRow) {
        prev.removeAttribute("data-gmc-active-nav");
      }
    }
    if (activeRow && activeRow.getAttribute("data-gmc-active-nav") !== "true") {
      activeRow.setAttribute("data-gmc-active-nav", "true");
    }
    syncNavFolderIcons();
  }

  function ensureNavResizeObserver(targets) {
    if (typeof globalScope.ResizeObserver !== "function" || !observedNavResizeEls) {
      return;
    }
    if (!navResizeObserver) {
      navResizeObserver = new globalScope.ResizeObserver(() => {
        if (navResizeRaf) {
          return;
        }
        navResizeRaf = globalScope.requestAnimationFrame(() => {
          navResizeRaf = null;
          syncCollapsedNavState();
          syncComposeButtonGeometry();
        });
      });
    }
    for (const target of targets) {
      if (target && !observedNavResizeEls.has(target)) {
        observedNavResizeEls.add(target);
        navResizeObserver.observe(target);
      }
    }
  }

  function clearComposeGeometry() {
    const root = document.documentElement;
    if (root) {
      if ("--gmc-compose-offset-left" in appliedRootVars) {
        delete appliedRootVars["--gmc-compose-offset-left"];
        root.style.removeProperty("--gmc-compose-offset-left");
      }
      if ("--gmc-compose-track-width" in appliedRootVars) {
        delete appliedRootVars["--gmc-compose-track-width"];
        root.style.removeProperty("--gmc-compose-track-width");
      }
    }
    for (const el of document.querySelectorAll("[data-gmc-compose-wrap]")) {
      el.removeAttribute("data-gmc-compose-wrap");
    }
  }

  function syncComposeButtonGeometry() {
    const root = document.documentElement;
    if (!root || !currentSettings.enabled) {
      clearComposeGeometry();
      return;
    }
    const navShell = document.querySelector(".aeN") || document.querySelector('div[role="navigation"]');
    if (!navShell) {
      clearComposeGeometry();
      return;
    }
    const hasBym = navShell.classList.contains("bym");
    const isCollapsed = !hasBym && (
      navShell.getAttribute("data-gmc-nav-collapsed") === "true" ||
      navShell.classList.contains("bhZ")
    );
    if (isCollapsed) {
      clearComposeGeometry();
      return;
    }
    const composeBtn = navShell.querySelector('.T-I.T-I-KE.L3, [gh="cm"]');
    const composeWrap = composeBtn ? (composeBtn.closest(".z0") || composeBtn.parentElement) : null;
    const nav = navShell.matches('div[role="navigation"]')
      ? navShell
      : navShell.querySelector('div[role="navigation"]');
    if (!composeBtn || !composeWrap || !nav) {
      clearComposeGeometry();
      return;
    }
    // Measure the actual painted sidebar pill (.TO) rather than assuming Gmail's internal padding.
    const ahs = nav.querySelector(".aHS-bnt");
    const activeEl = nav.querySelector('[data-gmc-active-nav="true"]');
    const candidates = [
      ahs && ahs.closest(".TO"),
      activeEl && activeEl.closest(".TO"),
      nav.querySelector(".TO.nZ, .aim.ain > .TO"),
      nav.querySelector(".TO")
    ];
    let inboxRect = null;
    for (const cand of candidates) {
      if (!cand) {
        continue;
      }
      const r = cand.getBoundingClientRect();
      if (r.width >= 120 && r.height > 0) {
        inboxRect = r;
        break;
      }
    }
    if (!inboxRect) {
      clearComposeGeometry();
      return;
    }
    for (const prev of document.querySelectorAll("[data-gmc-compose-wrap]")) {
      if (prev !== composeWrap) {
        prev.removeAttribute("data-gmc-compose-wrap");
      }
    }
    if (composeWrap.getAttribute("data-gmc-compose-wrap") !== "true") {
      composeWrap.setAttribute("data-gmc-compose-wrap", "true");
    }
    // Use delta against our currently applied margin-left so nested wrappers never double-shift or drift.
    const curOffset = parseFloat(appliedRootVars["--gmc-compose-offset-left"]) || 0;
    const naturalBtnLeft = composeBtn.getBoundingClientRect().left - curOffset;
    const offsetLeft = Math.round(inboxRect.left - naturalBtnLeft);
    const zoomFactor = currentSettings.composeBtnScale && currentSettings.composeBtnScale !== 100
      ? Math.max(0.5, currentSettings.composeBtnScale / 100)
      : 1;
    const trackWidth = Number((inboxRect.width / zoomFactor).toFixed(2));
    setRootVar(root, "--gmc-compose-offset-left", `${offsetLeft}px`);
    setRootVar(root, "--gmc-compose-track-width", `${trackWidth}px`);
  }

  function syncCollapsedNavState() {
    if (!currentSettings.enabled) {
      for (const el of document.querySelectorAll("[data-gmc-nav-collapsed]")) {
        el.removeAttribute("data-gmc-nav-collapsed");
      }
      for (const el of document.querySelectorAll("[data-gmc-badge-pill]")) {
        el.removeAttribute("data-gmc-badge-pill");
      }
      clearComposeGeometry();
      return;
    }

    const navRoots = [];
    const seenRoots = new Set();
    for (const shell of document.querySelectorAll(".aeN")) {
      const innerNav = shell.querySelector('div[role="navigation"]');
      navRoots.push({ shell, nav: innerNav });
      seenRoots.add(shell);
      if (innerNav) {
        seenRoots.add(innerNav);
      }
    }
    for (const nav of document.querySelectorAll('div[role="navigation"]')) {
      if (!seenRoots.has(nav)) {
        navRoots.push({ shell: nav.closest(".aeN"), nav });
        seenRoots.add(nav);
      }
    }

    const observeTargets = [];
    const activeCollapsedHosts = new Set();
    const keptPills = new Set();
    const badgeRoots = [];

    for (const { shell, nav } of navRoots) {
      if (shell) {
        observeTargets.push(shell);
      }
      if (nav && nav !== shell) {
        observeTargets.push(nav);
      }
      const hasBym = Boolean((shell && shell.classList.contains("bym")) || (nav && nav.classList.contains("bym")));
      const navRect = nav ? nav.getBoundingClientRect() : null;
      const shellRect = shell ? shell.getBoundingClientRect() : null;
      const activeWidth = navRect && navRect.width > 0
        ? navRect.width
        : (shellRect && shellRect.width > 0 ? shellRect.width : 0);
      const isCollapsed = !hasBym && Boolean(
        (shell && shell.classList.contains("bhZ")) ||
        (nav && nav.classList.contains("bhZ")) ||
        (activeWidth > 0 && activeWidth <= 112)
      );

      if (isCollapsed) {
        if (shell) activeCollapsedHosts.add(shell);
        if (nav) activeCollapsedHosts.add(nav);
      }

      const scopeRoot = shell || nav;
      if (scopeRoot && !hasBym) {
        for (const bsu of scopeRoot.querySelectorAll(".bsU")) {
          const cs = globalScope.getComputedStyle(bsu);
          if (cs.display === "none") {
            continue;
          }
          if (isCollapsed || cs.position === "absolute") {
            if (bsu.getAttribute("data-gmc-badge-pill") !== "true") {
              bsu.setAttribute("data-gmc-badge-pill", "true");
            }
            keptPills.add(bsu);
          }
        }
        if (isCollapsed) {
          badgeRoots.push(scopeRoot);
        }
      }
    }

    ensureNavResizeObserver(observeTargets);

    for (const prev of document.querySelectorAll("[data-gmc-nav-collapsed]")) {
      if (!activeCollapsedHosts.has(prev)) {
        prev.removeAttribute("data-gmc-nav-collapsed");
      }
    }
    for (const host of activeCollapsedHosts) {
      if (host.getAttribute("data-gmc-nav-collapsed") !== "true") {
        host.setAttribute("data-gmc-nav-collapsed", "true");
      }
    }

    for (const rail of document.querySelectorAll(".Xa, .apN")) {
      badgeRoots.push(rail);
    }
    for (const rootEl of badgeRoots) {
      const fallbackSig = `${rootEl.childElementCount}:${rootEl.getElementsByTagName("*").length}:${(rootEl.textContent || "").length}`;
      if (rootEl.dataset.gmcBadgeFallbackSig === fallbackSig) {
        for (const existing of rootEl.querySelectorAll('[data-gmc-badge-pill="true"]:not(.bsU)')) {
          keptPills.add(existing);
        }
        continue;
      }
      rootEl.dataset.gmcBadgeFallbackSig = fallbackSig;
      for (const candidate of rootEl.querySelectorAll("div, span")) {
        if (candidate.children.length > 0 || candidate.matches(".bsU") || candidate.closest(".bsU")) {
          continue;
        }
        const txt = (candidate.textContent || "").trim();
        if (!txt || txt.length > 6 || !/^\d[\d,]*\+?$/.test(txt)) {
          continue;
        }
        if (candidate.getAttribute("data-gmc-badge-pill") === "true") {
          keptPills.add(candidate);
          continue;
        }
        const cs = globalScope.getComputedStyle(candidate);
        const rect = candidate.getBoundingClientRect();
        if (
          cs.display !== "none" &&
          rect.width > 0 &&
          rect.width <= 48 &&
          rect.height > 0 &&
          rect.height <= 32 &&
          isReddishBadgeColor(cs.backgroundColor)
        ) {
          candidate.setAttribute("data-gmc-badge-pill", "true");
          keptPills.add(candidate);
        }
      }
    }

    for (const prev of document.querySelectorAll("[data-gmc-badge-pill]")) {
      if (!keptPills.has(prev)) {
        prev.removeAttribute("data-gmc-badge-pill");
      }
    }
  }

  /* ========================================================================
     5. Main Toolbar, Row Controls, Thread Actions, Search Chips & Footer
     ======================================================================== */

  function isToolbarBoxCollapsed(bar) {
    if (!bar || !isStyleVisible(globalScope.getComputedStyle(bar))) {
      return true;
    }
    const rect = bar.getBoundingClientRect();
    if (rect.width <= 0 || bar.clientHeight < 12) {
      return true;
    }
    if (bar.matches(".b8.UC, .vh, .ya") && (bar.textContent || "").trim() === "") {
      return true;
    }
    if (bar.classList.contains("aeH")) {
      const innerBars = bar.querySelectorAll('.G-atb, [gh="tm"]');
      if (innerBars.length > 0) {
        let hasVisibleInner = false;
        for (const inner of innerBars) {
          if (isStyleVisible(globalScope.getComputedStyle(inner)) && inner.clientHeight >= 12 && inner.getBoundingClientRect().width > 0) {
            hasVisibleInner = true;
            break;
          }
        }
        if (!hasVisibleInner) {
          return true;
        }
      }
    }
    return false;
  }

  function syncToolbarDividers() {
    for (const bar of document.querySelectorAll('.aeH, .G-atb, [gh="tm"], .b8.UC, .vh, .ya')) {
      if (isToolbarBoxCollapsed(bar)) {
        bar.setAttribute("data-gmc-tb-collapsed", "true");
      } else {
        bar.removeAttribute("data-gmc-tb-collapsed");
      }
    }
  }

  function resetToolbarDividers() {
    for (const bar of document.querySelectorAll("[data-gmc-tb-collapsed]")) {
      bar.removeAttribute("data-gmc-tb-collapsed");
    }
  }

  function syncToolbarIcons() {
    syncToolbarDividers();
    const toolbars = document.querySelectorAll('.aeH, .G-atb, [gh="tm"], [gh="mtb"], .Wg, .v .J-Z, .r4 .J-Z, .v [role="toolbar"], .r4 [role="toolbar"]');
    const widgetSelector = '.T-I:not(.T-I-atl), [role="button"]:not(.T-I-atl), button:not(.T-I-atl), a[role="button"], .ita-kd-icon-button, .J-Z-I, .J-Z-M-I, .a8X';
    syncOutermostBarIcons(
      toolbars,
      widgetSelector,
      TOOLBAR_ICON_CFG,
      (widget) => widget.classList.contains("T-Jo") || widget.classList.contains("oZ-jc") || Boolean(widget.closest(".T-Jo, .oZ-jc"))
    );
    syncOutermostBarIcons(
      document.querySelectorAll(".Wg"),
      ".Wm, .a0T",
      TOOLBAR_ICON_CFG,
      (widget) => Boolean(widget.closest('[role="button"], button, .T-I'))
    );
    for (const bar of toolbars) {
      syncSpriteHosts(bar, TB_SPRITE_HOST_SEL, getClassStr(bar));
    }
  }

  function clearStarAttrs(star) {
    star.removeAttribute("data-gmc-star-polarity");
    star.removeAttribute("data-gmc-star-masked");
    star.removeAttribute("data-gmc-star-target");
  }

  function resolveStarUrlPolarity(url) {
    if (!url || url.includes("cleardot.gif")) {
      return null;
    }
    const pol = classifyIconUrlString(url);
    if (pol) {
      return pol;
    }
    if (hasCachedSpritePolarity(url)) {
      const cached = getCachedSpritePolarity(url);
      return cached && cached !== "pending" ? cached : null;
    }
    probeSpriteUrlPolarity(url);
    return null;
  }

  function applyStarUrlPolarity(star, url) {
    const pol = resolveStarUrlPolarity(url);
    if (pol === "dark" || pol === "light") {
      star.setAttribute("data-gmc-star-polarity", pol);
    } else {
      star.removeAttribute("data-gmc-star-polarity");
    }
  }

  function syncStarControls() {
    for (const starred of document.querySelectorAll('.T-KT.T-KT-Jp[data-gmc-star-polarity], .T-KT.T-KT-Jp[data-gmc-star-masked], .T-KT.T-KT-Jp[data-gmc-star-target], .T-KT.T-KT-Jp[data-gmc-star-sig]')) {
      clearStarAttrs(starred);
      delete starred.dataset.gmcStarSig;
    }
    for (const star of document.querySelectorAll('div[role="main"] .T-KT:not(.T-KT-Jp), tr.zA .T-KT:not(.T-KT-Jp)')) {
      const starSig = `${spriteProbeRevision}|${getClassStr(star)}|${star.getAttribute("aria-label") || ""}|${star.getAttribute("style") || ""}`;
      if (star.dataset.gmcStarSig === starSig) {
        continue;
      }
      if (star.querySelector("svg")) {
        clearStarAttrs(star);
        star.dataset.gmcStarSig = starSig;
        continue;
      }
      const candidates = [
        ["before", globalScope.getComputedStyle(star, "::before"), true],
        ["after", globalScope.getComputedStyle(star, "::after"), true],
        ["self", globalScope.getComputedStyle(star), false]
      ];
      let matched = false;
      for (const [targetName, cs, isPseudo] of candidates) {
        if (!isStyleVisible(cs, isPseudo)) {
          continue;
        }
        const rawUrls = [...extractUrlStrings(cs.content), ...extractUrlStrings(cs.backgroundImage)];
        const maskImg = cs.maskImage || cs.webkitMaskImage;
        if (maskImg && maskImg !== "none" && rawUrls.length === 0) {
          star.setAttribute("data-gmc-star-masked", targetName);
          star.removeAttribute("data-gmc-star-polarity");
          star.removeAttribute("data-gmc-star-target");
          matched = true;
          break;
        }
        if (rawUrls.length > 0) {
          star.removeAttribute("data-gmc-star-masked");
          if (targetName === "before") {
            star.removeAttribute("data-gmc-star-target");
          } else {
            star.setAttribute("data-gmc-star-target", targetName);
          }
          applyStarUrlPolarity(star, rawUrls[0]);
          matched = true;
          break;
        }
      }
      if (!matched) {
        const img = star.querySelector("img");
        const src = img ? img.getAttribute("src") : "";
        if (src && !src.includes("cleardot.gif")) {
          star.removeAttribute("data-gmc-star-masked");
          star.setAttribute("data-gmc-star-target", "img");
          applyStarUrlPolarity(star, src);
          matched = true;
        } else {
          clearStarAttrs(star);
        }
      }
      if (matched) {
        star.dataset.gmcStarSig = starSig;
      } else {
        delete star.dataset.gmcStarSig;
      }
    }
  }

  function clearRowActGlyph(act) {
    act.removeAttribute("data-gmc-row-act");
    for (const prev of act.querySelectorAll("[data-gmc-row-act]")) {
      prev.removeAttribute("data-gmc-row-act");
    }
    clearIsolatedGlyph(act, "gmc-bq-glyph");
  }

  function syncRowActionButton(act, fromHover) {
    if (!act) {
      return;
    }
    const hasGlyph = act.childElementCount > 0 && act.querySelector(":scope > .gmc-bq-glyph") !== null;
    const baseChildren = act.childElementCount - (hasGlyph ? 1 : 0);
    const actSig = `${act.className}|${baseChildren}`;
    const prevSig = act.dataset.gmcActSig;
    if (prevSig === actSig || (!fromHover && prevSig === "wait-hover")) {
      return;
    }

    clearRowActGlyph(act);
    const rect = act.getBoundingClientRect();
    let matched = false;

    const psBefore = globalScope.getComputedStyle(act, "::before");
    const psAfter = globalScope.getComputedStyle(act, "::after");
    if (act.querySelector("svg") || (isStyleVisible(psBefore, true) && hasCssGraphic(psBefore, true))) {
      matched = true;
    } else if (isStyleVisible(psAfter, true) && hasCssGraphic(psAfter, true)) {
      act.setAttribute("data-gmc-row-act", "after");
      matched = true;
    } else {
      const selfStyle = globalScope.getComputedStyle(act);
      if (hasCssGraphic(selfStyle)) {
        isolateSelfGraphic(act, selfStyle, "gmc-bq-glyph", "data-gmc-row-act", "glyph");
        matched = true;
      } else {
        for (const leaf of act.querySelectorAll("img, span, div")) {
          if (leaf.tagName !== "IMG" && (leaf.children.length > 0 || (leaf.textContent || "").trim() !== "")) {
            continue;
          }
          if (tagGraphicLayer(leaf, "data-gmc-row-act")) {
            matched = true;
            break;
          }
        }
      }
    }

    if (matched || (rect.width > 0 && rect.height > 0)) {
      act.dataset.gmcActSig = actSig;
    } else if (!fromHover) {
      act.dataset.gmcActSig = "wait-hover";
    }
  }

  function syncRowControls() {
    syncStarControls();

    const seenBoxes = new Set();
    for (const host of document.querySelectorAll('.aeH, .G-atb, [gh="tm"], [gh="mtb"], div[role="main"]')) {
      for (const box of host.querySelectorAll(".T-Jo, .oZ-jc")) {
        if (seenBoxes.has(box)) {
          continue;
        }
        seenBoxes.add(box);
        const auh = box.querySelector(".T-Jo-auh");
        const checkSigExtra = `${box.getAttribute("aria-checked") || ""}|${auh ? auh.className : ""}`;
        syncButtonGraphicLayer(box, CHECK_ICON_CFG, checkSigExtra);

        const ownsBefore = box.hasAttribute("data-gmc-check-before") || box.hasAttribute("data-gmc-check-before-masked");
        const ownsAfter = box.hasAttribute("data-gmc-check-after") || box.hasAttribute("data-gmc-check-after-masked");
        const hasChildGraphic = Boolean(
          auh &&
          (auh.hasAttribute("data-gmc-check-icon-node") ||
            auh.hasAttribute("data-gmc-check-masked") ||
            auh.hasAttribute("data-gmc-check-before") ||
            auh.hasAttribute("data-gmc-check-after") ||
            auh.hasAttribute("data-gmc-check-before-masked") ||
            auh.hasAttribute("data-gmc-check-after-masked") ||
            auh.hasAttribute("data-gmc-check-svg") ||
            auh.querySelector("[data-gmc-check-svg]"))
        );
        let desiredHideRing = null;
        if (
          (hasChildGraphic && !ownsBefore && !ownsAfter) ||
          (box.hasAttribute("data-gmc-check-glyph") && !ownsBefore && !ownsAfter) ||
          (!ownsBefore && !ownsAfter && !box.querySelector("[data-gmc-check-svg]"))
        ) {
          desiredHideRing = "both";
        } else if (!ownsBefore) {
          desiredHideRing = "before";
        } else if (!ownsAfter) {
          desiredHideRing = "after";
        }
        if (desiredHideRing) {
          if (box.getAttribute("data-gmc-hide-check-ring") !== desiredHideRing) {
            box.setAttribute("data-gmc-hide-check-ring", desiredHideRing);
          }
        } else if (box.hasAttribute("data-gmc-hide-check-ring")) {
          box.removeAttribute("data-gmc-hide-check-ring");
        }
      }
    }

    for (const main of document.querySelectorAll('div[role="main"]')) {
      for (const imp of main.querySelectorAll("tr.zA td.WA, tr.zA .pG")) {
        if (imp.tagName === "TD" && imp.querySelector(".pG")) {
          continue;
        }
        const ariaHolder = imp.matches("[aria-label]") ? imp : imp.querySelector("[aria-label]");
        const rawLabel = ariaHolder ? ariaHolder.getAttribute("aria-label") || "" : "";
        const impSig = `${imp.className}|${imp.getAttribute("aria-checked") || ""}|${rawLabel}|${imp.childElementCount}`;
        if (imp.dataset.gmcImpSig === impSig) {
          continue;
        }
        imp.dataset.gmcImpSig = impSig;
        const label = rawLabel.trim().toLowerCase();
        const isMarked =
          imp.classList.contains("pJ") ||
          imp.getAttribute("aria-checked") === "true" ||
          imp.querySelector('.pJ, [aria-checked="true"]') !== null ||
          label.startsWith("important") ||
          label.includes("marked as important") ||
          label.includes("is important to you");

        if (isMarked) {
          imp.removeAttribute("data-gmc-imp-container");
          clearButtonGraphicAttrs(imp, IMP_ICON_CFG);
          imp.removeAttribute(IMP_ICON_CFG.sigAttr);
          imp.removeAttribute(IMP_ICON_CFG.missAttr);
          continue;
        }
        if (imp.getAttribute("data-gmc-imp-container") !== "true") {
          imp.setAttribute("data-gmc-imp-container", "true");
        }
        syncButtonGraphicLayer(imp, IMP_ICON_CFG, `${imp.getAttribute("aria-checked") || ""}|${rawLabel}`);
      }

      for (const act of main.querySelectorAll("tr.zA .bqY .bqX")) {
        syncRowActionButton(act, false);
      }
    }
  }

  function syncThreadActionIcons() {
    const threadBars = document.querySelectorAll(
      'div[role="main"] .ha, div[role="main"] .ade, div[role="main"] .iH, div[role="main"] .acZ, div[role="main"] .gH, div[role="main"] .gK, div[role="main"] .amn'
    );
    if (threadBars.length === 0) {
      return;
    }
    syncOutermostBarIcons(
      threadBars,
      'button, [role="button"], a[role="button"], a[aria-label], a[data-tooltip], .T-I, .hB, .hE, .hF, .mK, .mL, .mI, .ajz, .ajy, .ams',
      THREAD_ICON_CFG,
      (ctrl) => {
        if (
          ctrl.closest('.a3s, .editable, [role="textbox"], .M9, .aoP, .b7p, .brg, .T-KT') ||
          ctrl.classList.contains("T-KT") ||
          ctrl.classList.contains("T-KT-Jp") ||
          ctrl.classList.contains("pJ") ||
          ctrl.querySelector('img[src*="emoji"], img[src*="googleusercontent"], img[src*="avatar"]')
        ) {
          return true;
        }
        const label = `${ctrl.getAttribute("aria-label") || ""} ${ctrl.getAttribute("data-tooltip") || ""}`.toLowerCase();
        return label.includes("remove reaction") || label.includes("starred");
      }
    );
    for (const bar of threadBars) {
      syncSpriteHosts(bar, THREAD_SPRITE_HOST_SEL, bar.className || "");
    }
  }

  function syncSearchChips() {
    for (const container of document.querySelectorAll('.bkK > .nH, div[role="main"], [role="region"]')) {
      for (const el of container.querySelectorAll('button, [role="button"], a')) {
        if (el.dataset.gmcSearchScanned === "1") {
          continue;
        }
        if (
          el.closest(
            '.G-atb, .aeH, .aKh, [role="tablist"], .nH.Hd, .aoP, [role="complementary"], .bAw, .brC-aT5-aOt-Jw, [role="navigation"], [gh="tm"], [gh="mtb"], .Wg, .TD, .TB, .TC, .a3s, .iY, table[role="grid"], .amn, .aeG, .l2'
          )
        ) {
          el.dataset.gmcSearchScanned = "1";
          continue;
        }
        const label = (el.textContent || "").trim();
        if (label === "Advanced search" || (el.tagName === "A" && el.closest(".b2K, .z9, .H-atb"))) {
          el.setAttribute("data-gmc-search-link", "true");
          el.dataset.gmcSearchScanned = "1";
          continue;
        }
        const inSearchBar = Boolean(el.closest(".b2K, .z9, .H-atb, .b2L"));
        const hasChipAttrs =
          el.hasAttribute("aria-haspopup") ||
          el.hasAttribute("aria-pressed") ||
          el.hasAttribute("aria-expanded") ||
          el.hasAttribute("aria-controls") ||
          inSearchBar;
        if (hasChipAttrs && (el.tagName === "BUTTON" || el.getAttribute("role") === "button")) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) {
            continue;
          }
          if (rect.height >= 18 && rect.height <= 48 && rect.width >= 24) {
            el.setAttribute("data-gmc-search-chip", "true");
            for (const leaf of el.querySelectorAll("img, span, div")) {
              if (leaf.tagName !== "IMG" && (leaf.children.length > 0 || (leaf.textContent || "").trim() !== "")) {
                continue;
              }
              tagGraphicLayer(leaf, "data-gmc-search-arrow");
            }
          }
        }
        el.dataset.gmcSearchScanned = "1";
      }
    }
  }

  function syncFooterElements() {
    footerSyncTimer = null;
    for (const footer of document.querySelectorAll(".l2, .aeG, .md")) {
      const structSig = `${footer.getElementsByTagName("*").length}:${(footer.textContent || "").length}`;

      if (footer.dataset.gmcBarHidden !== "1" && footer.dataset.gmcFooterBarScanned !== structSig) {
        footer.dataset.gmcFooterBarScanned = structSig;
        const hideBars = [];
        const hidePseudos = [];
        for (const el of footer.querySelectorAll('[role="progressbar"], progress, div, span')) {
          if (el.dataset.gmcHideBar === "true" || el.tagName === "BUTTON" || el.getAttribute("role") === "button") {
            continue;
          }
          if (el.getAttribute("role") === "progressbar" || el.tagName === "PROGRESS") {
            hideBars.push(el);
            continue;
          }
          for (const [pseudoName, attrName] of [["::before", "data-gmc-hide-before"], ["::after", "data-gmc-hide-after"]]) {
            const ps = globalScope.getComputedStyle(el, pseudoName);
            if (!ps || ps.display === "none") {
              continue;
            }
            const pw = parseFloat(ps.width);
            const ph = parseFloat(ps.height);
            if (Number.isFinite(pw) && Number.isFinite(ph) && pw >= 50 && ph >= 2 && ph <= 18 && hasVisualPaint(ps)) {
              hidePseudos.push([el, attrName]);
            }
          }
          if (el.tagName === "A" || (el.textContent && el.textContent.trim() !== "") || el.querySelector("a, img, svg, button")) {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width >= 50 && rect.height >= 2 && rect.height <= 18 && hasVisualPaint(globalScope.getComputedStyle(el))) {
            hideBars.push(el);
          }
        }
        // Batch attribute writes after all style/layout reads to avoid forced reflows.
        for (const el of hideBars) {
          el.setAttribute("data-gmc-hide-bar", "true");
        }
        for (const [el, attrName] of hidePseudos) {
          el.setAttribute(attrName, "true");
        }
        if (hideBars.length > 0 || hidePseudos.length > 0) {
          footer.dataset.gmcBarHidden = "1";
        }
      }

      if (footer.dataset.gmcIconsDone === "1" || footer.dataset.gmcFooterIconsScanned === structSig) {
        continue;
      }
      footer.dataset.gmcFooterIconsScanned = structSig;

      let foundIcon = false;
      for (const link of footer.querySelectorAll('a, [role="link"]')) {
        const svgs = link.querySelectorAll("svg");
        for (const svg of svgs) {
          svg.setAttribute("data-gmc-footer-svg", "true");
          foundIcon = true;
        }
        if (svgs.length > 0) {
          continue;
        }

        const checkPseudo = (el) => {
          const beforeBg = globalScope.getComputedStyle(el, "::before").backgroundImage;
          if (beforeBg && beforeBg !== "none") {
            el.setAttribute("data-gmc-footer-before", "true");
            foundIcon = true;
          }
          const afterBg = globalScope.getComputedStyle(el, "::after").backgroundImage;
          if (afterBg && afterBg !== "none") {
            el.setAttribute("data-gmc-footer-after", "true");
            foundIcon = true;
          }
        };

        checkPseudo(link);
        let markedLeaf = false;
        for (const node of link.querySelectorAll("img, span, div")) {
          checkPseudo(node);
          if (node.tagName !== "IMG" && (node.children.length > 0 || node.textContent.trim() !== "")) {
            continue;
          }
          const rect = node.getBoundingClientRect();
          if (rect.width > 0 && rect.width <= 28 && rect.height > 0 && rect.height <= 28) {
            const bg = globalScope.getComputedStyle(node).backgroundImage;
            if (node.tagName === "IMG" || (bg && bg !== "none")) {
              node.setAttribute("data-gmc-footer-icon", "true");
              markedLeaf = true;
              foundIcon = true;
            }
          }
        }
        if (!markedLeaf && link.children.length === 0 && link.textContent.trim() === "") {
          const rect = link.getBoundingClientRect();
          if (rect.width > 0 && rect.width <= 28 && rect.height > 0 && rect.height <= 28) {
            const bg = globalScope.getComputedStyle(link).backgroundImage;
            if (bg && bg !== "none") {
              link.setAttribute("data-gmc-footer-icon", "true");
              foundIcon = true;
            }
          }
        }
      }
      if (foundIcon) {
        footer.dataset.gmcIconsDone = "1";
      }
    }
  }

  /* ========================================================================
     6. Compose, Companion Rail & Settings Editors
     ======================================================================== */

  function collectControlLabels(btn) {
    const parts = [
      btn.getAttribute("aria-label") || "",
      btn.getAttribute("data-tooltip") || "",
      btn.getAttribute("title") || ""
    ];
    for (const child of btn.querySelectorAll("[aria-label], [data-tooltip], [title]")) {
      parts.push(
        child.getAttribute("aria-label") || "",
        child.getAttribute("data-tooltip") || "",
        child.getAttribute("title") || ""
      );
    }
    return parts.join(" ").trim();
  }

  function isWorkspaceAppControl(btn, lowerLabel) {
    if (lowerLabel.includes("add-on") || lowerLabel.includes("side panel")) {
      return false;
    }
    if (
      btn.getAttribute("role") === "tab" ||
      (btn.closest('[role="tablist"]') !== null && !btn.closest(".brC-dA-I, .brC-dA-I-Jw"))
    ) {
      return true;
    }
    if (
      lowerLabel.includes("calendar") ||
      lowerLabel.includes("keep") ||
      lowerLabel.includes("tasks") ||
      lowerLabel.includes("contacts")
    ) {
      return true;
    }
    const brandRe = /(companion\/icon_assets|calendar|keep|tasks|contacts)/i;
    for (const img of btn.querySelectorAll("img[src]")) {
      if (brandRe.test(img.getAttribute("src") || "")) {
        return true;
      }
    }
    for (const styled of [btn, ...btn.querySelectorAll("[style]")]) {
      const st = styled.getAttribute("style") || "";
      if (st && brandRe.test(st)) {
        return true;
      }
    }
    return false;
  }

  function syncCompanionIcons() {
    const controls = new Set();
    const containerSel = '[role="complementary"], [role="tablist"], .brC-aT5-aOt-Jw, .bAw, .brC-dA-I-Jw';
    const ctrlSelector = '[role="button"], button, a[role="button"], [role="menuitem"], .bse-bvF-I, .aT5-aOt-I, [role="tab"]';

    for (const panel of document.querySelectorAll('[role="complementary"], .brC-aT5-aOt-Jw, .bAw')) {
      panel.removeAttribute("data-gmc-side-panel-toggle");
      if (panel.hasAttribute(COMPANION_ICON_CFG.sigAttr) || panel.hasAttribute(COMPANION_ICON_CFG.missAttr)) {
        clearButtonGraphicAttrs(panel, COMPANION_ICON_CFG);
        panel.removeAttribute(COMPANION_ICON_CFG.sigAttr);
        panel.removeAttribute(COMPANION_ICON_CFG.missAttr);
      }
      for (const ctrl of panel.querySelectorAll(ctrlSelector)) {
        if (ctrl.matches(containerSel)) {
          continue;
        }
        const parentCtrl = ctrl.parentElement && ctrl.parentElement.closest(ctrlSelector);
        if (!parentCtrl || !panel.contains(parentCtrl) || parentCtrl.matches(containerSel)) {
          controls.add(ctrl);
        }
      }
    }

    for (const btn of document.querySelectorAll(
      ':is(button, [role="button"], a[role="button"], .brC-dA-I, .bse-bvF-I):is([aria-label*="side panel" i], [data-tooltip*="side panel" i], [aria-label*="add-on" i], [data-tooltip*="add-on" i]), .brC-dA-I[role="button"], .brC-dA-I [role="button"], .brC-dA-I-Jw [role="button"], .bse-bvF-I, .aT5-aOt-I[role="button"]'
    )) {
      if (!btn.matches(containerSel)) {
        controls.add(btn);
      }
    }

    for (const btn of controls) {
      const label = collectControlLabels(btn).toLowerCase();
      if (isWorkspaceAppControl(btn, label)) {
        if (btn.getAttribute("data-gmc-companion-app") !== "true") {
          btn.setAttribute("data-gmc-companion-app", "true");
        }
        btn.removeAttribute("data-gmc-side-panel-toggle");
        if (btn.hasAttribute(COMPANION_ICON_CFG.sigAttr) || btn.hasAttribute(COMPANION_ICON_CFG.missAttr)) {
          clearButtonGraphicAttrs(btn, COMPANION_ICON_CFG);
          btn.removeAttribute(COMPANION_ICON_CFG.sigAttr);
          btn.removeAttribute(COMPANION_ICON_CFG.missAttr);
        }
        continue;
      }
      btn.removeAttribute("data-gmc-companion-app");

      const isSidePanelToggle =
        label.includes("side panel") ||
        btn.classList.contains("brC-dA-I") ||
        btn.closest(".brC-dA-I, .brC-dA-I-Jw") !== null;
      if (isSidePanelToggle) {
        if (btn.getAttribute("data-gmc-side-panel-toggle") !== "true") {
          btn.setAttribute("data-gmc-side-panel-toggle", "true");
        }
        const wrap = btn.closest(".brC-dA-I-Jw");
        if (wrap && wrap !== btn && wrap.getAttribute("data-gmc-side-panel-wrap") !== "true") {
          wrap.setAttribute("data-gmc-side-panel-wrap", "true");
        }
      } else {
        btn.removeAttribute("data-gmc-side-panel-toggle");
      }
      syncButtonGraphicLayer(btn, COMPANION_ICON_CFG, label);
    }
  }

  function syncComposeIcons() {
    syncOutermostBarIcons(
      document.querySelectorAll('.nH.Hd .Hy, .nH.Hd .Hm, .AD .Hy, .AD .Hm, .aYF, [role="dialog"]:has(.aoP) .Hy, [role="dialog"]:has(.aoP) .Hm'),
      '.Hl, .Hq, .Ha, button, [role="button"]',
      COMPOSE_HDR_CFG,
      (ctrl) => Boolean(ctrl.closest('.editable, [role="textbox"]'))
    );

    const seen = new Set();
    for (const root of document.querySelectorAll('.nH.Hd, .AD, .M9, .aoP, .ip.iq, [role="dialog"]:has(.aoP)')) {
      const ctrls = root.querySelectorAll(
        '.btC .T-I:not(.T-I-atl), .btC [role="button"]:not(.T-I-atl), .btC button:not(.T-I-atl), .btC .wG, .btC .J-Z-I, .btC .oh, .btC .dv, .btC .a8X, .aDh .wG, .aDh .J-Z-I, .aDh .oh, .aDh .dv, .aDh .a8X, .aDh .T-I:not(.T-I-atl), .aDh [role="button"]:not(.T-I-atl), .aDh button:not(.T-I-atl), .aX .J-Z-I, .aX .J-Z-M-I, .J-Z .J-Z-I, .J-Z .J-Z-M-I, .aoD [role="button"]:not(.aB), .aoD button, .fX [role="button"]:not(.aB), .fX button, .dL .vq, .vI .vq, .vR .vM, .afV .vM, .ajR'
      );
      for (const ctrl of ctrls) {
        if (
          seen.has(ctrl) ||
          ctrl.matches(".T-I-atl, .aB") ||
          ctrl.closest('.Hy, .Hm, .aYF, .editable, [role="textbox"], .T-I-atl, .dC')
        ) {
          continue;
        }
        seen.add(ctrl);
        const iconChild = ctrl.querySelector(".aaA, .dv, .T-I-J3, .og, .vq, .vM, svg");
        const label = `${ctrl.getAttribute("aria-label") || ""}|${ctrl.getAttribute("data-tooltip") || ""}|${ctrl.getAttribute("aria-pressed") || ""}|${ctrl.getAttribute("aria-disabled") || ""}|${iconChild ? `${iconChild.tagName}:${iconChild.className}` : ""}`;
        syncButtonGraphicLayer(ctrl, COMPOSE_ICON_CFG, label);
      }
    }
  }

  function restoreInlineBgProp(el) {
    if (!el || el.dataset.gmcSettingsBgFixed !== "1") {
      return;
    }
    const origVal = el.dataset.gmcOrigBg || "";
    const origPrio = el.dataset.gmcOrigBgPrio || "";
    if (origVal) {
      el.style.setProperty("background-color", origVal, origPrio);
    } else {
      el.style.removeProperty("background-color");
    }
    if (el.dataset.gmcSettingsColorFixed === "1") {
      const origColor = el.dataset.gmcOrigColor || "";
      const origColorPrio = el.dataset.gmcOrigColorPrio || "";
      if (origColor) {
        el.style.setProperty("color", origColor, origColorPrio);
      } else {
        el.style.removeProperty("color");
      }
      delete el.dataset.gmcSettingsColorFixed;
      delete el.dataset.gmcOrigColor;
      delete el.dataset.gmcOrigColorPrio;
    }
    delete el.dataset.gmcSettingsBgFixed;
    delete el.dataset.gmcOrigBg;
    delete el.dataset.gmcOrigBgPrio;
  }

  function resetSettingsEditors() {
    for (const el of document.querySelectorAll('[data-gmc-settings-bg-fixed="1"]')) {
      restoreInlineBgProp(el);
    }
    for (const frame of document.querySelectorAll(':is(.bkK > .nH, .aeF, div[role="main"], [role="main"]) :is(.v, .r4, .alO) iframe')) {
      try {
        const doc = frame.contentDocument;
        if (!doc) {
          continue;
        }
        const styleEl = doc.getElementById("gmc-settings-frame-style");
        if (styleEl) {
          styleEl.remove();
        }
        if (doc.body) {
          restoreInlineBgProp(doc.body);
        }
      } catch (_err) {
        // Cross-origin frame cannot be touched.
      }
    }
  }

  function overrideLightInlineBg(el, targetBg, themedRgbSet, allowClassRule) {
    if (!el || el.dataset.gmcSettingsBgFixed === "1") {
      return;
    }
    if (!allowClassRule && !el.style.backgroundColor && !el.style.background) {
      return;
    }
    const cs = globalScope.getComputedStyle(el);
    const bgStr = (cs && cs.backgroundColor ? cs.backgroundColor : "").toLowerCase();
    if (themedRgbSet && themedRgbSet.has(bgStr)) {
      return;
    }
    const parsed = parseCssRgb(bgStr);
    if (!parsed || parsed.a <= 0.45 || parsed.lum <= 0.72) {
      return;
    }
    el.dataset.gmcOrigBg = el.style.getPropertyValue("background-color") || "";
    el.dataset.gmcOrigBgPrio = el.style.getPropertyPriority("background-color") || "";
    el.dataset.gmcSettingsBgFixed = "1";
    el.style.setProperty("background-color", targetBg, "important");
  }

  function syncSettingsEditors() {
    const root = document.documentElement;
    if (!root || !currentSettings.enabled) {
      return;
    }
    const settingsRoots = document.querySelectorAll(':is(.bkK > .nH, .aeF, div[role="main"], [role="main"]) :is(.v, .r4, .alO)');
    const tabBars = document.querySelectorAll(':is(.bkK > .nH, .aeF, div[role="main"], [role="main"]) :is(.fY, .fT, [role="tablist"]:not(.aKh):not([role="complementary"] *):not(.bAw *):not(.brC-aT5-aOt-Jw *))');
    if (settingsRoots.length === 0 && tabBars.length === 0) {
      return;
    }

    let rootStyle = null;
    const readRootVar = (prop, fallback) => {
      if (appliedRootVars[prop]) {
        return appliedRootVars[prop];
      }
      if (!rootStyle) {
        rootStyle = globalScope.getComputedStyle(root);
      }
      return rootStyle.getPropertyValue(prop).trim() || fallback;
    };

    const bgSurface = readRootVar("--gmc-bg-surface", "#161b26");
    const bgEmail = readRootVar("--gmc-bg-email", "#0d1635");
    const textPrimary = readRootVar("--gmc-text-primary", "#e5e7eb");
    const accent = readRootVar("--gmc-accent", "#88a4f9");
    const isDark = root.getAttribute("data-gmc-scheme") !== "light";
    const themedRgbSet = new Set([cssHexToRgb(bgSurface), cssHexToRgb(bgEmail)]);

    for (const bar of tabBars) {
      if (bar.closest(".aKh, .aAy")) {
        continue;
      }
      for (const el of bar.querySelectorAll("*")) {
        if (!el.matches('[role="tab"], [role="tab"] *, .aKh, .aKh *, .aAy, .aAy *')) {
          overrideLightInlineBg(el, "transparent", themedRgbSet, true);
        }
      }
    }

    for (const sRoot of settingsRoots) {
      const candidates = sRoot.querySelectorAll(
        ':is(div, table, tbody, tr, td, span, .eL, .eK, [role="textbox"], .editable, [contenteditable="true"], .Am, .Al, .Ap, .Ar, .aO7):is([style*="background"], .editable, [role="textbox"], [contenteditable="true"], .Am, .Al, .eL), tr:has(.J-Z, [role="toolbar"], .editable, [contenteditable="true"], .Am, .Al, iframe) :is(div, td, table, span)'
      );
      for (const el of candidates) {
        if (
          el.matches('.J-Z, [role="toolbar"], .aX, .aDh, .btC, [role="tablist"], .fY, .fT, .fZ, [role="tab"], button, .T-I, [role="button"], .J-Z-I, .J-Z-M-I, select, input, textarea') ||
          el.closest('[role="tab"], button, .T-I, [role="button"], .J-Z-I, .J-Z-M-I, [role="listbox"], [role="menu"], .fY, .J-Z, [role="toolbar"]') ||
          el.classList.contains("aaA") ||
          getClassStr(el).includes("gmc-")
        ) {
          continue;
        }
        const isEditor = el.matches('[role="textbox"], .editable, [contenteditable="true"], .Am, .Al, .Ap, .Ar, .aO7');
        const allowClassRule = Boolean(isEditor || el.closest('tr:has(.J-Z, [role="toolbar"], .editable, [contenteditable="true"], .Am, .Al, iframe)'));
        if (el.dataset.gmcSettingsBgFixed === "1") {
          const desired = isEditor ? bgEmail : "transparent";
          const currentBg = (el.style.getPropertyValue("background-color") || "").toLowerCase();
          if (currentBg !== cssHexToRgb(desired)) {
            el.style.setProperty("background-color", desired, "important");
          }
          continue;
        }
        overrideLightInlineBg(el, isEditor ? bgEmail : "transparent", themedRgbSet, allowClassRule);
      }

      for (const frame of sRoot.querySelectorAll("iframe")) {
        if (!frame.dataset.gmcFrameHooked) {
          frame.dataset.gmcFrameHooked = "1";
          frame.addEventListener("load", () => {
            if (currentSettings.enabled) {
              syncSettingsEditors();
            }
          });
        }
        try {
          const doc = frame.contentDocument;
          const mount = doc && (doc.head || doc.documentElement);
          if (!mount) {
            continue;
          }
          const frameSig = `${bgEmail}|${textPrimary}|${accent}|${isDark ? "dark" : "light"}`;
          let styleEl = doc.getElementById("gmc-settings-frame-style");
          if (!styleEl || styleEl.dataset.gmcSig !== frameSig) {
            if (!styleEl) {
              styleEl = doc.createElement("style");
              styleEl.id = "gmc-settings-frame-style";
              mount.appendChild(styleEl);
            }
            styleEl.dataset.gmcSig = frameSig;
            const inkGuard = isDark
              ? `body, body :is(div, p, span, font):not([style*="background-color"]) { color: ${textPrimary} !important; }`
              : "";
            styleEl.textContent =
              `html, body { background-color: ${bgEmail} !important; background-image: none !important; color: ${textPrimary} !important; caret-color: ${textPrimary} !important; }\n` +
              `body :is(div, p, span, font):not([style*="background-color"]) { background-color: transparent !important; }\n` +
              `a { color: ${accent} !important; }\n` +
              inkGuard;
          }
          if (doc.body) {
            if (doc.body.dataset.gmcSettingsBgFixed !== "1") {
              doc.body.dataset.gmcOrigBg = doc.body.style.getPropertyValue("background-color") || "";
              doc.body.dataset.gmcOrigBgPrio = doc.body.style.getPropertyPriority("background-color") || "";
              doc.body.dataset.gmcSettingsBgFixed = "1";
            }
            if (doc.body.dataset.gmcSettingsColorFixed !== "1") {
              doc.body.dataset.gmcOrigColor = doc.body.style.getPropertyValue("color") || "";
              doc.body.dataset.gmcOrigColorPrio = doc.body.style.getPropertyPriority("color") || "";
              doc.body.dataset.gmcSettingsColorFixed = "1";
            }
            if ((doc.body.style.getPropertyValue("background-color") || "").toLowerCase() !== cssHexToRgb(bgEmail)) {
              doc.body.style.setProperty("background-color", bgEmail, "important");
            }
            if ((doc.body.style.getPropertyValue("color") || "").toLowerCase() !== cssHexToRgb(textPrimary)) {
              doc.body.style.setProperty("color", textPrimary, "important");
            }
          }
        } catch (_err) {
          // Cross-origin frame cannot be accessed.
        }
      }
    }
  }

  /* ========================================================================
     7. Popovers, Menus & Search Autocomplete
     ======================================================================== */

  function syncSearchAutocompleteIcons() {
    for (const box of document.querySelectorAll('header[role="banner"] form[role="search"], .gstl_50, .gssb_c')) {
      for (const ctrl of box.querySelectorAll('button, [role="button"], [role="option"]')) {
        if (ctrl.closest(".ZF-zT, .b2P, [role='dialog']")) {
          continue;
        }
        const ctrlState = `${ctrl.getAttribute("aria-expanded") || ""}|${ctrl.getAttribute("aria-selected") || ""}|${ctrl.className}`;
        syncButtonGraphicLayer(ctrl, TOOLBAR_ICON_CFG, ctrlState);
        syncElementSpritePolarity(ctrl, ctrlState);
        syncSpriteHosts(ctrl, TB_SPRITE_HOST_SEL, ctrlState);
      }
      for (const row of box.querySelectorAll('[role="option"], tr.gssb_a, td.gssb_a, .gssb_e tr')) {
        if (row.closest(".ZF-zT, .b2P, [role='dialog']")) {
          continue;
        }
        const rowState = `${row.getAttribute("aria-selected") || ""}|${row.className}`;
        for (const leaf of row.querySelectorAll("img, span, div, td, i")) {
          if (
            leaf.querySelector("svg") ||
            (leaf.tagName !== "IMG" && (leaf.children.length > 0 || (leaf.textContent || "").trim() !== ""))
          ) {
            continue;
          }
          const rect = leaf.getBoundingClientRect();
          const maxW = leaf.tagName === "TD" ? 56 : 28;
          const maxH = leaf.tagName === "TD" ? 44 : 28;
          if (rect.width >= 10 && rect.width <= maxW && rect.height >= 10 && rect.height <= maxH) {
            if (tagGraphicLayer(leaf, "data-gmc-menu-icon")) {
              syncElementSpritePolarity(leaf, rowState);
            }
          }
        }
      }
    }
  }

  function markPopoverElement(el) {
    const elCs = el ? globalScope.getComputedStyle(el) : null;
    const elRect = el ? el.getBoundingClientRect() : null;
    if (
      !el ||
      el.id === "gmc-settings-modal-host" ||
      el.classList.contains("aAU") ||
      el.classList.contains("Hd") ||
      el.matches('header, nav, form[role="search"], [role="banner"], [role="main"], [role="navigation"], [role="alert"], [role="status"], .b8, .UC, .vh, .ya') ||
      el.querySelector('[role="main"], [role="navigation"], [role="banner"], .aoP, .nH.Hd') ||
      !isStyleVisible(elCs) ||
      !elRect ||
      elRect.width <= 0 ||
      elRect.height < 12
    ) {
      if (el && el.removeAttribute) {
        el.removeAttribute("data-gmc-popover");
        el.removeAttribute("data-gmc-popover-host");
      }
      return;
    }
    if (
      el.closest('form[role="search"]') &&
      !el.matches('.ZF-zT, .b2P, [role="dialog"]') &&
      !el.querySelector('.ZF-zT, .b2P, [role="dialog"]')
    ) {
      return;
    }

    const innerCard = el.matches('.ZF-zT, .b2P, .Kj-JD, .J-M, [role="menu"], [role="dialog"]')
      ? null
      : el.querySelector('.ZF-zT, .b2P, .Kj-JD, .J-M, [role="menu"], [role="dialog"]:not(.nH.Hd):not(:has(.aoP))');
    if (innerCard && !innerCard.querySelector(".aoP, .nH.Hd")) {
      el.removeAttribute("data-gmc-popover");
      if (!el.matches('.nH, .aAU, [role="main"], [role="listitem"], header, header *, nav, form[role="search"], form[role="search"] *, .M9, .aoP')) {
        el.setAttribute("data-gmc-popover-host", "true");
      }
      let mid = innerCard.parentElement;
      while (mid && mid !== el && mid !== document.body) {
        if (
          !mid.matches('.J-M, [role="menu"], .ZF-zT, .b2P, .Kj-JD, [role="dialog"], .nH, .aAU, [role="main"], [role="listitem"], header, header *, nav, form[role="search"], form[role="search"] *, .M9, .aoP') &&
          !mid.querySelector('[role="main"], [role="navigation"], [role="banner"], .aoP, .nH.Hd')
        ) {
          mid.removeAttribute("data-gmc-popover");
          mid.setAttribute("data-gmc-popover-host", "true");
        }
        mid = mid.parentElement;
      }
      markPopoverElement(innerCard);
      return;
    }

    el.removeAttribute("data-gmc-popover-host");
    el.setAttribute("data-gmc-popover", "true");

    // Strip opaque backgrounds from up to 3 direct portal wrapper ancestors without touching layout containers.
    let outerHost = el.parentElement;
    for (let depth = 0; depth < 3 && outerHost && outerHost !== document.body && outerHost !== document.documentElement; depth += 1) {
      if (
        outerHost.matches('.nH, .aAU, [role="main"], [role="listitem"], header, header *, nav, form[role="search"], form[role="search"] *, .M9, .aoP, .ZF-zT, .ZZ, .w-Pv, span') ||
        outerHost.querySelector('[role="main"], [role="navigation"], [role="banner"], .aoP, .nH.Hd')
      ) {
        break;
      }
      outerHost.removeAttribute("data-gmc-popover");
      outerHost.setAttribute("data-gmc-popover-host", "true");
      outerHost = outerHost.parentElement;
    }

    for (const cb of el.querySelectorAll('[role="checkbox"], [role="radio"], .T-Jo')) {
      syncButtonGraphicLayer(cb, CHECK_ICON_CFG, `${cb.getAttribute("aria-checked") || ""}|${cb.className}`);
    }

    for (const btn of el.querySelectorAll('[role="listbox"], [role="combobox"], button, [role="button"], .T-I')) {
      if (btn.closest('[role="menu"], .J-M')) {
        continue;
      }
      const btnSig = `${btn.getAttribute("aria-expanded") || ""}|${btn.className}`;
      syncButtonGraphicLayer(btn, TOOLBAR_ICON_CFG, btnSig);
      syncElementSpritePolarity(btn, btnSig);
      syncSpriteHosts(btn, TB_SPRITE_HOST_SEL, btnSig);
    }

    for (const item of el.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], .J-N')) {
      if (item.closest(".ZF-zT, .b2P, .Kj-JD, [role='dialog']")) {
        continue;
      }
      const itemState = `${item.getAttribute("aria-checked") || ""}|${item.getAttribute("aria-selected") || ""}|${item.className}`;
      syncButtonGraphicLayer(item, TOOLBAR_ICON_CFG, itemState);
      syncSpriteHosts(item, TB_SPRITE_HOST_SEL, itemState);

      const itemSig = `${itemState}|${item.childElementCount}`;
      if (item.dataset.gmcMenuSig === itemSig) {
        syncSpriteHosts(
          item,
          '[data-gmc-menu-icon="self"], [data-gmc-menu-icon="before"], [data-gmc-menu-icon="after"], [data-gmc-menu-icon="img"]',
          itemSig
        );
        continue;
      }
      item.dataset.gmcMenuSig = itemSig;
      item.removeAttribute("data-gmc-menu-icon");
      for (const prev of item.querySelectorAll("[data-gmc-menu-icon]")) {
        prev.removeAttribute("data-gmc-menu-icon");
        prev.removeAttribute("data-gmc-dark-sprite");
        prev.removeAttribute("data-gmc-light-sprite");
        delete prev.dataset.gmcSpriteSig;
      }
      for (const svg of item.querySelectorAll("svg")) {
        svg.setAttribute("data-gmc-menu-icon", "svg");
      }
      const itemBeforeCs = globalScope.getComputedStyle(item, "::before");
      if (isStyleVisible(itemBeforeCs, true) && hasCssGraphic(itemBeforeCs, true)) {
        item.setAttribute("data-gmc-menu-icon", "before");
        syncElementSpritePolarity(item, itemSig);
        continue;
      }
      const itemAfterCs = globalScope.getComputedStyle(item, "::after");
      if (isStyleVisible(itemAfterCs, true) && hasCssGraphic(itemAfterCs, true)) {
        item.setAttribute("data-gmc-menu-icon", "after");
        syncElementSpritePolarity(item, itemSig);
        continue;
      }
      for (const leaf of item.querySelectorAll("img, span, div")) {
        if (
          leaf.closest(".ita-kd-img, .ita-kd-icon, .ita-kd-icon-span, .ita-kd-arrow, .ita-kd-checkbox") ||
          leaf.querySelector("svg") ||
          (leaf.tagName !== "IMG" && (leaf.children.length > 0 || (leaf.textContent || "").trim() !== ""))
        ) {
          continue;
        }
        const rect = leaf.getBoundingClientRect();
        if (rect.width > 0 && rect.width <= 28 && rect.height > 0 && rect.height <= 28) {
          if (tagGraphicLayer(leaf, "data-gmc-menu-icon")) {
            syncElementSpritePolarity(leaf, itemSig);
          }
        }
      }
    }
  }

  function syncDynamicPopovers() {
    if (!document.body) {
      return;
    }
    for (const existing of document.querySelectorAll('[data-gmc-popover="true"]')) {
      const ecs = globalScope.getComputedStyle(existing);
      const erect = existing.getBoundingClientRect();
      if (!isStyleVisible(ecs) || erect.width <= 0 || erect.height < 12) {
        existing.removeAttribute("data-gmc-popover");
      }
    }
    for (const expanded of document.querySelectorAll('[aria-expanded="true"][aria-controls], [aria-expanded="true"][aria-owns]')) {
      const targetIds = `${expanded.getAttribute("aria-controls") || ""} ${expanded.getAttribute("aria-owns") || ""}`.trim().split(/\s+/);
      for (const id of targetIds) {
        if (!id) {
          continue;
        }
        const target = document.getElementById(id);
        if (target) {
          markPopoverElement(target);
        }
      }
    }

    for (const el of document.body.children) {
      if (
        el.id === "gmc-settings-modal-host" ||
        el.tagName === "SCRIPT" ||
        el.tagName === "STYLE" ||
        el.tagName === "LINK" ||
        el.classList.contains("aAU") ||
        el.classList.contains("Hd") ||
        el.matches('header, nav, form[role="search"], [role="banner"], [role="main"], [role="navigation"]') ||
        el.querySelector('[role="main"], [role="navigation"], [role="banner"], .aoP, .nH.Hd')
      ) {
        continue;
      }
      const cs = globalScope.getComputedStyle(el);
      if (!cs || cs.display === "none" || cs.visibility === "hidden") {
        continue;
      }
      const role = el.getAttribute("role");
      const hasPopupContent =
        role === "dialog" ||
        role === "menu" ||
        role === "listbox" ||
        el.querySelector(
          '[role="dialog"], [role="menu"], [role="listbox"], [role="option"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'
        ) !== null;
      const isFloatingOverlay =
        (cs.position === "fixed" || cs.position === "absolute") &&
        Number(cs.zIndex) >= 100 &&
        el.querySelector("input, button, [role='button'], [role='checkbox'], [role='radio']") !== null &&
        el.querySelector("iframe") === null;

      if (hasPopupContent || isFloatingOverlay) {
        markPopoverElement(el);
      }
    }

    for (const dialogPopup of document.querySelectorAll('.ZF-zT, .b2P, .Kj-JD, .J-M, .a5q, .ita-kd-dropdown-menu, [role="menu"], [role="dialog"]:not(.nH.Hd):not(:has(.aoP))')) {
      const pcs = globalScope.getComputedStyle(dialogPopup);
      if (pcs && pcs.display !== "none" && pcs.visibility !== "hidden") {
        markPopoverElement(dialogPopup);
      }
    }
    syncSearchAutocompleteIcons();
    for (const host of document.querySelectorAll('[data-gmc-popover-host="true"]')) {
      if (!host.querySelector(POPOVER_ALIVE_SEL)) {
        host.removeAttribute("data-gmc-popover-host");
      }
    }
  }

  /* ========================================================================
     8. Orchestration, MutationObserver & Storage Lifecycle
     ======================================================================== */

  function isOnlyExtensionNode(nodes) {
    if (!nodes || nodes.length === 0) {
      return false;
    }
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      if (!n) {
        return false;
      }
      if (EXTENSION_NODE_IDS.has(n.id)) {
        continue;
      }
      if (!n.classList) {
        return false;
      }
      let isExtClass = false;
      for (let j = 0; j < EXTENSION_GLYPH_CLASSES.length; j += 1) {
        if (n.classList.contains(EXTENSION_GLYPH_CLASSES[j])) {
          isExtClass = true;
          break;
        }
      }
      if (!isExtClass) {
        return false;
      }
    }
    return true;
  }

  function syncAllUiHooks() {
    footerSyncTimer = null;
    syncHeaderButton();
    syncHeaderLogo();
    syncFavicon(false);
    if (!currentSettings.enabled) {
      syncCollapsedNavState();
      return;
    }
    syncActiveSidebarItem();
    syncCollapsedNavState();
    syncComposeButtonGeometry();
    syncRowControls();
    syncToolbarIcons();
    syncSettingsEditors();
    detectNativeIconPolarity();
    syncFooterElements();
    syncSearchChips();
    syncDynamicPopovers();
    syncCompanionIcons();
    syncComposeIcons();
    syncThreadActionIcons();
  }

  function scheduleFooterSync() {
    if (!currentSettings.enabled || footerSyncTimer) {
      return;
    }
    footerSyncTimer = setTimeout(() => {
      globalScope.requestAnimationFrame(syncAllUiHooks);
    }, 100);
  }

  function initFooterObserver() {
    let fastSyncRaf = null;
    let fastSyncFlags = { compose: false, nav: false, rowToolbar: false, companion: false, popover: false };

    const scheduleFastSync = () => {
      if (fastSyncRaf) {
        return;
      }
      fastSyncRaf = globalScope.requestAnimationFrame(() => {
        fastSyncRaf = null;
        if (!currentSettings.enabled) {
          fastSyncFlags = { compose: false, nav: false, rowToolbar: false, companion: false, popover: false };
          return;
        }
        const run = fastSyncFlags;
        fastSyncFlags = { compose: false, nav: false, rowToolbar: false, companion: false, popover: false };
        if (run.compose) {
          syncComposeIcons();
          syncThreadActionIcons();
        }
        if (run.nav) {
          syncCollapsedNavState();
          syncComposeButtonGeometry();
          syncNavFolderIcons();
        }
        if (run.rowToolbar) {
          syncRowControls();
          syncToolbarIcons();
          detectNativeIconPolarity();
        }
        if (run.companion) {
          syncCompanionIcons();
        }
        if (run.popover) {
          syncDynamicPopovers();
        }
      });
    };

    const startObserve = () => {
      syncAllUiHooks();
      scheduleFooterSync();
      if (!document.body) {
        return;
      }

      const observer = new MutationObserver((mutations) => {
        if (!currentSettings.enabled) {
          const header = document.querySelector('header[role="banner"]');
          if (header && !document.getElementById("gmc-header-btn")) {
            syncHeaderButton();
          }
          return;
        }
        let hasRelevantMutation = false;
        for (const m of mutations) {
          if (m.type === "childList") {
            const addedOnlyExt = m.addedNodes.length === 0 || isOnlyExtensionNode(m.addedNodes);
            const removedOnlyExt = m.removedNodes.length === 0 || isOnlyExtensionNode(m.removedNodes);
            if (addedOnlyExt && removedOnlyExt) {
              continue;
            }
            hasRelevantMutation = true;
            for (const added of m.addedNodes) {
              if (!added || added.nodeType !== 1) {
                continue;
              }
              if (
                added.matches('.G-atb, .aeH, .G-Ni, .T-I, .T-Jo, .oZ-jc, .pG, tr.zA, .Wg, .ae4, [role="main"], .v, .r4, .alO, .fY, .fT, .J-Z, iframe') ||
                (added.querySelector && added.querySelector('.G-atb, .G-Ni, .T-I, .T-Jo, .oZ-jc, .pG, .Wg, .v, .r4, .alO, .J-Z, iframe'))
              ) {
                resetIconMissTracking(added);
                fastSyncFlags.rowToolbar = true;
              }
              if (
                !fastSyncFlags.compose &&
                (added.matches(".nH.Hd, [role='dialog'], .M9, .aoP, .ip, .aX, .J-Z, .btC, .dL, .iY, .if, .h7, .ha, .acZ, .ade, .amn") ||
                  (added.querySelector && added.querySelector(".nH.Hd, .M9, .aoP, .aX, .J-Z, .btC, .h7, .ha, .acZ, .ade, .amn")))
              ) {
                fastSyncFlags.compose = true;
              }
              if (
                !fastSyncFlags.nav &&
                (added.matches('.aim, .TO, .TN, .qj, .qr, .byl, div[role="navigation"], .aeN') ||
                  (added.querySelector && added.querySelector('.aim, .TO, .TN, .qj, .qr')))
              ) {
                fastSyncFlags.nav = true;
              }
              if (
                !fastSyncFlags.companion &&
                (added.matches('[role="complementary"], .bAw, .brC-aT5-aOt-Jw, .bse-bvF-I, .brC-dA-I, .aT5-aOt-I') ||
                  (added.querySelector && added.querySelector('[role="complementary"], .bAw, .brC-aT5-aOt-Jw, .bse-bvF-I, .brC-dA-I')))
              ) {
                fastSyncFlags.companion = true;
              }
              if (
                !fastSyncFlags.popover &&
                (added.matches('.ZF-zT, .b2P, .Kj-JD, .J-M, .J-N, [role="menu"], [role="menuitem"], [role="listbox"], [role="option"], [role="dialog"]:not(.nH.Hd), .gstl_50, .gssb_c, .gssb_e, .gssb_m, .gssb_a') ||
                  added.closest('form[role="search"]') ||
                  (added.querySelector && added.querySelector('.ZF-zT, .b2P, .Kj-JD, .J-M, .J-N, [role="menu"], [role="menuitem"], [role="listbox"], [role="option"], .gstl_50, .gssb_c, .gssb_e, .gssb_m, .gssb_a')))
              ) {
                fastSyncFlags.popover = true;
              }
            }
          } else if (m.target && m.target.nodeType === 1) {
            const target = m.target;
            if (
              EXTENSION_NODE_IDS.has(target.id) ||
              (typeof target.closest === "function" &&
                (target.closest("#gmc-settings-modal-host") || target.closest('[contenteditable="true"], [role="textbox"]')))
            ) {
              continue;
            }
            const attr = m.attributeName;
            if (attr && attr.startsWith("data-gmc-")) {
              continue;
            }
            if (attr === "style" || attr === "hidden" || attr === "aria-hidden") {
              if (getClassStr(target).includes("gmc-")) {
                continue;
              }
              if (target.matches('.qj, .qr') && target.closest('div[role="navigation"]')) {
                hasRelevantMutation = true;
                fastSyncFlags.nav = true;
              } else if (
                target.closest(ROW_TB_CONTAINER_SEL) ||
                (target.matches('.bkK .nH, .aeF, .aeJ, div[role="main"], [role="main"]') && target.querySelector('.aeH, .G-atb, [gh="tm"], .b8.UC, .vh, .ya'))
              ) {
                hasRelevantMutation = true;
                fastSyncFlags.rowToolbar = true;
                fastSyncFlags.popover = true;
              } else if (target.closest(COMPANION_CONTAINER_SEL)) {
                hasRelevantMutation = true;
                fastSyncFlags.companion = true;
              } else if (target.closest(POPOVER_CONTAINER_SEL)) {
                hasRelevantMutation = true;
                fastSyncFlags.popover = true;
              }
              continue;
            }
            let attrRelevant = false;
            if (attr === "class" && target.matches('.aeN, div[role="navigation"], .bhZ, .bym, .aim, .TO, .TN, .qj, .qr')) {
              fastSyncFlags.nav = true;
              attrRelevant = true;
            }
            if (
              attr === "aria-checked" ||
              attr === "aria-expanded" ||
              (attr === "class" &&
                (target.matches('.T-Jo, .oZ-jc, .T-Jo-auh, .pG, .T-KT, .T-I, .G-Ni, .G-atb, .aeH, [gh="tm"], [gh="mtb"], .b8, .vh, .ya, .Wg, .Wm, .Wl') ||
                  (target.matches('.bkK .nH, .aeF, .aeJ, div[role="main"], [role="main"]') && Boolean(target.querySelector('.aeH, .G-atb, [gh="tm"], .b8.UC, .vh, .ya')))))
            ) {
              fastSyncFlags.rowToolbar = true;
              attrRelevant = true;
            }
            if (attr === "class" && target.closest(".btC, .aDh, .aX, .J-Z, .Hy, .Hm, .aYF")) {
              fastSyncFlags.compose = true;
              attrRelevant = true;
            }
            if (target.closest(COMPANION_CONTAINER_SEL)) {
              fastSyncFlags.companion = true;
              attrRelevant = true;
            }
            if (target.closest(POPOVER_CONTAINER_SEL)) {
              fastSyncFlags.popover = true;
              attrRelevant = true;
            }
            if (!attrRelevant && target.closest('.l2, .aeG, .md, .b2K, .z9, .H-atb, .b2L, header[role="banner"]')) {
              attrRelevant = true;
            }
            if (attrRelevant) {
              hasRelevantMutation = true;
            }
          }
        }
        if (fastSyncFlags.compose || fastSyncFlags.nav || fastSyncFlags.rowToolbar || fastSyncFlags.companion || fastSyncFlags.popover) {
          scheduleFastSync();
        }
        if (hasRelevantMutation) {
          scheduleFooterSync();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "style", "hidden", "aria-hidden", "aria-checked", "aria-expanded", "aria-selected"]
      });

      let clickSyncRaf = null;
      let clickSyncTimer = null;
      document.body.addEventListener("click", (event) => {
        if (!currentSettings.enabled) {
          return;
        }
        const target = event.target;
        if (target && typeof target.closest === "function" && target.closest("#gmc-settings-modal-host")) {
          return;
        }
        if (!clickSyncRaf) {
          clickSyncRaf = globalScope.requestAnimationFrame(() => {
            clickSyncRaf = null;
            if (!currentSettings.enabled) {
              return;
            }
            syncActiveSidebarItem();
            syncCollapsedNavState();
            syncRowControls();
            syncToolbarIcons();
            syncDynamicPopovers();
            syncSearchChips();
            syncCompanionIcons();
            syncComposeIcons();
            syncThreadActionIcons();
          });
        }
        if (clickSyncTimer) {
          clearTimeout(clickSyncTimer);
        }
        clickSyncTimer = setTimeout(() => {
          clickSyncTimer = null;
          if (!currentSettings.enabled) {
            return;
          }
          syncCollapsedNavState();
          syncNavFolderIcons();
          syncRowControls();
          syncToolbarIcons();
          syncDynamicPopovers();
          syncCompanionIcons();
          syncComposeIcons();
          syncThreadActionIcons();
        }, 50);
      }, true);

      document.body.addEventListener("focusin", (event) => {
        if (!currentSettings.enabled) {
          return;
        }
        const target = event.target;
        if (target && typeof target.closest === "function" && target.closest('form[role="search"]')) {
          globalScope.requestAnimationFrame(() => {
            if (currentSettings.enabled) {
              syncDynamicPopovers();
            }
          });
        }
      }, true);

      let hoverSyncRaf = null;
      let pendingHoverRow = null;
      let lastHoveredRow = null;
      let pendingHoverCompose = false;
      let pendingHoverThread = false;
      document.body.addEventListener("mouseover", (event) => {
        if (!currentSettings.enabled) {
          return;
        }
        const target = event.target;
        if (!target || typeof target.closest !== "function") {
          return;
        }
        const row = target.closest("tr.zA");
        if (row) {
          if (row === lastHoveredRow) {
            return;
          }
          lastHoveredRow = row;
          pendingHoverRow = row;
        } else {
          lastHoveredRow = null;
          if (target.closest(".Hy, .Hm, .aYF, .btC, .aDh, .aX, .J-Z")) {
            pendingHoverCompose = true;
          } else if (target.closest(".ha, .ade, .iH, .acZ, .gH, .gK, .amn")) {
            pendingHoverThread = true;
          } else {
            return;
          }
        }
        if (!hoverSyncRaf) {
          hoverSyncRaf = globalScope.requestAnimationFrame(() => {
            hoverSyncRaf = null;
            const runRow = pendingHoverRow;
            const runComp = pendingHoverCompose;
            const runThr = pendingHoverThread;
            pendingHoverRow = null;
            pendingHoverCompose = false;
            pendingHoverThread = false;
            if (!currentSettings.enabled) {
              return;
            }
            if (runRow && runRow.isConnected) {
              for (const act of runRow.querySelectorAll(".bqY .bqX")) {
                syncRowActionButton(act, true);
              }
            }
            if (runComp) {
              syncComposeIcons();
            }
            if (runThr) {
              syncThreadActionIcons();
            }
          });
        }
      }, { passive: true });
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startObserve, { once: true });
    } else {
      startObserve();
    }

    globalScope.addEventListener("load", () => {
      for (const el of document.querySelectorAll(RESET_SYNC_SEL)) {
        for (const attr of RESET_SYNC_ATTRS) {
          el.removeAttribute(attr);
        }
      }
      resetIconMissTracking();
      syncAllUiHooks();
      scheduleFooterSync();
    }, { once: true });

    if (document.head) {
      let headSyncRaf = null;
      const scheduleHeadSync = () => {
        if (headSyncRaf) {
          return;
        }
        headSyncRaf = globalScope.requestAnimationFrame(() => {
          headSyncRaf = null;
          if (!currentSettings.enabled) {
            return;
          }
          resetIconMissTracking();
          syncAllUiHooks();
        });
      };
      const headObserver = new MutationObserver((mutations) => {
        if (!currentSettings.enabled) {
          return;
        }
        let hasStyleUpdate = false;
        for (const m of mutations) {
          for (const added of m.addedNodes) {
            if (!added || added.nodeType !== 1 || (added.id && added.id.startsWith("gmc-"))) {
              continue;
            }
            if (added.tagName === "STYLE" || (added.tagName === "LINK" && (added.rel || "").toLowerCase().includes("stylesheet"))) {
              hasStyleUpdate = true;
              if (added.tagName === "LINK") {
                added.addEventListener("load", scheduleHeadSync, { once: true });
              }
            }
          }
        }
        if (hasStyleUpdate) {
          scheduleHeadSync();
        }
      });
      headObserver.observe(document.head, { childList: true });
    }

    const handleRouteSync = () => {
      syncActiveSidebarItem();
      if (currentSettings.enabled) {
        resetIconMissTracking();
        scheduleFooterSync();
      }
    };
    globalScope.addEventListener("hashchange", handleRouteSync);
    globalScope.addEventListener("popstate", handleRouteSync);
  }

  function readCachedSettings() {
    try {
      const raw = globalScope.localStorage.getItem(LOCAL_CACHE_KEY);
      return raw ? GMC.sanitizeSettings(JSON.parse(raw)) : null;
    } catch (_err) {
      return null;
    }
  }

  function writeCachedSettings(settings) {
    try {
      // Omit saved customThemes from page localStorage: unnecessary for FOUC prevention and keeps theme names private.
      const cacheEntry = settings && typeof settings === "object" ? { ...settings, customThemes: [] } : settings;
      globalScope.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(cacheEntry));
    } catch (_err) {
      // Ignore storage quota or sandbox restrictions on page localStorage.
    }
  }

  function pauseForcedPositions() {
    for (const host of document.querySelectorAll('[data-gmc-pos-forced="1"]')) {
      host.style.removeProperty("position");
      host.dataset.gmcPosForced = "paused";
    }
  }

  function resumeForcedPositions() {
    for (const host of document.querySelectorAll('[data-gmc-pos-forced="paused"]')) {
      host.style.position = "relative";
      host.dataset.gmcPosForced = "1";
    }
  }

  function setRootAttr(root, name, val) {
    if (appliedRootAttrs[name] !== val) {
      appliedRootAttrs[name] = val;
      root.setAttribute(name, val);
    }
  }

  function removeRootAttr(root, name) {
    if (name in appliedRootAttrs || root.hasAttribute(name)) {
      delete appliedRootAttrs[name];
      root.removeAttribute(name);
    }
  }

  function setRootVar(root, prop, val) {
    if (appliedRootVars[prop] !== val) {
      appliedRootVars[prop] = val;
      root.style.setProperty(prop, val);
    }
  }

  function parseCountDigits(raw) {
    const digits = String(raw || "").replace(/[^\d]/g, "");
    if (!digits) {
      return 0;
    }
    const count = parseInt(digits, 10);
    return Number.isFinite(count) && count > 0 ? count : 0;
  }

  function parseUnreadCount() {
    // Prefer Gmail's Inbox nav badge when mounted so email subjects with "(2026)" do not trigger false counts.
    const inboxRow = document.querySelector(".aHS-bnt");
    if (inboxRow) {
      const bsu = inboxRow.querySelector(".bsU");
      if (bsu) {
        return parseCountDigits(bsu.textContent);
      }
      const inboxLink = inboxRow.querySelector("a[aria-label]");
      const aria = inboxLink ? String(inboxLink.getAttribute("aria-label") || "") : "";
      const ariaMatch = aria.match(/(\d[\d.,\s\u00a0]*)\s*(?:unread|non\s+lu|no\s+le[ií]d|ungelesen|não\s+lid|non\s+lett)/i);
      if (ariaMatch) {
        return parseCountDigits(ariaMatch[1]);
      }
      return 0;
    }

    const title = String(document.title || "");
    const folderMatch =
      title.match(/^[^\s()]+(?:\s+[^\s()]+)?\s*\(([0-9][0-9.,\s\u00a0]*)\)\s*(?:[-\u2013\u2014]|$)/) ||
      title.match(/^\(([0-9][0-9.,\s\u00a0]*)\)\s+/);
    return folderMatch ? parseCountDigits(folderMatch[1]) : 0;
  }

  function isIconLinkNode(el) {
    if (!el || el.nodeName !== "LINK") {
      return false;
    }
    if (el.id === "gmc-custom-favicon") {
      return true;
    }
    const rel = String(el.getAttribute("rel") || "").trim().toLowerCase();
    return rel ? rel.split(/\s+/).includes("icon") : false;
  }

  function hasDriftedFaviconLinks(head, customLink, dataUrl) {
    if (!customLink || !head.contains(customLink) || head.lastElementChild !== customLink) {
      return true;
    }
    if (
      customLink.getAttribute("href") !== dataUrl ||
      customLink.getAttribute("rel") !== "icon" ||
      customLink.getAttribute("type") !== "image/svg+xml" ||
      customLink.getAttribute("sizes") !== "any"
    ) {
      return true;
    }
    for (const link of head.querySelectorAll('link[rel~="icon" i]')) {
      if (link.id === "gmc-custom-favicon") {
        continue;
      }
      if (
        link.getAttribute("href") !== dataUrl ||
        link.getAttribute("type") !== "image/svg+xml" ||
        link.getAttribute("sizes") !== "any"
      ) {
        return true;
      }
    }
    return false;
  }

  function restoreNativeFavicons() {
    if (faviconSyncTimer !== null) {
      clearTimeout(faviconSyncTimer);
      faviconSyncTimer = null;
    }
    lastFaviconDataUrl = "";
    const head = document.head;
    if (!head) {
      return;
    }
    isApplyingFavicon = true;
    try {
      const customLink = document.getElementById("gmc-custom-favicon");
      if (customLink) {
        customLink.remove();
      }
      for (const link of head.querySelectorAll('link[data-gmc-orig-href]')) {
        const origHref = link.getAttribute("data-gmc-orig-href");
        const origType = link.getAttribute("data-gmc-orig-type");
        const origSizes = link.getAttribute("data-gmc-orig-sizes");
        if (origHref !== null && link.getAttribute("href") !== origHref) {
          link.setAttribute("href", origHref);
        }
        if (origType !== null) {
          if (origType) {
            if (link.getAttribute("type") !== origType) {
              link.setAttribute("type", origType);
            }
          } else {
            link.removeAttribute("type");
          }
        }
        if (origSizes !== null) {
          if (origSizes) {
            if (link.getAttribute("sizes") !== origSizes) {
              link.setAttribute("sizes", origSizes);
            }
          } else {
            link.removeAttribute("sizes");
          }
        }
        link.removeAttribute("data-gmc-orig-href");
        link.removeAttribute("data-gmc-orig-type");
        link.removeAttribute("data-gmc-orig-sizes");
        link.removeAttribute("data-gmc-last-href");
      }
    } finally {
      if (faviconObserver) {
        faviconObserver.takeRecords();
      }
      isApplyingFavicon = false;
    }
  }

  function syncFavicon(force = false) {
    if (faviconSyncTimer !== null) {
      clearTimeout(faviconSyncTimer);
      faviconSyncTimer = null;
    }
    const head = document.head;
    if (!head) {
      return;
    }
    const s = currentSettings || GMC.DEFAULT_SETTINGS;
    const active = s.enabled && s.faviconStyle && s.faviconStyle !== "default";
    if (!active) {
      if (lastFaviconSig !== "native" || document.getElementById("gmc-custom-favicon")) {
        lastFaviconSig = "native";
        restoreNativeFavicons();
      }
      return;
    }

    const unreadCount = parseUnreadCount();
    const palette = GMC.resolveFaviconPalette(s);
    const badgeColors = GMC.resolveFaviconBadgeColors(s, palette);
    const sig = [
      s.faviconStyle,
      s.faviconIconScale,
      palette.bgSurface,
      palette.accentColor,
      palette.textPrimary,
      palette.textMuted,
      palette.sidebarIconColor,
      palette.lineColor,
      s.faviconBadgeMode,
      s.faviconBadgeScale,
      badgeColors.fill,
      badgeColors.ink,
      unreadCount > 99 ? "99+" : unreadCount
    ].join("|");

    let customLink = document.getElementById("gmc-custom-favicon");
    if (
      !force &&
      sig === lastFaviconSig &&
      lastFaviconDataUrl &&
      !hasDriftedFaviconLinks(head, customLink, lastFaviconDataUrl)
    ) {
      return;
    }
    const dataUrl = GMC.serializeFaviconSvgDataUrl(s, unreadCount);
    if (!dataUrl) {
      return;
    }

    lastFaviconSig = sig;
    lastFaviconDataUrl = dataUrl;
    isApplyingFavicon = true;
    try {
      for (const link of head.querySelectorAll('link[rel~="icon" i]')) {
        if (link.id === "gmc-custom-favicon") {
          continue;
        }
        const curHref = link.getAttribute("href") || "";
        const lastWritten = link.getAttribute("data-gmc-last-href");
        // Track Gmail's latest native favicon URL so restoring Default reflects the current unread state.
        if (!link.hasAttribute("data-gmc-orig-href") || (lastWritten !== null && curHref !== lastWritten)) {
          link.setAttribute("data-gmc-orig-href", curHref);
          const curType = link.getAttribute("type") || "";
          const curSizes = link.getAttribute("sizes") || "";
          if (curType !== "image/svg+xml" || !link.hasAttribute("data-gmc-orig-type")) {
            link.setAttribute("data-gmc-orig-type", curType);
          }
          if (curSizes !== "any" || !link.hasAttribute("data-gmc-orig-sizes")) {
            link.setAttribute("data-gmc-orig-sizes", curSizes);
          }
        }
        if (curHref !== dataUrl) {
          link.setAttribute("href", dataUrl);
        }
        link.setAttribute("data-gmc-last-href", dataUrl);
        if (link.getAttribute("type") !== "image/svg+xml") {
          link.setAttribute("type", "image/svg+xml");
        }
        if (link.getAttribute("sizes") !== "any") {
          link.setAttribute("sizes", "any");
        }
      }

      if (!customLink) {
        customLink = document.createElement("link");
        customLink.id = "gmc-custom-favicon";
      }
      if (customLink.getAttribute("rel") !== "icon") {
        customLink.setAttribute("rel", "icon");
      }
      if (customLink.getAttribute("type") !== "image/svg+xml") {
        customLink.setAttribute("type", "image/svg+xml");
      }
      if (customLink.getAttribute("sizes") !== "any") {
        customLink.setAttribute("sizes", "any");
      }
      if (customLink.getAttribute("href") !== dataUrl) {
        customLink.setAttribute("href", dataUrl);
      }
      if (head.lastElementChild !== customLink) {
        head.appendChild(customLink);
      }
    } finally {
      if (faviconObserver) {
        faviconObserver.takeRecords();
      }
      isApplyingFavicon = false;
    }
  }

  function isIconLinkDrifted(el, dataUrl) {
    if (!el || el.nodeName !== "LINK") {
      return false;
    }
    if (el.getAttribute("href") !== dataUrl) {
      return true;
    }
    if (el.getAttribute("type") !== "image/svg+xml" || el.getAttribute("sizes") !== "any") {
      return true;
    }
    return el.id === "gmc-custom-favicon" && el.getAttribute("rel") !== "icon";
  }

  function syncFaviconImmediate(force = false) {
    const now = Date.now();
    if (now - faviconBurstWindowStart > 200) {
      faviconBurstWindowStart = now;
      faviconBurstCount = 0;
    }
    faviconBurstCount += 1;
    // Sync synchronously in the MutationObserver microtask so Firefox never paints Gmail's default icon.
    // Guard against rapid fight-loops by deferring briefly after bursts.
    if (faviconBurstCount <= 6) {
      syncFavicon(force);
      return;
    }
    scheduleFaviconSync(force);
  }

  function scheduleFaviconSync(force = false) {
    if (faviconSyncTimer !== null) {
      clearTimeout(faviconSyncTimer);
    }
    faviconSyncTimer = setTimeout(() => {
      faviconSyncTimer = null;
      syncFavicon(force);
    }, 30);
  }

  function initFaviconObserver() {
    if (faviconObserver || typeof MutationObserver === "undefined") {
      return;
    }
    const startObserve = () => {
      if (faviconObserver || !document.head) {
        return;
      }
      if (faviconHeadWaitObserver) {
        faviconHeadWaitObserver.disconnect();
        faviconHeadWaitObserver = null;
      }
      faviconObserver = new MutationObserver((mutations) => {
        if (isApplyingFavicon) {
          return;
        }
        const s = currentSettings || GMC.DEFAULT_SETTINGS;
        if (!s.enabled || !s.faviconStyle || s.faviconStyle === "default") {
          return;
        }
        for (const m of mutations) {
          const t = m.target;
          if (t && (t.nodeName === "TITLE" || (t.parentElement && t.parentElement.nodeName === "TITLE"))) {
            syncFaviconImmediate(false);
            return;
          }
          // Watch #gmc-custom-favicon too in case Gmail mutates the last icon link directly.
          if (m.type === "attributes" && isIconLinkNode(t)) {
            if (isIconLinkDrifted(t, lastFaviconDataUrl)) {
              syncFaviconImmediate(true);
              return;
            }
          }
          if (m.type === "childList") {
            for (const node of m.addedNodes) {
              if (node && (node.nodeName === "TITLE" || isIconLinkNode(node))) {
                syncFaviconImmediate(node.nodeName !== "TITLE");
                return;
              }
            }
            for (const node of m.removedNodes) {
              if (node && (node.nodeName === "TITLE" || isIconLinkNode(node))) {
                syncFaviconImmediate(true);
                return;
              }
            }
          }
        }
      });
      faviconObserver.observe(document.head, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["href", "rel", "type", "sizes"]
      });
      syncFavicon(false);
    };
    if (document.head) {
      startObserve();
    } else if (document.documentElement) {
      // At document_start, document.head may not exist yet; attach as soon as it is inserted.
      faviconHeadWaitObserver = new MutationObserver(() => {
        if (document.head) {
          startObserve();
        }
      });
      faviconHeadWaitObserver.observe(document.documentElement, { childList: true });
      document.addEventListener("DOMContentLoaded", startObserve, { once: true });
    } else {
      document.addEventListener("DOMContentLoaded", startObserve, { once: true });
    }
    globalScope.addEventListener("load", () => syncFavicon(false));
    globalScope.addEventListener("pageshow", () => syncFavicon(false));
  }

  function applySettingsToRoot(rawSettings, skipSanitize) {
    const root = document.documentElement;
    if (!root) {
      return;
    }

    const settings = skipSanitize ? rawSettings : GMC.sanitizeSettings(rawSettings);
    currentSettings = settings;
    setRootAttr(root, "data-gmc-show-header-btn", settings.showHeaderButton ? "true" : "false");

    if (!settings.enabled) {
      setRootAttr(root, "data-gmc-enabled", "false");
      if (appliedRootEnabled !== false) {
        for (const attrName of ROOT_CLEAR_ATTRS) {
          removeRootAttr(root, attrName);
        }
        root.style.removeProperty("color-scheme");
        for (const prop of Object.keys(appliedRootVars)) {
          root.style.removeProperty(prop);
          delete appliedRootVars[prop];
        }
      }
      const enabledChanged = appliedRootEnabled !== false;
      const logoChanged = enabledChanged || appliedRootLogoId !== "default";
      appliedRootEnabled = false;
      appliedRootLogoId = "default";
      appliedSettingsEditorSig = "";
      if (logoChanged && document.body) {
        syncHeaderLogo();
      }
      syncFavicon(false);
      if (enabledChanged && document.body) {
        pauseForcedPositions();
        syncCollapsedNavState();
        resetSettingsEditors();
        resetUserLabelIcons();
        resetToolbarDividers();
      }
      return;
    }

    const tokens = GMC.computeThemeTokens(settings, true);
    const scheme = tokens.isDark ? "dark" : "light";
    setRootAttr(root, "data-gmc-enabled", "true");
    setRootAttr(root, "data-gmc-header-logo", settings.headerLogo);
    setRootAttr(root, "data-gmc-scheme", scheme);
    setRootAttr(root, "data-gmc-sidebar-scheme", tokens.sidebarIsDark ? "dark" : "light");
    setRootAttr(root, "data-gmc-header-scheme", tokens.headerIsDark ? "dark" : "light");
    setRootAttr(root, "data-gmc-accent-scheme", tokens.accentIsDark ? "dark" : "light");
    setRootAttr(root, "data-gmc-email-mode", settings.emailBodyMode);
    setRootAttr(root, "data-gmc-has-gap", tokens.hasEmailGap ? "true" : "false");
    setRootAttr(root, "data-gmc-sidebar-font-scaled", tokens.hasSidebarFontScale ? "true" : "false");
    setRootAttr(root, "data-gmc-sidebar-icon-scaled", tokens.hasSidebarIconScale ? "true" : "false");
    setRootAttr(root, "data-gmc-sidebar-count-scaled", tokens.hasSidebarCountScale ? "true" : "false");
    setRootAttr(root, "data-gmc-compose-btn-scaled", tokens.hasComposeBtnScale ? "true" : "false");
    setRootAttr(root, "data-gmc-unread-stripe", tokens.hasUnreadStripe ? "true" : "false");
    setRootAttr(root, "data-gmc-unread-dot", tokens.hasUnreadDot ? "true" : "false");
    setRootAttr(root, "data-gmc-unread-time", tokens.unreadTimeMode);
    setRootAttr(root, "data-gmc-unread-border", tokens.hasUnreadBorder ? "true" : "false");

    if (appliedRootVars["__color-scheme"] !== scheme) {
      appliedRootVars["__color-scheme"] = scheme;
      root.style.setProperty("color-scheme", scheme);
    }

    for (const [prop, val] of Object.entries(tokens.vars)) {
      setRootVar(root, prop, val);
    }

    const settingsEditorSig = [
      scheme,
      tokens.vars["--gmc-bg-surface"],
      tokens.vars["--gmc-bg-email"],
      tokens.vars["--gmc-text-primary"],
      tokens.vars["--gmc-accent"]
    ].join("|");
    const settingsEditorChanged = settingsEditorSig !== appliedSettingsEditorSig;
    appliedSettingsEditorSig = settingsEditorSig;

    const enabledChanged = appliedRootEnabled !== true;
    const logoChanged = enabledChanged || appliedRootLogoId !== settings.headerLogo;
    appliedRootEnabled = true;
    appliedRootLogoId = settings.headerLogo;
    if (logoChanged && document.body) {
      syncHeaderLogo();
    }
    syncFavicon(false);
    if (document.body) {
      syncComposeButtonGeometry();
    }
    if (enabledChanged && document.body) {
      resumeForcedPositions();
      syncAllUiHooks();
      scheduleFooterSync();
    } else if (settingsEditorChanged && document.body) {
      syncSettingsEditors();
    }
  }

  function flushPendingSave() {
    if (!pendingSaveSettings) {
      return;
    }
    const clean = pendingSaveSettings;
    pendingSaveSettings = null;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    writeCachedSettings(clean);
    lastLocalSerialized = JSON.stringify(clean);
    browser.storage.local.set({ [GMC.STORAGE_KEY]: clean }).catch(() => {});
  }

  function persistSettings(settings, immediate) {
    const clean = GMC.sanitizeSettings(settings);
    localSaveEpoch += 1;
    applySettingsToRoot(clean, true);

    pendingSaveSettings = clean;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }

    if (immediate) {
      flushPendingSave();
      return;
    }
    saveTimer = setTimeout(flushPendingSave, 80);
  }

  globalScope.addEventListener("pagehide", flushPendingSave);

  // Apply cached settings synchronously at document_start to avoid light-flash FOUC.
  applySettingsToRoot(readCachedSettings() || GMC.DEFAULT_SETTINGS, true);

  async function loadFromStorage() {
    const startEpoch = localSaveEpoch;
    try {
      const result = await browser.storage.local.get(GMC.STORAGE_KEY);
      if (localSaveEpoch !== startEpoch || saveTimer !== null || pendingSaveSettings !== null) {
        return;
      }
      const next = GMC.sanitizeSettings((result && result[GMC.STORAGE_KEY]) || GMC.DEFAULT_SETTINGS);
      writeCachedSettings(next);
      applySettingsToRoot(next, true);
      if (GMC.modal) {
        GMC.modal.sync(next);
      }
    } catch (_err) {
      // Keep cached/default settings if extension storage is temporarily unavailable.
    }
  }

  loadFromStorage();
  initFooterObserver();
  initFaviconObserver();

  if (typeof browser !== "undefined" && browser.storage && browser.storage.onChanged) {
    browser.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local" || !changes[GMC.STORAGE_KEY]) {
        return;
      }
      if (saveTimer !== null || pendingSaveSettings !== null) {
        return;
      }
      const next = GMC.sanitizeSettings(changes[GMC.STORAGE_KEY].newValue || GMC.DEFAULT_SETTINGS);
      if (JSON.stringify(next) === lastLocalSerialized) {
        return;
      }
      writeCachedSettings(next);
      applySettingsToRoot(next, true);
      if (GMC.modal) {
        GMC.modal.sync(next);
      }
    });
  }

  if (typeof browser !== "undefined" && browser.runtime && browser.runtime.onMessage) {
    browser.runtime.onMessage.addListener((message) => {
      if (!message || typeof message !== "object") {
        return undefined;
      }
      if (message.type === "GMC_TOGGLE_MODAL") {
        if (GMC.modal) {
          const opened = GMC.modal.toggle(currentSettings, (nextSettings, immediate) => {
            persistSettings(nextSettings, immediate);
          });
          return Promise.resolve({ ok: true, opened });
        }
        return Promise.resolve({ ok: false });
      }
      return undefined;
    });
  }
})(globalThis);
