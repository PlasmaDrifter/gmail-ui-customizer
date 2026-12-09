(function initGmailCustomizerContent(globalScope) {
  "use strict";

  const GMC = globalScope.GMC;
  if (!GMC) {
    return;
  }

  const LOCAL_CACHE_KEY = "__gmc_cached_settings_v1";
  let currentSettings = GMC.sanitizeSettings(GMC.DEFAULT_SETTINGS);
  let saveTimer = null;
  let footerSyncTimer = null;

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
          el.closest('.G-atb, [gh="tm"], [gh="mtb"], .a3s, .iY, table[role="grid"], .amn, .aeG, .l2')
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
    const staticFilteredSelector =
      ".T-I-J3, .G-asx, .adk, .adj, .am6, .amI, .amJ, .ajz, .hB, .mL, .mI, .asb, .ar8, .ar9, .ase, .asf, .arl, .bqX";
    for (const bar of toolbars) {
      const widgets = bar.querySelectorAll('a.ita-kd-icon-button, .J-Z-I, .a8X, .G-Ni button, .G-Ni [role="button"], .G-Ni a');
      for (const widget of widgets) {
        const tbSig = `${widget.className}|${widget.childElementCount}`;
        if (widget.dataset.gmcTbSynced === tbSig) {
          continue;
        }
        widget.dataset.gmcTbSynced = tbSig;

        if (widget.matches(staticFilteredSelector) || widget.querySelector(".T-I-J3, .adk, .adj, .am6")) {
          continue;
        }
        for (const svg of widget.querySelectorAll("svg")) {
          svg.setAttribute("data-gmc-tb-icon", "svg");
        }
        if (widget.children.length === 0) {
          tagGraphicLayer(widget, "data-gmc-tb-icon");
          continue;
        }
        for (const leaf of widget.querySelectorAll("img, span, div")) {
          if (
            leaf.closest(staticFilteredSelector) ||
            leaf.querySelector(staticFilteredSelector) ||
            leaf.querySelector("svg") ||
            (leaf.tagName !== "IMG" && leaf.children.length > 0)
          ) {
            continue;
          }
          if ((leaf.textContent || "").trim() !== "") {
            continue;
          }
          tagGraphicLayer(leaf, "data-gmc-tb-icon");
        }
      }
    }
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

  function syncCompanionIcons() {
    const controls = new Set();
    const panels = document.querySelectorAll('[role="complementary"], .brC-aT5-aOt-Jw, .bAw');
    for (const panel of panels) {
      for (const btn of panel.querySelectorAll('[role="button"], button')) {
        controls.add(btn);
      }
    }
    for (const btn of document.querySelectorAll('[aria-label*="side panel" i], [data-tooltip*="side panel" i], [aria-label*="add-on" i], [data-tooltip*="add-on" i]')) {
      controls.add(btn);
    }

    for (const btn of controls) {
      if (btn.getAttribute("role") === "tab") {
        continue;
      }
      const label = `${btn.getAttribute("aria-label") || ""} ${btn.getAttribute("data-tooltip") || ""}`.toLowerCase();
      if (
        label.includes("calendar") ||
        label.includes("keep") ||
        label.includes("tasks") ||
        label.includes("contacts")
      ) {
        continue;
      }
      if (btn.querySelector('img[src*="calendar"], img[src*="keep"], img[src*="tasks"], img[src*="contacts"]')) {
        continue;
      }

      const compSig = `${btn.className}|${btn.childElementCount}`;
      if (btn.dataset.gmcCompSynced === compSig) {
        continue;
      }
      btn.dataset.gmcCompSynced = compSig;

      btn.removeAttribute("data-gmc-companion-before");
      btn.removeAttribute("data-gmc-companion-after");
      for (const prev of btn.querySelectorAll(
        "[data-gmc-companion-svg], [data-gmc-companion-before], [data-gmc-companion-after], [data-gmc-companion-icon]"
      )) {
        prev.removeAttribute("data-gmc-companion-svg");
        prev.removeAttribute("data-gmc-companion-before");
        prev.removeAttribute("data-gmc-companion-after");
        prev.removeAttribute("data-gmc-companion-icon");
      }

      for (const svg of btn.querySelectorAll("svg")) {
        svg.setAttribute("data-gmc-companion-svg", "true");
      }

      const markSprite = (el) => {
        let markedPseudo = false;
        const beforeBg = globalScope.getComputedStyle(el, "::before").backgroundImage;
        if (beforeBg && beforeBg !== "none") {
          el.setAttribute("data-gmc-companion-before", "true");
          markedPseudo = true;
        }
        const afterBg = globalScope.getComputedStyle(el, "::after").backgroundImage;
        if (afterBg && afterBg !== "none") {
          el.setAttribute("data-gmc-companion-after", "true");
          markedPseudo = true;
        }
        return markedPseudo;
      };

      markSprite(btn);
      for (const child of btn.querySelectorAll("img, span, div")) {
        const hasPseudo = markSprite(child);
        if (
          hasPseudo ||
          child.querySelector("svg") ||
          (child.tagName !== "IMG" && (child.children.length > 0 || (child.textContent || "").trim() !== ""))
        ) {
          continue;
        }
        const bg = globalScope.getComputedStyle(child).backgroundImage;
        if (child.tagName === "IMG" || (bg && bg !== "none")) {
          child.setAttribute("data-gmc-companion-icon", "true");
        }
      }
    }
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

  function hasCssGraphic(styleObj) {
    if (!styleObj) {
      return false;
    }
    const bgImg = styleObj.backgroundImage;
    const maskImg = styleObj.maskImage || styleObj.webkitMaskImage;
    return Boolean((bgImg && bgImg !== "none") || (maskImg && maskImg !== "none"));
  }

  function syncActiveSidebarItem() {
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
      let anchorHash = "";
      try {
        anchorHash = new URL(anchor.href, globalScope.location.origin).hash.split("?")[0];
      } catch (_err) {
        continue;
      }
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
    for (const prevIcon of nav.querySelectorAll("[data-gmc-nav-icon]")) {
      if (!activeRow || !activeRow.contains(prevIcon)) {
        prevIcon.removeAttribute("data-gmc-nav-icon");
      }
    }

    if (!activeRow) {
      return;
    }

    activeRow.setAttribute("data-gmc-active-nav", "true");

    // Ensure the active folder icon is legible when Gmail swaps in a dark filled variant.
    const isSystemFolder = activeRow.matches('[class*="aHS-"]') || activeRow.querySelector('[class*="aHS-"]') !== null;
    if (isSystemFolder) {
      for (const qj of activeRow.querySelectorAll(".qj")) {
        if (qj.dataset.gmcNavSig === qj.className && qj.hasAttribute("data-gmc-nav-icon")) {
          continue;
        }
        qj.dataset.gmcNavSig = qj.className;
        if (hasCssGraphic(globalScope.getComputedStyle(qj, "::before"))) {
          qj.setAttribute("data-gmc-nav-icon", "before");
        } else if (hasCssGraphic(globalScope.getComputedStyle(qj, "::after"))) {
          qj.setAttribute("data-gmc-nav-icon", "after");
        } else if (hasCssGraphic(globalScope.getComputedStyle(qj))) {
          qj.setAttribute("data-gmc-nav-icon", "self");
        } else if (qj.querySelector("svg")) {
          qj.setAttribute("data-gmc-nav-icon", "svg");
        } else if (qj.querySelector("img")) {
          qj.setAttribute("data-gmc-nav-icon", "img");
        }
      }
    }
  }

  function tagGraphicLayer(el, attrName) {
    if (!el) {
      return false;
    }
    if (hasCssGraphic(globalScope.getComputedStyle(el, "::before"))) {
      el.setAttribute(attrName, "before");
      return true;
    }
    if (hasCssGraphic(globalScope.getComputedStyle(el, "::after"))) {
      el.setAttribute(attrName, "after");
      return true;
    }
    if (hasCssGraphic(globalScope.getComputedStyle(el))) {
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
    const mains = document.querySelectorAll('div[role="main"]');
    for (const main of mains) {
      // 1. Checkboxes in email rows & toolbar: normalize both unchecked & checked icons and suppress circular focus/hover ring.
      for (const box of main.querySelectorAll(".T-Jo, .oZ-jc")) {
        const checkSig = `${box.className}|${box.getAttribute("aria-checked") || ""}|${box.childElementCount}`;
        if (box.dataset.gmcCheckSig === checkSig) {
          continue;
        }
        box.dataset.gmcCheckSig = checkSig;
        box.removeAttribute("data-gmc-check-icon");
        const auh = box.querySelector(".T-Jo-auh");
        if (auh) {
          auh.removeAttribute("data-gmc-check-icon");
        }

        if (auh && tagGraphicLayer(auh, "data-gmc-check-icon")) {
          box.setAttribute("data-gmc-hide-check-ring", "both");
        } else {
          const beforeHas = hasCssGraphic(globalScope.getComputedStyle(box, "::before"));
          const afterHas = hasCssGraphic(globalScope.getComputedStyle(box, "::after"));
          tagGraphicLayer(box, "data-gmc-check-icon");
          if (!beforeHas && !afterHas) {
            box.setAttribute("data-gmc-hide-check-ring", "both");
          } else if (!beforeHas) {
            box.setAttribute("data-gmc-hide-check-ring", "before");
          } else if (!afterHas) {
            box.setAttribute("data-gmc-hide-check-ring", "after");
          } else {
            box.removeAttribute("data-gmc-hide-check-ring");
          }
        }
      }

      // 2. Important markers (>) in email rows: brighten unmarked markers without touching marked yellow markers.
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
          (label.includes("important") && !label.includes("not important"));

        for (const prev of imp.querySelectorAll("[data-gmc-imp-icon]")) {
          prev.removeAttribute("data-gmc-imp-icon");
        }
        imp.removeAttribute("data-gmc-imp-icon");

        if (isMarked) {
          imp.removeAttribute("data-gmc-imp-container");
          continue;
        }

        imp.setAttribute("data-gmc-imp-container", "true");
        let matched = false;
        for (const child of imp.querySelectorAll("div, span, img, svg")) {
          if (tagGraphicLayer(child, "data-gmc-imp-icon")) {
            matched = true;
            break;
          }
        }
        if (!matched) {
          tagGraphicLayer(imp, "data-gmc-imp-icon");
        }
      }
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

  function syncAllUiHooks() {
    footerSyncTimer = null;
    syncHeaderButton();
    syncActiveSidebarItem();
    syncRowControls();
    syncToolbarIcons();
    syncFooterElements();
    syncSearchChips();
    syncDynamicPopovers();
    syncCompanionIcons();
  }

  function scheduleFooterSync() {
    if (footerSyncTimer) {
      return;
    }
    footerSyncTimer = setTimeout(() => {
      globalScope.requestAnimationFrame(syncAllUiHooks);
    }, 100);
  }

  function initFooterObserver() {
    const startObserve = () => {
      scheduleFooterSync();
      if (!document.body) {
        return;
      }
      const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.type === "childList") {
            const isOnlyModalHost = (nodes) =>
              nodes.length > 0 && Array.from(nodes).every((n) => n && n.id === "gmc-settings-modal-host");
            const addedOnlyModal = m.addedNodes.length === 0 || isOnlyModalHost(m.addedNodes);
            const removedOnlyModal = m.removedNodes.length === 0 || isOnlyModalHost(m.removedNodes);
            if (addedOnlyModal && removedOnlyModal) {
              continue;
            }
          }
          const target = m.target;
          if (target && target.nodeType === 1) {
            if (
              target.id === "gmc-settings-modal-host" ||
              (typeof target.closest === "function" && target.closest("#gmc-settings-modal-host"))
            ) {
              continue;
            }
            const attr = m.attributeName;
            if (attr && attr.startsWith("data-gmc-")) {
              continue;
            }
          }
          scheduleFooterSync();
          break;
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "aria-checked", "aria-expanded", "aria-selected"]
      });
      document.body.addEventListener("click", (event) => {
        const target = event.target;
        if (target && typeof target.closest === "function" && target.closest("#gmc-settings-modal-host")) {
          return;
        }
        globalScope.requestAnimationFrame(() => {
          syncActiveSidebarItem();
          syncRowControls();
          syncToolbarIcons();
          syncDynamicPopovers();
          syncSearchChips();
        });
        setTimeout(syncRowControls, 50);
      }, true);
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", startObserve, { once: true });
    } else {
      startObserve();
    }
    globalScope.addEventListener("load", () => {
      for (const el of document.querySelectorAll(
        "[data-gmc-footer-bar-scanned], [data-gmc-footer-icons-scanned], [data-gmc-tb-synced], [data-gmc-comp-synced]"
      )) {
        el.removeAttribute("data-gmc-footer-bar-scanned");
        el.removeAttribute("data-gmc-footer-icons-scanned");
        el.removeAttribute("data-gmc-tb-synced");
        el.removeAttribute("data-gmc-comp-synced");
      }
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

  function applySettingsToRoot(rawSettings) {
    const root = document.documentElement;
    if (!root) {
      return;
    }

    const settings = GMC.sanitizeSettings(rawSettings);
    currentSettings = settings;
    writeCachedSettings(settings);
    root.setAttribute("data-gmc-show-header-btn", settings.showHeaderButton ? "true" : "false");

    if (!settings.enabled) {
      root.setAttribute("data-gmc-enabled", "false");
      root.removeAttribute("data-gmc-scheme");
      root.removeAttribute("data-gmc-sidebar-scheme");
      root.removeAttribute("data-gmc-header-scheme");
      root.removeAttribute("data-gmc-email-mode");
      root.removeAttribute("data-gmc-has-gap");
      root.style.removeProperty("color-scheme");
      for (const prop of Object.keys(GMC.computeThemeTokens(settings).vars)) {
        root.style.removeProperty(prop);
      }
      return;
    }

    const tokens = GMC.computeThemeTokens(settings);
    root.setAttribute("data-gmc-enabled", "true");
    root.setAttribute("data-gmc-scheme", tokens.isDark ? "dark" : "light");
    root.setAttribute("data-gmc-sidebar-scheme", tokens.sidebarIsDark ? "dark" : "light");
    root.setAttribute("data-gmc-header-scheme", tokens.headerIsDark ? "dark" : "light");
    root.setAttribute("data-gmc-email-mode", settings.emailBodyMode);
    root.setAttribute("data-gmc-has-gap", tokens.hasEmailGap ? "true" : "false");
    root.style.setProperty("color-scheme", tokens.isDark ? "dark" : "light");

    for (const [prop, val] of Object.entries(tokens.vars)) {
      root.style.setProperty(prop, val);
    }
  }

  function persistSettings(settings, immediate) {
    const clean = GMC.sanitizeSettings(settings);
    applySettingsToRoot(clean);

    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }

    if (immediate) {
      browser.storage.local.set({ [GMC.STORAGE_KEY]: clean }).catch(() => {});
      return;
    }

    saveTimer = setTimeout(() => {
      saveTimer = null;
      browser.storage.local.set({ [GMC.STORAGE_KEY]: clean }).catch(() => {});
    }, 80);
  }

  // Apply cached settings immediately at document_start to minimize FOUC.
  const cached = readCachedSettings();
  applySettingsToRoot(cached || GMC.DEFAULT_SETTINGS);

  async function loadFromStorage() {
    try {
      const result = await browser.storage.local.get(GMC.STORAGE_KEY);
      const stored = result ? result[GMC.STORAGE_KEY] : null;
      const next = stored || GMC.DEFAULT_SETTINGS;
      applySettingsToRoot(next);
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
    const next = changes[GMC.STORAGE_KEY].newValue || GMC.DEFAULT_SETTINGS;
    applySettingsToRoot(next);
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
