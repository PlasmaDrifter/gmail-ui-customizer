(function initGmailCustomizerContent(globalScope) {
  "use strict";

  const GMC = globalScope.GMC;
  if (!GMC) {
    return;
  }

  const LOCAL_CACHE_KEY = "__gmc_cached_settings_v1";
  let currentSettings = GMC.sanitizeSettings(GMC.DEFAULT_SETTINGS);
  let saveTimer = null;
  let pendingSaveSettings = null;
  let lastLocalSerialized = "";
  let footerSyncTimer = null;
  let appliedRootEnabled = null;
  let appliedRootLogoId = null;
  const appliedRootAttrs = Object.create(null);
  const appliedRootVars = Object.create(null);
  const observedNavResizeEls = typeof WeakSet === "function" ? new WeakSet() : null;
  let navResizeObserver = null;
  let navResizeRaf = null;

  function syncFooterElements() {
    footerSyncTimer = null;
    const footers = document.querySelectorAll(".l2, .aeG, .md");
    for (const footer of footers) {
      const structSig = `${footer.getElementsByTagName("*").length}:${(footer.textContent || "").length}`;
      // Hide the horizontal Google One storage quota progress bar track (even inside <a> or pseudo-elements).
      if (footer.dataset.gmcBarHidden !== "1" && footer.dataset.gmcFooterBarScanned !== structSig) {
        footer.dataset.gmcFooterBarScanned = structSig;
        const barNodes = footer.querySelectorAll('[role="progressbar"], progress, div, span');
        for (const el of barNodes) {
          if (
            el.dataset.gmcHideBar === "true" ||
            el.tagName === "BUTTON" ||
            el.getAttribute("role") === "button"
          ) {
            continue;
          }
          if (el.getAttribute("role") === "progressbar" || el.tagName === "PROGRESS") {
            el.setAttribute("data-gmc-hide-bar", "true");
            footer.dataset.gmcBarHidden = "1";
            continue;
          }

          const hasVisualPaint = (styleObj) => {
            if (!styleObj) {
              return false;
            }
            const c = styleObj.backgroundColor;
            const img = styleObj.backgroundImage;
            const hasColor = c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent";
            const hasImage = img && img !== "none";
            const borderTop = parseFloat(styleObj.borderTopWidth) > 0 && styleObj.borderTopColor !== "rgba(0, 0, 0, 0)";
            return hasColor || hasImage || borderTop;
          };

          const checkPseudoBar = (pseudoName, attrName) => {
            const ps = globalScope.getComputedStyle(el, pseudoName);
            if (!ps || ps.display === "none") {
              return;
            }
            const pw = parseFloat(ps.width);
            const ph = parseFloat(ps.height);
            if (
              Number.isFinite(pw) &&
              Number.isFinite(ph) &&
              pw >= 50 &&
              ph >= 2 &&
              ph <= 18 &&
              hasVisualPaint(ps)
            ) {
              el.setAttribute(attrName, "true");
              footer.dataset.gmcBarHidden = "1";
            }
          };

          checkPseudoBar("::before", "data-gmc-hide-before");
          checkPseudoBar("::after", "data-gmc-hide-after");

          if (el.tagName === "A") {
            continue;
          }
          if (el.textContent && el.textContent.trim() !== "") {
            continue;
          }
          if (el.querySelector("a, img, svg, button")) {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width >= 50 && rect.height >= 2 && rect.height <= 18) {
            if (hasVisualPaint(globalScope.getComputedStyle(el))) {
              el.setAttribute("data-gmc-hide-bar", "true");
              footer.dataset.gmcBarHidden = "1";
            }
          }
        }
      }

      if (footer.dataset.gmcIconsDone === "1" || footer.dataset.gmcFooterIconsScanned === structSig) {
        continue;
      }
      footer.dataset.gmcFooterIconsScanned = structSig;

      let foundIcon = false;
      const links = footer.querySelectorAll('a, [role="link"]');
      for (const link of links) {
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

        const candidates = link.querySelectorAll("img, span, div");
        let markedLeaf = false;
        for (const node of candidates) {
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

  function syncSearchChips() {
    const containers = document.querySelectorAll('.bkK > .nH, div[role="main"], [role="region"]');
    for (const container of containers) {
      const candidates = container.querySelectorAll('button, [role="button"], a');
      for (const el of candidates) {
        if (el.dataset.gmcSearchScanned === "1") {
          continue;
        }
        if (
          el.closest(
            '.G-atb, .aeH, .aKh, [role="tablist"], .nH.Hd, .aoP, [role="complementary"], .bAw, .brC-aT5-aOt-Jw, [role="navigation"], [gh="tm"], [gh="mtb"], .a3s, .iY, table[role="grid"], .amn, .aeG, .l2'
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
          if (rect.width === 0 && rect.height === 0 && inSearchBar) {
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

  function syncToolbarIcons() {
    const toolbars = document.querySelectorAll('.aeH, .G-atb, [gh="tm"], [gh="mtb"]');
    const widgetSelector = '.T-I:not(.T-I-atl), [role="button"]:not(.T-I-atl), button:not(.T-I-atl), a[role="button"], .ita-kd-icon-button, .J-Z-I, .a8X';
    syncOutermostBarIcons(
      toolbars,
      widgetSelector,
      TOOLBAR_ICON_CFG,
      (widget) =>
        widget.classList.contains("T-Jo") ||
        widget.classList.contains("oZ-jc") ||
        Boolean(widget.closest(".T-Jo, .oZ-jc"))
    );
  }

  function markPopoverElement(el) {
    if (
      !el ||
      el.id === "gmc-settings-modal-host" ||
      el.classList.contains("aAU") ||
      el.classList.contains("Hd") ||
      el.querySelector('[role="main"], [role="navigation"], [role="banner"], .aoP, .nH.Hd')
    ) {
      return;
    }
    el.setAttribute("data-gmc-popover", "true");

    for (const item of el.querySelectorAll('[role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]')) {
      const itemSig = `${item.getAttribute("aria-checked") || ""}|${item.getAttribute("aria-selected") || ""}|${item.className}|${item.childElementCount}`;
      if (item.dataset.gmcMenuSig === itemSig) {
        continue;
      }
      item.dataset.gmcMenuSig = itemSig;
      item.removeAttribute("data-gmc-menu-icon");
      for (const prev of item.querySelectorAll("[data-gmc-menu-icon]")) {
        prev.removeAttribute("data-gmc-menu-icon");
      }
      for (const svg of item.querySelectorAll("svg")) {
        svg.setAttribute("data-gmc-menu-icon", "svg");
      }
      if (hasCssGraphic(globalScope.getComputedStyle(item, "::before"))) {
        item.setAttribute("data-gmc-menu-icon", "before");
        continue;
      }
      if (hasCssGraphic(globalScope.getComputedStyle(item, "::after"))) {
        item.setAttribute("data-gmc-menu-icon", "after");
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
          tagGraphicLayer(leaf, "data-gmc-menu-icon");
        }
      }
    }
  }

  function syncDynamicPopovers() {
    if (!document.body) {
      return;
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
        el.querySelector('[role="main"], [role="navigation"], [role="banner"], .aoP, .nH.Hd')
      ) {
        continue;
      }
      const cs = globalScope.getComputedStyle(el);
      if (!cs || cs.display === "none" || cs.visibility === "hidden") {
        continue;
      }
      const role = el.getAttribute("role");
      const isRolePopup = role === "dialog" || role === "menu" || role === "listbox";
      const hasPopupContent =
        isRolePopup ||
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
  }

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

  const COMPANION_ICON_CFG = {
    sigAttr: "data-gmc-comp-synced",
    missAttr: "data-gmc-comp-miss-count",
    maxMissCount: 25,
    glyphClass: "gmc-comp-glyph",
    svgAttr: "data-gmc-companion-svg",
    beforeAttr: "data-gmc-companion-before",
    afterAttr: "data-gmc-companion-after",
    beforeMaskedAttr: "data-gmc-companion-before-masked",
    afterMaskedAttr: "data-gmc-companion-after-masked",
    iconAttr: "data-gmc-companion-icon",
    maskedAttr: "data-gmc-companion-masked",
    selfGlyphAttr: "data-gmc-companion-glyph",
    skipChildSelector: '[data-gmc-companion-app="true"], [role="tablist"]',
    requireEmptyTextForSelf: false
  };

  const COMPOSE_HDR_CFG = {
    sigAttr: "data-gmc-compose-hdr-synced",
    missAttr: "data-gmc-compose-hdr-miss",
    glyphClass: "gmc-compose-hdr-glyph",
    svgAttr: "data-gmc-compose-hdr-svg",
    beforeAttr: "data-gmc-compose-hdr-before",
    afterAttr: "data-gmc-compose-hdr-after",
    beforeMaskedAttr: "data-gmc-compose-hdr-before-masked",
    afterMaskedAttr: "data-gmc-compose-hdr-after-masked",
    iconAttr: "data-gmc-compose-hdr-icon",
    maskedAttr: "data-gmc-compose-hdr-masked",
    selfGlyphAttr: "data-gmc-compose-hdr-glyph",
    requireEmptyTextForSelf: true
  };

  const COMPOSE_ICON_CFG = {
    sigAttr: "data-gmc-compose-synced",
    missAttr: "data-gmc-compose-miss",
    glyphClass: "gmc-compose-glyph",
    svgAttr: "data-gmc-compose-svg",
    beforeAttr: "data-gmc-compose-before",
    afterAttr: "data-gmc-compose-after",
    beforeMaskedAttr: "data-gmc-compose-before-masked",
    afterMaskedAttr: "data-gmc-compose-after-masked",
    iconAttr: "data-gmc-compose-icon",
    maskedAttr: "data-gmc-compose-masked",
    selfGlyphAttr: "data-gmc-compose-glyph",
    requireEmptyTextForSelf: true
  };

  const THREAD_ICON_CFG = {
    sigAttr: "data-gmc-thread-synced",
    missAttr: "data-gmc-thread-miss",
    glyphClass: "gmc-thread-glyph",
    svgAttr: "data-gmc-thread-svg",
    beforeAttr: "data-gmc-thread-before",
    afterAttr: "data-gmc-thread-after",
    beforeMaskedAttr: "data-gmc-thread-before-masked",
    afterMaskedAttr: "data-gmc-thread-after-masked",
    iconAttr: "data-gmc-thread-icon",
    maskedAttr: "data-gmc-thread-masked",
    selfGlyphAttr: "data-gmc-thread-glyph",
    requireEmptyTextForSelf: true
  };

  const NAV_ICON_CFG = {
    sigAttr: "data-gmc-nav-synced",
    missAttr: "data-gmc-nav-miss",
    maxMissCount: 12,
    glyphClass: "gmc-nav-glyph",
    svgAttr: "data-gmc-nav-svg",
    beforeAttr: "data-gmc-nav-before",
    afterAttr: "data-gmc-nav-after",
    beforeMaskedAttr: "data-gmc-nav-before-masked",
    afterMaskedAttr: "data-gmc-nav-after-masked",
    iconAttr: "data-gmc-nav-icon-node",
    maskedAttr: "data-gmc-nav-masked",
    selfGlyphAttr: "data-gmc-nav-glyph",
    requireEmptyTextForSelf: true
  };

  const TOOLBAR_ICON_CFG = {
    sigAttr: "data-gmc-tb-synced",
    missAttr: "data-gmc-tb-miss",
    glyphClass: "gmc-tb-glyph",
    svgAttr: "data-gmc-tb-svg",
    beforeAttr: "data-gmc-tb-before",
    afterAttr: "data-gmc-tb-after",
    beforeMaskedAttr: "data-gmc-tb-before-masked",
    afterMaskedAttr: "data-gmc-tb-after-masked",
    iconAttr: "data-gmc-tb-icon-node",
    maskedAttr: "data-gmc-tb-masked",
    selfGlyphAttr: "data-gmc-tb-glyph",
    skipChildSelector: ".T-Jo, .oZ-jc",
    requireVisible: true,
    requireEmptyTextForSelf: true
  };

  const CHECK_ICON_CFG = {
    sigAttr: "data-gmc-check-synced",
    missAttr: "data-gmc-check-miss",
    glyphClass: "gmc-check-glyph",
    svgAttr: "data-gmc-check-svg",
    beforeAttr: "data-gmc-check-before",
    afterAttr: "data-gmc-check-after",
    beforeMaskedAttr: "data-gmc-check-before-masked",
    afterMaskedAttr: "data-gmc-check-after-masked",
    iconAttr: "data-gmc-check-icon-node",
    maskedAttr: "data-gmc-check-masked",
    selfGlyphAttr: "data-gmc-check-glyph",
    preferChildSelector: ".T-Jo-auh",
    requireEmptyTextForSelf: true
  };

  const IMP_ICON_CFG = {
    sigAttr: "data-gmc-imp-synced",
    missAttr: "data-gmc-imp-miss",
    glyphClass: "gmc-imp-glyph",
    svgAttr: "data-gmc-imp-svg",
    beforeAttr: "data-gmc-imp-before",
    afterAttr: "data-gmc-imp-after",
    beforeMaskedAttr: "data-gmc-imp-before-masked",
    afterMaskedAttr: "data-gmc-imp-after-masked",
    iconAttr: "data-gmc-imp-icon-node",
    maskedAttr: "data-gmc-imp-masked",
    selfGlyphAttr: "data-gmc-imp-glyph",
    requireEmptyTextForSelf: true
  };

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

  function getGraphicClearAttrs(cfg) {
    return [
      cfg.svgAttr,
      cfg.beforeAttr,
      cfg.afterAttr,
      cfg.beforeMaskedAttr,
      cfg.afterMaskedAttr,
      cfg.iconAttr,
      cfg.maskedAttr,
      cfg.selfGlyphAttr
    ].filter(Boolean);
  }

  function clearButtonGraphicAttrs(btn, cfg) {
    if (!btn) {
      return;
    }
    for (const attr of getGraphicClearAttrs(cfg)) {
      btn.removeAttribute(attr);
      for (const prev of btn.querySelectorAll(`[${attr}]`)) {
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
    const bgImg = ps.backgroundImage;
    const hasBg = Boolean(bgImg && bgImg !== "none" && !bgImg.includes("-gradient(") && !bgImg.includes("cleardot.gif"));
    const maskImg = ps.maskImage || ps.webkitMaskImage;
    if (maskedAttr && maskImg && maskImg !== "none" && !hasBg && !(ps.content && ps.content.includes("url("))) {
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
    if (cfg.requireVisible) {
      const btnStyle = globalScope.getComputedStyle(btn);
      if (!isStyleVisible(btnStyle)) {
        return;
      }
    }
    const hasGlyph = btn.querySelector(`:scope > .${cfg.glyphClass}`) !== null;
    const baseChildren = btn.childElementCount - (hasGlyph ? 1 : 0);
    const fullSig = `${btn.className}|${baseChildren}|${sigExtra}`;
    if (btn.getAttribute(cfg.sigAttr) === fullSig) {
      return;
    }

    const desired = [];
    let foundGraphic = false;

    const collectSprites = (el) => {
      const hasBefore = collectPseudoGraphic(el, "::before", cfg.beforeAttr, cfg.beforeMaskedAttr, desired);
      const hasAfter = collectPseudoGraphic(el, "::after", cfg.afterAttr, cfg.afterMaskedAttr, desired);
      return hasBefore || hasAfter;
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
        if (
          hasPseudo ||
          child.querySelector("svg") ||
          (child.tagName !== "IMG" && (child.children.length > 0 || (child.textContent || "").trim() !== ""))
        ) {
          continue;
        }
        const childStyle = globalScope.getComputedStyle(child);
        if (!isStyleVisible(childStyle)) {
          continue;
        }
        const bgImg = childStyle.backgroundImage;
        const hasBgGraphic = Boolean(bgImg && bgImg !== "none" && !bgImg.includes("-gradient(") && !bgImg.includes("cleardot.gif"));
        const maskImg = childStyle.maskImage || childStyle.webkitMaskImage;
        if (maskImg && maskImg !== "none" && !hasBgGraphic) {
          desired.push([child, cfg.maskedAttr]);
          hit = true;
        } else if (hasBgGraphic || (child.tagName === "IMG" && !(child.getAttribute("src") || "").includes("cleardot.gif"))) {
          desired.push([child, cfg.iconAttr]);
          hit = true;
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
          if (isStyleVisible(prefStyle)) {
            const bgImg = prefStyle.backgroundImage;
            const hasBgGraphic = Boolean(bgImg && bgImg !== "none" && !bgImg.includes("-gradient(") && !bgImg.includes("cleardot.gif"));
            const maskImg = prefStyle.maskImage || prefStyle.webkitMaskImage;
            if (maskImg && maskImg !== "none" && !hasBgGraphic) {
              desired.push([pref, cfg.maskedAttr]);
              foundGraphic = true;
            } else if (hasBgGraphic) {
              desired.push([pref, cfg.iconAttr]);
              foundGraphic = true;
            }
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
        const hadSelfGlyph = btn.hasAttribute(cfg.selfGlyphAttr);
        if (hadSelfGlyph) {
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

    for (const attr of getGraphicClearAttrs(cfg)) {
      if (!desiredMap.get(btn)?.has(attr)) {
        btn.removeAttribute(attr);
      }
      for (const prev of btn.querySelectorAll(`[${attr}]`)) {
        if (!desiredMap.get(prev)?.has(attr)) {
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

    const maxMissCount = cfg.maxMissCount || 2;
    const missCount = Number(btn.getAttribute(cfg.missAttr) || "0") + 1;
    if (foundGraphic || missCount >= maxMissCount) {
      btn.setAttribute(cfg.sigAttr, fullSig);
      btn.removeAttribute(cfg.missAttr);
    } else {
      btn.setAttribute(cfg.missAttr, String(missCount));
    }
  }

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
    const panels = document.querySelectorAll('[role="complementary"], .brC-aT5-aOt-Jw, .bAw');
    for (const panel of panels) {
      if (panel.hasAttribute("data-gmc-side-panel-toggle")) {
        panel.removeAttribute("data-gmc-side-panel-toggle");
      }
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
        if (parentCtrl && panel.contains(parentCtrl) && !parentCtrl.matches(containerSel)) {
          continue;
        }
        controls.add(ctrl);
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
      const rawLabel = collectControlLabels(btn);
      const label = rawLabel.toLowerCase();
      if (isWorkspaceAppControl(btn, label)) {
        if (btn.getAttribute("data-gmc-companion-app") !== "true") {
          btn.setAttribute("data-gmc-companion-app", "true");
        }
        if (btn.hasAttribute("data-gmc-side-panel-toggle")) {
          btn.removeAttribute("data-gmc-side-panel-toggle");
        }
        if (btn.hasAttribute(COMPANION_ICON_CFG.sigAttr) || btn.hasAttribute(COMPANION_ICON_CFG.missAttr)) {
          clearButtonGraphicAttrs(btn, COMPANION_ICON_CFG);
          btn.removeAttribute(COMPANION_ICON_CFG.sigAttr);
          btn.removeAttribute(COMPANION_ICON_CFG.missAttr);
        }
        continue;
      }
      if (btn.hasAttribute("data-gmc-companion-app")) {
        btn.removeAttribute("data-gmc-companion-app");
      }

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
      } else if (btn.hasAttribute("data-gmc-side-panel-toggle")) {
        btn.removeAttribute("data-gmc-side-panel-toggle");
      }

      syncButtonGraphicLayer(btn, COMPANION_ICON_CFG, label);
    }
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
        const label = `${ctrl.getAttribute("aria-label") || ""}|${ctrl.getAttribute("data-tooltip") || ""}|${ctrl.getAttribute("aria-pressed") || ""}|${iconChild ? iconChild.className : ""}`;
        syncButtonGraphicLayer(ctrl, cfg, label);
      }
    }
  }

  function syncComposeIcons() {
    const hdrBars = document.querySelectorAll('.nH.Hd .Hy, .nH.Hd .Hm, .AD .Hy, .AD .Hm, .aYF, [role="dialog"]:has(.aoP) .Hy, [role="dialog"]:has(.aoP) .Hm');
    syncOutermostBarIcons(
      hdrBars,
      ".Hl, .Hq, .Ha, button, [role=\"button\"]",
      COMPOSE_HDR_CFG,
      (ctrl) => Boolean(ctrl.closest('.editable, [role="textbox"]'))
    );

    const composeRoots = document.querySelectorAll(".nH.Hd, .AD, .M9, .aoP, .ip.iq");
    const seen = new Set();
    for (const root of composeRoots) {
      const ctrls = root.querySelectorAll(
        '.btC .T-I:not(.T-I-atl), .btC [role="button"]:not(.T-I-atl), .btC button:not(.T-I-atl), .btC .wG, .btC .J-Z-I, .btC .oh, .aDh .wG, .aDh .J-Z-I, .aDh [role="button"]:not(.T-I-atl), .aX .J-Z-I, .aX .J-Z-M-I, .J-Z .J-Z-I, .J-Z .J-Z-M-I, .aoD [role="button"]:not(.aB), .aoD button, .fX [role="button"]:not(.aB), .fX button, .dL .vq, .vI .vq, .vR .vM, .afV .vM, .ajR'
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
        const label = `${ctrl.getAttribute("aria-label") || ""} ${ctrl.getAttribute("data-tooltip") || ""}`;
        syncButtonGraphicLayer(ctrl, COMPOSE_ICON_CFG, label);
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
        if (ctrl.closest('.a3s, .editable, [role="textbox"], .M9, .aoP, .b7p, .brg')) {
          return true;
        }
        if (
          ctrl.classList.contains("T-KT") ||
          ctrl.classList.contains("T-KT-Jp") ||
          ctrl.classList.contains("pJ") ||
          ctrl.closest(".T-KT")
        ) {
          return true;
        }
        if (ctrl.querySelector('img[src*="emoji"], img[src*="googleusercontent"], img[src*="avatar"]')) {
          return true;
        }
        const label = `${ctrl.getAttribute("aria-label") || ""} ${ctrl.getAttribute("data-tooltip") || ""}`.toLowerCase();
        if (label.includes("remove reaction") || label.includes("starred")) {
          return true;
        }
        return false;
      }
    );
  }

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
      if (!anchorHash) {
        continue;
      }
      if (rawHash === anchorHash || rawHash.startsWith(`${anchorHash}/`)) {
        if (anchorHash.length > bestLen) {
          bestLen = anchorHash.length;
          activeEl = anchor;
        }
      }
    }

    if (!activeEl && rawHash.startsWith("#category/")) {
      activeEl = nav.querySelector(".aHS-bnt");
    }

    if (!activeEl) {
      const folderPrefix = rawHash.split("/")[0];
      const folderSelector = HASH_TO_FOLDER_CLASS[folderPrefix];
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

    if (activeRow) {
      activeRow.setAttribute("data-gmc-active-nav", "true");
    }

    syncNavFolderIcons();
  }

  const SYSTEM_FOLDER_LABEL_RX = /^(?:Inbox|Starred|Snoozed|Sent|Drafts|Important|Chats|Scheduled|All Mail|Spam|Trash)\b/i;

  function markSystemNavRows(nav) {
    const markRow = (el) => {
      const row = el.closest(".TO") || el.closest(".TN") || el.closest(".aim") || el;
      if (row && row.getAttribute("data-gmc-system-nav") !== "true") {
        row.setAttribute("data-gmc-system-nav", "true");
      }
    };

    for (const el of nav.querySelectorAll('[class*="aHS-"]')) {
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
  }

  function syncNavFolderIcons(rootNav) {
    const navs = rootNav ? [rootNav] : Array.from(document.querySelectorAll('div[role="navigation"]'));
    for (const nav of navs) {
      markSystemNavRows(nav);

      const candidates = new Set(
        nav.querySelectorAll(
          '[class*="aHS-"] .qj, .qj[class*="aHS-"], [data-gmc-system-nav="true"] .qj, [data-gmc-system-nav="true"] .qr, [data-gmc-system-nav="true"] [data-gmc-nav-synced], .n6 .qj:not([style]), .CL, .H2 [role="button"], .aAv [role="button"]'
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
            if (el.parentElement && el.parentElement.matches(".qj, .qr")) {
              continue;
            }
            candidates.add(el);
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
        const isSystemRow = Boolean(
          iconEl.closest('[class*="aHS-"], [data-gmc-system-nav="true"]') ||
          iconEl.matches('[class*="aHS-"], [data-gmc-system-nav="true"]')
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

      // Fallback when a system folder row puts ::before/::after icon directly on .TN/.TO/<a> without a .qj child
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
            markPseudoGraphic(host, "::before", NAV_ICON_CFG.beforeAttr, NAV_ICON_CFG.beforeMaskedAttr);
            markPseudoGraphic(host, "::after", NAV_ICON_CFG.afterAttr, NAV_ICON_CFG.afterMaskedAttr);
          }
        }
      }
    }
  }

  function isReddishBadgeColor(bgStr) {
    if (!bgStr || bgStr === "none" || bgStr === "transparent") {
      return false;
    }
    const m = /^rgba?\(\s*(\d+)\s*[,\s]\s*(\d+)\s*[,\s]\s*(\d+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(bgStr);
    if (!m) {
      return false;
    }
    const r = Number(m[1]);
    const g = Number(m[2]);
    const b = Number(m[3]);
    const a = m[4] === undefined ? 1 : Number(m[4]);
    return a > 0.5 && r >= 150 && g <= 85 && b <= 85;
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

  function syncCollapsedNavState() {
    if (!currentSettings.enabled) {
      for (const el of document.querySelectorAll("[data-gmc-nav-collapsed]")) {
        el.removeAttribute("data-gmc-nav-collapsed");
      }
      for (const el of document.querySelectorAll("[data-gmc-badge-pill]")) {
        el.removeAttribute("data-gmc-badge-pill");
      }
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
      if (seenRoots.has(nav)) {
        continue;
      }
      const shell = nav.closest(".aeN");
      navRoots.push({ shell, nav });
      seenRoots.add(nav);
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
      const hasBym = Boolean(
        (shell && shell.classList.contains("bym")) ||
        (nav && nav.classList.contains("bym"))
      );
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
        if (shell) {
          activeCollapsedHosts.add(shell);
        }
        if (nav) {
          activeCollapsedHosts.add(nav);
        }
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

    // Fallback for any non-.bsU numeric unread pills in collapsed nav or left app rail (.Xa, .apN)
    for (const rail of document.querySelectorAll(".Xa, .apN")) {
      badgeRoots.push(rail);
    }
    for (const rootEl of badgeRoots) {
      const inRail = rootEl.matches(".Xa, .apN");
      const fallbackSig = `${rootEl.childElementCount}:${rootEl.getElementsByTagName("*").length}`;
      if (!inRail && rootEl.dataset.gmcBadgeFallbackSig === fallbackSig) {
        for (const existing of rootEl.querySelectorAll('[data-gmc-badge-pill="true"]:not(.bsU)')) {
          keptPills.add(existing);
        }
        continue;
      }
      if (!inRail) {
        rootEl.dataset.gmcBadgeFallbackSig = fallbackSig;
      }
      for (const candidate of rootEl.querySelectorAll("div, span")) {
        if (
          candidate.children.length > 0 ||
          candidate.matches(".bsU") ||
          candidate.closest(".bsU")
        ) {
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

  function syncRowControls() {
    // 1. Checkboxes in both top action toolbars (.G-atb/.aeH) and email list rows:
    // keep unchecked, checked, and mixed (-) states high-contrast without ring flicker.
    const checkboxHosts = document.querySelectorAll('.aeH, .G-atb, [gh="tm"], [gh="mtb"], div[role="main"]');
    const seenBoxes = new Set();
    for (const host of checkboxHosts) {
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
        if (hasChildGraphic && !ownsBefore && !ownsAfter) {
          desiredHideRing = "both";
        } else if (!ownsBefore && !ownsAfter && !box.hasAttribute("data-gmc-check-glyph") && !box.querySelector("[data-gmc-check-svg]")) {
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

    const mains = document.querySelectorAll('div[role="main"]');
    for (const main of mains) {
      // 2. Important markers (>) in email rows: brighten unmarked markers without flashing or touching marked yellow markers.
      const impTargets = new Set(main.querySelectorAll("tr.zA td.WA, tr.zA .pG"));
      for (const imp of impTargets) {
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
          if (imp.hasAttribute("data-gmc-imp-container")) {
            imp.removeAttribute("data-gmc-imp-container");
          }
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

      // 3. Row hover quick-action icons (Archive, Delete, Mark Read/Unread, Snooze).
      for (const act of main.querySelectorAll("tr.zA .bqY .bqX")) {
        syncRowActionButton(act, false);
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
    const hasGlyph = act.querySelector(":scope > .gmc-bq-glyph") !== null;
    const baseChildren = act.childElementCount - (hasGlyph ? 1 : 0);
    const actSig = `${act.className}|${baseChildren}`;
    const prevSig = act.dataset.gmcActSig;
    if (prevSig === actSig || (!fromHover && prevSig === "wait-hover")) {
      return;
    }

    // Clear prior glyph/attributes first so getComputedStyle reads Gmail's native icon styles cleanly.
    clearRowActGlyph(act);

    const rect = act.getBoundingClientRect();
    let matched = false;

    if (act.querySelector("svg")) {
      matched = true;
    } else if (hasCssGraphic(globalScope.getComputedStyle(act, "::before"))) {
      matched = true;
    } else if (hasCssGraphic(globalScope.getComputedStyle(act, "::after"))) {
      act.setAttribute("data-gmc-row-act", "after");
      matched = true;
    } else {
      const selfStyle = globalScope.getComputedStyle(act);
      if (hasCssGraphic(selfStyle)) {
        // Isolate background/mask icon into an inner span so filter: invert() never turns act's hover tint into a white blob.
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

  function createHeaderButton() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "gmc-header-btn";
    btn.setAttribute("aria-label", "Gmail UI Customizer");
    btn.title = "Gmail UI Customizer";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(svgNS, "path");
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

    const btn = createHeaderButton();
    anchor.parentElement.insertBefore(btn, anchor);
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
    if (logoId === "default") {
      if (customEl) {
        customEl.removeAttribute("data-gmc-logo-id");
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

  function syncAllUiHooks() {
    footerSyncTimer = null;
    syncHeaderButton();
    syncHeaderLogo();
    if (!currentSettings.enabled) {
      syncCollapsedNavState();
      return;
    }
    syncActiveSidebarItem();
    syncCollapsedNavState();
    syncRowControls();
    syncToolbarIcons();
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
    let fastSyncFlags = {
      compose: false,
      nav: false,
      rowToolbar: false,
      companion: false
    };

    const scheduleFastSync = () => {
      if (fastSyncRaf) {
        return;
      }
      fastSyncRaf = globalScope.requestAnimationFrame(() => {
        fastSyncRaf = null;
        if (!currentSettings.enabled) {
          fastSyncFlags = { compose: false, nav: false, rowToolbar: false, companion: false };
          return;
        }
        const runCompose = fastSyncFlags.compose;
        const runNav = fastSyncFlags.nav;
        const runRowToolbar = fastSyncFlags.rowToolbar;
        const runCompanion = fastSyncFlags.companion;
        fastSyncFlags = { compose: false, nav: false, rowToolbar: false, companion: false };
        if (runCompose) {
          syncComposeIcons();
          syncThreadActionIcons();
        }
        if (runNav) {
          syncCollapsedNavState();
          syncNavFolderIcons();
        }
        if (runRowToolbar) {
          syncRowControls();
          syncToolbarIcons();
        }
        if (runCompanion) {
          syncCompanionIcons();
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
            const isOnlyExtensionNode = (nodes) =>
              nodes.length > 0 &&
              Array.from(nodes).every(
                (n) =>
                  n &&
                  (n.id === "gmc-settings-modal-host" ||
                    n.id === "gmc-custom-logo" ||
                    n.id === "gmc-header-btn" ||
                    (n.classList &&
                      (n.classList.contains("gmc-bq-glyph") ||
                        n.classList.contains("gmc-comp-glyph") ||
                        n.classList.contains("gmc-compose-glyph") ||
                        n.classList.contains("gmc-compose-hdr-glyph") ||
                        n.classList.contains("gmc-thread-glyph") ||
                        n.classList.contains("gmc-nav-glyph") ||
                        n.classList.contains("gmc-tb-glyph") ||
                        n.classList.contains("gmc-check-glyph") ||
                        n.classList.contains("gmc-imp-glyph"))))
              );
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
                added.matches(".nH.Hd, [role='dialog'], .M9, .aoP, .ip, .aX, .J-Z, .btC, .dL, .iY, .if, .h7, .ha, .acZ, .ade, .amn") ||
                (added.querySelector && added.querySelector(".nH.Hd, .M9, .aoP, .aX, .J-Z, .btC, .h7, .ha, .acZ, .ade, .amn"))
              ) {
                fastSyncFlags.compose = true;
              }
              if (
                added.matches('.G-atb, .aeH, .G-Ni, .T-I, .T-Jo, .oZ-jc, .pG, tr.zA') ||
                (added.querySelector && added.querySelector('.G-atb, .G-Ni, .T-I, .T-Jo, .oZ-jc, .pG'))
              ) {
                fastSyncFlags.rowToolbar = true;
              }
              if (
                added.matches('[role="complementary"], .bAw, .brC-aT5-aOt-Jw, .bse-bvF-I, .brC-dA-I, .aT5-aOt-I') ||
                (added.querySelector && added.querySelector('[role="complementary"], .bAw, .brC-aT5-aOt-Jw, .bse-bvF-I, .brC-dA-I'))
              ) {
                fastSyncFlags.companion = true;
              }
            }
          } else if (m.target && m.target.nodeType === 1) {
            const target = m.target;
            if (
              target.id === "gmc-settings-modal-host" ||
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
              if (String(target.className || "").includes("gmc-")) {
                continue;
              }
              if (target.matches('.G-atb, .G-atb *, .aeH, .aeH *, [gh="tm"], [gh="tm"] *, [gh="mtb"], [gh="mtb"] *, .T-I, .T-Jo, .oZ-jc, .pG, .T-KT')) {
                hasRelevantMutation = true;
                fastSyncFlags.rowToolbar = true;
                continue;
              }
              if (target.matches('[role="complementary"], [role="complementary"] *, .bAw, .bAw *, .brC-aT5-aOt-Jw, .brC-aT5-aOt-Jw *, .bse-bvF-I, .brC-dA-I')) {
                hasRelevantMutation = true;
                fastSyncFlags.companion = true;
                continue;
              }
              continue;
            }
            hasRelevantMutation = true;
            if (attr === "class" && target.matches('.aeN, div[role="navigation"], .bhZ, .bym, .aim, .TO, .TN, .qj, .qr')) {
              fastSyncFlags.nav = true;
            }
            if (
              attr === "aria-checked" ||
              (attr === "class" && target.matches('.T-Jo, .oZ-jc, .T-Jo-auh, .pG, .T-KT, .T-I, .G-Ni, .G-atb'))
            ) {
              fastSyncFlags.rowToolbar = true;
            }
            if (target.matches('[role="complementary"], [role="complementary"] *, .bAw, .bAw *, .brC-aT5-aOt-Jw, .brC-aT5-aOt-Jw *, .bse-bvF-I, .brC-dA-I, .aT5-aOt-I')) {
              fastSyncFlags.companion = true;
            }
          }
        }
        if (fastSyncFlags.compose || fastSyncFlags.nav || fastSyncFlags.rowToolbar || fastSyncFlags.companion) {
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
      document.body.addEventListener("click", (event) => {
        if (!currentSettings.enabled) {
          return;
        }
        const target = event.target;
        if (target && typeof target.closest === "function" && target.closest("#gmc-settings-modal-host")) {
          return;
        }
        globalScope.requestAnimationFrame(() => {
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
        setTimeout(() => {
          syncCollapsedNavState();
          syncNavFolderIcons();
          syncRowControls();
          syncToolbarIcons();
          syncCompanionIcons();
          syncComposeIcons();
          syncThreadActionIcons();
        }, 50);
      }, true);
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
          for (const act of row.querySelectorAll(".bqY .bqX")) {
            syncRowActionButton(act, true);
          }
          return;
        }
        if (target.closest(".Hy, .Hm, .aYF, .btC, .aDh, .aX, .J-Z")) {
          syncComposeIcons();
        } else if (target.closest(".ha, .ade, .iH, .acZ, .gH, .gK, .amn")) {
          syncThreadActionIcons();
        }
      }, { passive: true });
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startObserve, { once: true });
    } else {
      startObserve();
    }
    globalScope.addEventListener("load", () => {
      for (const el of document.querySelectorAll(
        "[data-gmc-footer-bar-scanned], [data-gmc-footer-icons-scanned], [data-gmc-tb-synced], [data-gmc-tb-miss], [data-gmc-check-synced], [data-gmc-check-miss], [data-gmc-imp-synced], [data-gmc-imp-miss], [data-gmc-comp-synced], [data-gmc-comp-miss-count], [data-gmc-compose-synced], [data-gmc-compose-miss], [data-gmc-compose-hdr-synced], [data-gmc-compose-hdr-miss], [data-gmc-thread-synced], [data-gmc-thread-miss], [data-gmc-nav-synced], [data-gmc-nav-miss], [data-gmc-sys-scan-sig]"
      )) {
        el.removeAttribute("data-gmc-footer-bar-scanned");
        el.removeAttribute("data-gmc-footer-icons-scanned");
        el.removeAttribute("data-gmc-tb-synced");
        el.removeAttribute("data-gmc-tb-miss");
        el.removeAttribute("data-gmc-check-synced");
        el.removeAttribute("data-gmc-check-miss");
        el.removeAttribute("data-gmc-imp-synced");
        el.removeAttribute("data-gmc-imp-miss");
        el.removeAttribute("data-gmc-comp-synced");
        el.removeAttribute("data-gmc-comp-miss-count");
        el.removeAttribute("data-gmc-compose-synced");
        el.removeAttribute("data-gmc-compose-miss");
        el.removeAttribute("data-gmc-compose-hdr-synced");
        el.removeAttribute("data-gmc-compose-hdr-miss");
        el.removeAttribute("data-gmc-thread-synced");
        el.removeAttribute("data-gmc-thread-miss");
        el.removeAttribute("data-gmc-nav-synced");
        el.removeAttribute("data-gmc-nav-miss");
        el.removeAttribute("data-gmc-sys-scan-sig");
      }
      syncAllUiHooks();
      scheduleFooterSync();
    }, { once: true });
    globalScope.addEventListener("hashchange", syncActiveSidebarItem);
    globalScope.addEventListener("popstate", syncActiveSidebarItem);
  }

  function readCachedSettings() {
    try {
      const raw = globalScope.localStorage.getItem(LOCAL_CACHE_KEY);
      if (!raw) {
        return null;
      }
      return GMC.sanitizeSettings(JSON.parse(raw));
    } catch (_err) {
      return null;
    }
  }

  function writeCachedSettings(settings) {
    try {
      globalScope.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(settings));
    } catch (_err) {
      // Ignore storage quota or sandbox restrictions on page localStorage.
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
        const attrsToClear = [
          "data-gmc-header-logo",
          "data-gmc-scheme",
          "data-gmc-sidebar-scheme",
          "data-gmc-header-scheme",
          "data-gmc-accent-scheme",
          "data-gmc-email-mode",
          "data-gmc-has-gap",
          "data-gmc-sidebar-font-scaled",
          "data-gmc-sidebar-icon-scaled",
          "data-gmc-sidebar-count-scaled",
          "data-gmc-unread-stripe",
          "data-gmc-unread-dot",
          "data-gmc-unread-time",
          "data-gmc-unread-border"
        ];
        for (const attrName of attrsToClear) {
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
      if (logoChanged && document.body) {
        syncHeaderLogo();
      }
      if (enabledChanged && document.body) {
        syncCollapsedNavState();
      }
      return;
    }

    const tokens = GMC.computeThemeTokens(settings);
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

    const enabledChanged = appliedRootEnabled !== true;
    const logoChanged = enabledChanged || appliedRootLogoId !== settings.headerLogo;
    appliedRootEnabled = true;
    appliedRootLogoId = settings.headerLogo;
    if (logoChanged && document.body) {
      syncHeaderLogo();
    }
    if (enabledChanged && document.body) {
      syncAllUiHooks();
      scheduleFooterSync();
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

  // Apply cached settings immediately at document_start to minimize FOUC.
  const cached = readCachedSettings();
  applySettingsToRoot(cached || GMC.DEFAULT_SETTINGS, true);

  async function loadFromStorage() {
    try {
      const result = await browser.storage.local.get(GMC.STORAGE_KEY);
      if (saveTimer !== null || pendingSaveSettings !== null) {
        return;
      }
      const stored = result ? result[GMC.STORAGE_KEY] : null;
      const next = GMC.sanitizeSettings(stored || GMC.DEFAULT_SETTINGS);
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
    if (message.type === "GMC_APPLY_SETTINGS") {
      applySettingsToRoot(message.settings);
      if (GMC.modal) {
        GMC.modal.sync(message.settings);
      }
      return Promise.resolve({ ok: true });
    }
    if (message.type === "GMC_GET_STATUS") {
      return Promise.resolve({
        ok: true,
        enabled: currentSettings.enabled
      });
    }
    return undefined;
  });
})(globalThis);
