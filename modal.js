(function initGmailCustomizerModal(globalScope) {
  "use strict";

  const GMC = globalScope.GMC;
  if (!GMC) {
    return;
  }

  const HOST_ID = "gmc-settings-modal-host";

  const MODAL_CSS = `
    :host {
      all: initial;
      position: fixed;
      inset: 0;
      z-index: 2147483640;
      display: block;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 13px;
      line-height: 1.35;
      color-scheme: dark;
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .backdrop {
      position: fixed;
      inset: 0;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .dialog {
      position: relative;
      width: min(800px, 95vw);
      max-height: 94vh;
      background: #161920;
      color: #e7ebf2;
      border: 1px solid #323a49;
      border-radius: 14px;
      box-shadow: 0 20px 55px rgba(0, 0, 0, 0.55);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      background: #1d212b;
      border-bottom: 1px solid #323a49;
      cursor: grab;
      user-select: none;
      flex-shrink: 0;
    }

    .header:active {
      cursor: grabbing;
    }

    .title-group {
      display: flex;
      align-items: center;
      gap: 9px;
    }

    .logo {
      width: 20px;
      height: 20px;
      border-radius: 5px;
      display: block;
    }

    .title {
      font-size: 14px;
      font-weight: 600;
      color: #f0f3f8;
    }

    .live-pill {
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(110, 168, 254, 0.16);
      color: #8bb9fe;
      border: 1px solid rgba(110, 168, 254, 0.35);
    }

    .header-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn {
      border-radius: 7px;
      border: 1px solid #343c4c;
      background: #242935;
      color: #e7ebf2;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      padding: 5px 10px;
      transition: border-color 0.15s, background-color 0.15s;
    }

    .btn:hover {
      border-color: #6ea8fe;
      background: #2b3240;
    }

    .btn-danger {
      color: #f0828b;
      border-color: rgba(224, 108, 117, 0.4);
    }

    .btn-danger:hover {
      background: rgba(224, 108, 117, 0.14);
      border-color: #e06c75;
    }

    .close-btn {
      width: 26px;
      height: 26px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
    }

    .switch {
      position: relative;
      display: inline-block;
      width: 36px;
      height: 20px;
      flex-shrink: 0;
    }

    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      inset: 0;
      background-color: #3a4150;
      border-radius: 20px;
      transition: background-color 0.2s;
    }

    .slider::before {
      position: absolute;
      content: "";
      height: 14px;
      width: 14px;
      left: 3px;
      bottom: 3px;
      background-color: #ffffff;
      border-radius: 50%;
      transition: transform 0.2s;
    }

    .switch input:checked + .slider {
      background-color: #6ea8fe;
    }

    .switch input:checked + .slider::before {
      transform: translateX(16px);
    }

    .body {
      padding: 12px 14px;
      overflow-y: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      align-items: start;
    }

    @media (max-width: 640px) {
      .body {
        grid-template-columns: 1fr;
      }
    }

    .col {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .card {
      background: #1d212b;
      border: 1px solid #303746;
      border-radius: 10px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .card-title {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #9ba5b8;
    }

    .badge {
      font-size: 11px;
      font-weight: 600;
      padding: 1px 7px;
      border-radius: 999px;
      background: #252b38;
      color: #e7ebf2;
      border: 1px solid #353d4e;
      white-space: nowrap;
    }

    .preset-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .preset-btn {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 5px 7px;
      background: #252b38;
      color: #e7ebf2;
      border: 1px solid #353d4e;
      border-radius: 7px;
      cursor: pointer;
      font-size: 11px;
      font-weight: 500;
      text-align: left;
      overflow: hidden;
    }

    .preset-btn:hover {
      border-color: #6ea8fe;
    }

    .preset-btn.active {
      border-color: #6ea8fe;
      background: rgba(110, 168, 254, 0.24);
      color: #ffffff;
      font-weight: 600;
    }

    .swatch {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.28);
      flex-shrink: 0;
    }

    .preset-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .mode-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .mode-btn {
      padding: 6px 4px;
      border-radius: 7px;
      border: 1px solid #353d4e;
      background: #252b38;
      color: #e7ebf2;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
    }

    .mode-btn:hover {
      border-color: #6ea8fe;
      color: #ffffff;
    }

    .mode-btn.active {
      background: rgba(110, 168, 254, 0.24);
      color: #ffffff;
      border-color: #6ea8fe;
      font-weight: 600;
    }

    .control-row {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .slider-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 12px;
    }

    .control-label-group {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11.5px;
      color: #dce2ec;
      white-space: nowrap;
    }


    input[type="range"] {
      width: 100%;
      accent-color: #6ea8fe;
      cursor: pointer;
      height: 16px;
    }

    .inline-color-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .color-picker-wrap {
      display: flex;
      align-items: center;
      gap: 7px;
    }

    .hex-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      color: #9ba5b8;
    }

    input[type="color"] {
      -webkit-appearance: none;
      appearance: none;
      width: 26px;
      height: 20px;
      border: 1px solid #3a4355;
      border-radius: 5px;
      background: none;
      cursor: pointer;
      padding: 1px;
    }

    input[type="color"]::-moz-color-swatch {
      border: none;
      border-radius: 3px;
    }

    .color-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }

    .color-cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 7px;
      background: #252b38;
      border: 1px solid #353d4e;
      border-radius: 7px;
      cursor: pointer;
    }

    .color-cell:hover {
      border-color: #6ea8fe;
    }

    .color-cell-wide {
      grid-column: 1 / -1;
    }

    .color-name {
      font-size: 11px;
      color: #e7ebf2;
    }

    .status-note {
      font-size: 11px;
      color: #9ba5b8;
      min-height: 15px;
    }

    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .toggle-label {
      font-size: 12px;
      color: #dce2ec;
    }
  `;

  const COLOR_CELLS = [
    { key: "bgCanvas", label: "Outer Canvas", wide: false },
    { key: "bgSidebar", label: "Sidebar", wide: false },
    { key: "bgHeader", label: "Top Header", wide: false },
    { key: "bgSurface", label: "Row Surface", wide: false },
    { key: "bgEmailBody", label: "Email Body", wide: false },
    { key: "bgUnread", label: "Unread Row", wide: false },
    { key: "bgHover", label: "Hover Row", wide: false },
    { key: "accentColor", label: "Accent", wide: false },
    { key: "textPrimary", label: "Primary Text", wide: false },
    { key: "textMuted", label: "Muted Text", wide: false },
    { key: "sidebarText", label: "Sidebar Text", wide: true }
  ];

  let hostEl = null;
  let refs = null;
  let currentSettings = GMC.sanitizeSettings(GMC.DEFAULT_SETTINGS);
  let changeCallback = null;
  let dragOffset = { x: 0, y: 0 };

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function makeRangeRow(labelText, id, min, max, step) {
    const row = makeEl("div", "control-row");
    const header = makeEl("div", "control-label-group");
    const label = makeEl("label", "", labelText);
    label.htmlFor = id;
    const badge = makeEl("span", "badge");
    const input = makeEl("input");
    input.type = "range";
    input.id = id;
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    header.appendChild(label);
    header.appendChild(badge);
    row.appendChild(header);
    row.appendChild(input);
    return { row, input, badge };
  }

  function emitChange(immediate) {
    currentSettings = GMC.sanitizeSettings(currentSettings);
    renderModal();
    if (typeof changeCallback === "function") {
      changeCallback(currentSettings, immediate);
    }
  }

  function renderModal() {
    if (!refs) {
      return;
    }
    const s = currentSettings;
    refs.enabled.checked = s.enabled;
    refs.showHeaderButton.checked = s.showHeaderButton;

    const presetInfo = GMC.PRESETS[s.preset];
    refs.presetBadge.textContent = presetInfo ? presetInfo.label : "Custom";
    for (const btn of refs.presetButtons) {
      btn.classList.toggle("active", btn.dataset.preset === s.preset);
    }

    for (const btn of refs.emailModeButtons) {
      btn.classList.toggle("active", btn.dataset.emailMode === s.emailBodyMode);
    }

    const sign = s.shadeOffset > 0 ? "+" : "";
    refs.shadeOffset.input.value = String(s.shadeOffset);
    refs.shadeOffset.badge.textContent = `${sign}${s.shadeOffset}%`;

    refs.lineColor.value = s.lineColor;
    refs.lineColorHex.textContent = s.lineColor;

    refs.lineWidth.input.value = String(s.lineWidth);
    refs.lineWidth.badge.textContent = `${s.lineWidth} px`;

    const opacityPct = Math.round(s.lineOpacity * 100);
    refs.lineOpacity.input.value = String(opacityPct);
    refs.lineOpacity.badge.textContent = `${opacityPct}%`;

    refs.cornerRadius.input.value = String(s.cornerRadius);
    refs.cornerRadius.badge.textContent = `${s.cornerRadius} px`;

    refs.emailGap.input.value = String(s.emailGap);
    refs.emailGap.badge.textContent = `${s.emailGap} px`;

    refs.rowPaddingY.input.value = String(s.rowPaddingY);
    refs.rowPaddingY.badge.textContent = `${s.rowPaddingY} px`;

    refs.fontScale.input.value = String(s.fontScale);
    refs.fontScale.badge.textContent = `${s.fontScale}%`;

    for (const [key, input] of Object.entries(refs.colorInputs)) {
      input.value = s[key];
    }
  }

  function setupDragging(headerEl, dialogEl) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;

    headerEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("button, label, input")) {
        return;
      }
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      originX = dragOffset.x;
      originY = dragOffset.y;
      headerEl.setPointerCapture(e.pointerId);
    });

    headerEl.addEventListener("pointermove", (e) => {
      if (!dragging) {
        return;
      }
      dragOffset.x = originX + (e.clientX - startX);
      dragOffset.y = originY + (e.clientY - startY);
      dialogEl.style.transform = `translate(${dragOffset.x}px, ${dragOffset.y}px)`;
    });

    const endDrag = () => {
      dragging = false;
    };
    headerEl.addEventListener("pointerup", endDrag);
    headerEl.addEventListener("pointercancel", endDrag);
  }

  function buildModalDom() {
    const host = makeEl("div");
    host.id = HOST_ID;

    // Prevent Gmail hotkeys (c/e/j/k/etc.) from triggering while interacting with modal.
    host.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      }
      e.stopPropagation();
    });
    host.addEventListener("keyup", (e) => e.stopPropagation());
    host.addEventListener("keypress", (e) => e.stopPropagation());

    const shadow = host.attachShadow({ mode: "open" });
    const style = makeEl("style", "", MODAL_CSS);
    shadow.appendChild(style);

    const backdrop = makeEl("div", "backdrop");
    let backdropPressStarted = false;
    backdrop.addEventListener("pointerdown", (e) => {
      backdropPressStarted = e.target === backdrop;
    });
    backdrop.addEventListener("click", (e) => {
      if (backdropPressStarted && e.target === backdrop) {
        closeModal();
      }
      backdropPressStarted = false;
    });

    const dialog = makeEl("div", "dialog");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-label", "Gmail UI Customizer Settings");

    // Header
    const header = makeEl("div", "header");
    const titleGroup = makeEl("div", "title-group");
    const logo = makeEl("img", "logo");
    logo.src = browser.runtime.getURL("icons/icon-32.png");
    logo.alt = "Gmail UI Customizer";
    const title = makeEl("span", "title", "Gmail UI Customizer");
    const livePill = makeEl("span", "live-pill", "Live");
    titleGroup.appendChild(logo);
    titleGroup.appendChild(title);
    titleGroup.appendChild(livePill);

    const headerControls = makeEl("div", "header-controls");
    const exportBtn = makeEl("button", "btn", "Export");
    exportBtn.type = "button";
    const importBtn = makeEl("button", "btn", "Import");
    importBtn.type = "button";
    const importFile = makeEl("input");
    importFile.type = "file";
    importFile.accept = "application/json,.json";
    importFile.hidden = true;
    const resetBtn = makeEl("button", "btn btn-danger", "Reset");
    resetBtn.type = "button";

    const switchLabel = makeEl("label", "switch");
    switchLabel.title = "Enable or disable Gmail UI Customizer";
    const enabledInput = makeEl("input");
    enabledInput.type = "checkbox";
    const switchSlider = makeEl("span", "slider");
    switchLabel.appendChild(enabledInput);
    switchLabel.appendChild(switchSlider);

    const closeBtn = makeEl("button", "btn close-btn", "X");
    closeBtn.type = "button";
    closeBtn.title = "Close settings (Esc)";
    closeBtn.addEventListener("click", closeModal);

    headerControls.appendChild(exportBtn);
    headerControls.appendChild(importBtn);
    headerControls.appendChild(importFile);
    headerControls.appendChild(resetBtn);
    headerControls.appendChild(switchLabel);
    headerControls.appendChild(closeBtn);

    header.appendChild(titleGroup);
    header.appendChild(headerControls);
    setupDragging(header, dialog);

    // Two-column body
    const body = makeEl("div", "body");
    const leftCol = makeEl("div", "col");
    const rightCol = makeEl("div", "col");

    // Left Card 1: Presets & Shade
    const presetCard = makeEl("div", "card");
    const presetHeader = makeEl("div", "card-header");
    presetHeader.appendChild(makeEl("span", "card-title", "Theme Presets"));
    const presetBadge = makeEl("span", "badge");
    presetHeader.appendChild(presetBadge);

    const presetGrid = makeEl("div", "preset-grid");
    const presetButtons = [];
    for (const [key, preset] of Object.entries(GMC.PRESETS)) {
      const btn = makeEl("button", "preset-btn");
      btn.type = "button";
      btn.dataset.preset = key;
      const swatch = makeEl("span", "swatch");
      swatch.style.backgroundColor = preset.bgSurface;
      const name = makeEl("span", "preset-name", preset.label);
      btn.appendChild(swatch);
      btn.appendChild(name);
      btn.addEventListener("click", () => {
        currentSettings = GMC.sanitizeSettings({
          ...currentSettings,
          preset: key,
          bgCanvas: preset.bgCanvas,
          bgSidebar: preset.bgSidebar,
          bgHeader: preset.bgHeader,
          bgSurface: preset.bgSurface,
          bgEmailBody: preset.bgEmailBody,
          bgUnread: preset.bgUnread,
          bgHover: preset.bgHover,
          textPrimary: preset.textPrimary,
          textMuted: preset.textMuted,
          sidebarText: preset.sidebarText,
          accentColor: preset.accentColor,
          lineColor: preset.lineColor,
          lineOpacity: preset.lineOpacity,
          lineWidth: preset.lineWidth,
          shadeOffset: preset.shadeOffset
        });
        emitChange(true);
      });
      presetButtons.push(btn);
      presetGrid.appendChild(btn);
    }

    const shadeOffset = makeRangeRow("Shade Darkness / Lightness", "gmcShadeOffset", -25, 25, 1);
    shadeOffset.input.addEventListener("input", () => {
      currentSettings.shadeOffset = Number(shadeOffset.input.value);
      emitChange(false);
    });

    presetCard.appendChild(presetHeader);
    presetCard.appendChild(presetGrid);
    presetCard.appendChild(shadeOffset.row);

    // Left Card 2: Email Body Mode
    const emailCard = makeEl("div", "card");
    const emailHeader = makeEl("div", "card-header");
    emailHeader.appendChild(makeEl("span", "card-title", "Email Body Styling"));
    const modeGrid = makeEl("div", "mode-grid");
    const modes = [
      { id: "theme", label: "Theme Colors" },
      { id: "invert", label: "Adaptive Invert" },
      { id: "native", label: "Original" }
    ];
    const emailModeButtons = [];
    for (const m of modes) {
      const btn = makeEl("button", "mode-btn", m.label);
      btn.type = "button";
      btn.dataset.emailMode = m.id;
      btn.addEventListener("click", () => {
        currentSettings.emailBodyMode = m.id;
        emitChange(true);
      });
      emailModeButtons.push(btn);
      modeGrid.appendChild(btn);
    }
    emailCard.appendChild(emailHeader);
    emailCard.appendChild(modeGrid);

    // Left Card 3: GUI Lines
    const linesCard = makeEl("div", "card");
    const linesHeader = makeEl("div", "card-header");
    linesHeader.appendChild(makeEl("span", "card-title", "GUI Lines"));

    const lineColorRow = makeEl("div", "inline-color-row");
    const lineColorLabel = makeEl("label", "", "Line Color");
    lineColorLabel.htmlFor = "gmcLineColor";
    const linePickerWrap = makeEl("div", "color-picker-wrap");
    const lineColorInput = makeEl("input");
    lineColorInput.type = "color";
    lineColorInput.id = "gmcLineColor";
    const lineColorHex = makeEl("span", "hex-code");
    lineColorInput.addEventListener("input", () => {
      currentSettings.lineColor = lineColorInput.value;
      currentSettings.preset = "custom";
      emitChange(false);
    });
    linePickerWrap.appendChild(lineColorInput);
    linePickerWrap.appendChild(lineColorHex);
    lineColorRow.appendChild(lineColorLabel);
    lineColorRow.appendChild(linePickerWrap);

    const lineWidth = makeRangeRow("Line Thickness", "gmcLineWidth", 0, 4, 0.5);
    lineWidth.input.addEventListener("input", () => {
      currentSettings.lineWidth = Number(lineWidth.input.value);
      emitChange(false);
    });

    const lineOpacity = makeRangeRow("Line Opacity", "gmcLineOpacity", 0, 100, 5);
    lineOpacity.input.addEventListener("input", () => {
      currentSettings.lineOpacity = Number(lineOpacity.input.value) / 100;
      emitChange(false);
    });

    const lineSliderGrid = makeEl("div", "slider-grid");
    lineSliderGrid.appendChild(lineWidth.row);
    lineSliderGrid.appendChild(lineOpacity.row);

    linesCard.appendChild(linesHeader);
    linesCard.appendChild(lineColorRow);
    linesCard.appendChild(lineSliderGrid);

    // Left Card 4: Top Bar Shortcut Toggle
    const shortcutCard = makeEl("div", "card");
    const shortcutRow = makeEl("div", "toggle-row");
    const shortcutLabel = makeEl("label", "toggle-label", "Top Bar Button (next to Settings)");
    shortcutLabel.htmlFor = "gmcShowHeaderBtn";
    const shortcutSwitch = makeEl("label", "switch");
    shortcutSwitch.title = "Show or hide the Customizer button next to Gmail's Options gear";
    const showHeaderBtnInput = makeEl("input");
    showHeaderBtnInput.type = "checkbox";
    showHeaderBtnInput.id = "gmcShowHeaderBtn";
    showHeaderBtnInput.addEventListener("change", () => {
      currentSettings.showHeaderButton = showHeaderBtnInput.checked;
      emitChange(true);
    });
    shortcutSwitch.appendChild(showHeaderBtnInput);
    shortcutSwitch.appendChild(makeEl("span", "slider"));
    shortcutRow.appendChild(shortcutLabel);
    shortcutRow.appendChild(shortcutSwitch);
    shortcutCard.appendChild(shortcutRow);

    leftCol.appendChild(presetCard);
    leftCol.appendChild(emailCard);
    leftCol.appendChild(linesCard);
    leftCol.appendChild(shortcutCard);

    // Right Card 1: Spacing & Roundness
    const spacingCard = makeEl("div", "card");
    const spacingHeader = makeEl("div", "card-header");
    spacingHeader.appendChild(makeEl("span", "card-title", "Roundness & Spacing"));

    const cornerRadius = makeRangeRow("Corner Roundness", "gmcCornerRadius", 0, 24, 1);
    cornerRadius.input.addEventListener("input", () => {
      currentSettings.cornerRadius = Number(cornerRadius.input.value);
      emitChange(false);
    });

    const emailGap = makeRangeRow("Email Gap", "gmcEmailGap", 0, 18, 1);
    emailGap.input.addEventListener("input", () => {
      currentSettings.emailGap = Number(emailGap.input.value);
      emitChange(false);
    });

    const rowPaddingY = makeRangeRow("Row Padding", "gmcRowPaddingY", 2, 18, 1);
    rowPaddingY.input.addEventListener("input", () => {
      currentSettings.rowPaddingY = Number(rowPaddingY.input.value);
      emitChange(false);
    });

    const fontScale = makeRangeRow("Text Scale", "gmcFontScale", 85, 125, 5);
    fontScale.input.addEventListener("input", () => {
      currentSettings.fontScale = Number(fontScale.input.value);
      emitChange(false);
    });

    const spacingGrid = makeEl("div", "slider-grid");
    spacingGrid.appendChild(cornerRadius.row);
    spacingGrid.appendChild(emailGap.row);
    spacingGrid.appendChild(rowPaddingY.row);
    spacingGrid.appendChild(fontScale.row);

    spacingCard.appendChild(spacingHeader);
    spacingCard.appendChild(spacingGrid);

    // Right Card 2: Custom Surface & Text Colors
    const colorsCard = makeEl("div", "card");
    const colorsHeader = makeEl("div", "card-header");
    colorsHeader.appendChild(makeEl("span", "card-title", "Custom Surface & Text Colors"));
    const autoContrastBtn = makeEl("button", "btn", "Auto Text");
    autoContrastBtn.type = "button";
    autoContrastBtn.title = "Match text colors for readability against your chosen background";
    autoContrastBtn.addEventListener("click", () => {
      const surfaceShifted = GMC.shiftLightness(currentSettings.bgSurface, currentSettings.shadeOffset);
      const sidebarShifted = GMC.shiftLightness(currentSettings.bgSidebar, currentSettings.shadeOffset);
      const isDark = GMC.getLuminance(surfaceShifted) < 0.42;
      const sidebarIsDark = GMC.getLuminance(sidebarShifted) < 0.42;
      currentSettings.textPrimary = isDark ? "#e6e9ef" : "#1f2328";
      currentSettings.textMuted = isDark ? "#9aa3b2" : "#59636e";
      currentSettings.sidebarText = sidebarIsDark ? "#dce2ec" : "#24201b";
      currentSettings.preset = "custom";
      emitChange(true);
    });
    colorsHeader.appendChild(autoContrastBtn);

    const colorGrid = makeEl("div", "color-grid");
    const colorInputs = {};
    for (const cellDef of COLOR_CELLS) {
      const cell = makeEl("label", cellDef.wide ? "color-cell color-cell-wide" : "color-cell");
      const name = makeEl("span", "color-name", cellDef.label);
      const input = makeEl("input");
      input.type = "color";
      input.addEventListener("input", () => {
        currentSettings[cellDef.key] = input.value;
        currentSettings.preset = "custom";
        emitChange(false);
      });
      colorInputs[cellDef.key] = input;
      cell.appendChild(name);
      cell.appendChild(input);
      colorGrid.appendChild(cell);
    }

    const statusNote = makeEl("div", "status-note", "Changes apply immediately. Drag the header to reposition.");

    colorsCard.appendChild(colorsHeader);
    colorsCard.appendChild(colorGrid);
    colorsCard.appendChild(statusNote);

    rightCol.appendChild(spacingCard);
    rightCol.appendChild(colorsCard);

    body.appendChild(leftCol);
    body.appendChild(rightCol);

    dialog.appendChild(header);
    dialog.appendChild(body);
    backdrop.appendChild(dialog);
    shadow.appendChild(backdrop);

    // Header Actions
    enabledInput.addEventListener("change", () => {
      currentSettings.enabled = enabledInput.checked;
      emitChange(true);
    });

    resetBtn.addEventListener("click", () => {
      currentSettings = GMC.sanitizeSettings(GMC.DEFAULT_SETTINGS);
      statusNote.textContent = "Reset to defaults.";
      emitChange(true);
    });

    exportBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(currentSettings, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "gmail-ui-customizer-theme.json";
      shadow.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      statusNote.textContent = "Theme exported.";
    });

    importBtn.addEventListener("click", () => {
      importFile.click();
    });

    importFile.addEventListener("change", async () => {
      const file = importFile.files && importFile.files[0];
      if (!file) {
        return;
      }
      try {
        const text = await file.text();
        currentSettings = GMC.sanitizeSettings(JSON.parse(text));
        statusNote.textContent = "Theme imported.";
        emitChange(true);
      } catch (_err) {
        statusNote.textContent = "Invalid theme JSON file.";
      } finally {
        importFile.value = "";
      }
    });

    refs = {
      enabled: enabledInput,
      showHeaderButton: showHeaderBtnInput,
      presetBadge,
      presetButtons,
      emailModeButtons,
      shadeOffset,
      lineColor: lineColorInput,
      lineColorHex,
      lineWidth,
      lineOpacity,
      cornerRadius,
      emailGap,
      rowPaddingY,
      fontScale,
      colorInputs,
      statusNote
    };

    hostEl = host;
    return host;
  }

  function openModal(settings, onChange) {
    currentSettings = GMC.sanitizeSettings(settings);
    changeCallback = onChange;

    if (!hostEl || !hostEl.isConnected) {
      dragOffset = { x: 0, y: 0 };
      const parent = document.body || document.documentElement;
      if (!parent) {
        return;
      }
      parent.appendChild(buildModalDom());
    }

    renderModal();
  }

  function closeModal() {
    if (hostEl && hostEl.isConnected) {
      hostEl.remove();
    }
    hostEl = null;
    refs = null;
  }

  function toggleModal(settings, onChange) {
    if (hostEl && hostEl.isConnected) {
      closeModal();
      return false;
    }
    openModal(settings, onChange);
    return true;
  }

  function syncSettings(settings) {
    currentSettings = GMC.sanitizeSettings(settings);
    if (hostEl && hostEl.isConnected) {
      renderModal();
    }
  }

  GMC.modal = {
    open: openModal,
    close: closeModal,
    toggle: toggleModal,
    sync: syncSettings
  };
})(globalThis);
