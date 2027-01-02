(function initGmailCustomizerModal(globalScope) {
  "use strict";

  const GMC = globalScope.GMC;
  if (!GMC) {
    return;
  }

  /* ========================================================================
     1. Constants, Shadow Styles & Color Palette Definitions
     ======================================================================== */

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

    [hidden] {
      display: none !important;
    }

    /* Dialog Shell & Header */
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

    .dialog:focus {
      outline: none;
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

    .version-pill {
      font-size: 10px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 999px;
      background: #252b38;
      color: #c5cedd;
      border: 1px solid #353d4e;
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

    .btn-primary {
      background: rgba(110, 168, 254, 0.22);
      border-color: rgba(110, 168, 254, 0.6);
      color: #ffffff;
      font-weight: 600;
      flex-shrink: 0;
    }

    .btn-primary:hover {
      background: rgba(110, 168, 254, 0.34);
      border-color: #8bb9fe;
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

    /* Tabs & Fixed-Geometry Grid Body */
    .tabs-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      background: #181c25;
      border-bottom: 1px solid #2b3343;
      flex-shrink: 0;
    }

    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 5px 12px;
      border-radius: 7px;
      border: 1px solid transparent;
      background: transparent;
      color: #9ba5b8;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s, color 0.15s, border-color 0.15s;
    }

    .tab-btn:hover {
      color: #e7ebf2;
      background: #232836;
    }

    .tab-btn.active {
      background: rgba(110, 168, 254, 0.18);
      color: #ffffff;
      border-color: rgba(110, 168, 254, 0.55);
    }

    .body {
      flex: 1 1 auto;
      min-height: 0;
      padding: 10px 14px;
      overflow-y: auto;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: max-content;
    }

    /* Overlay all tabs in cell 1/1 so dialog dimensions stay constant across tab switches. */
    .tab-panel {
      grid-area: 1 / 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 12px;
      align-items: start;
      align-self: start;
      width: 100%;
      visibility: hidden;
      pointer-events: none;
    }

    .tab-panel.active {
      visibility: visible;
      pointer-events: auto;
    }

    .tab-panel-full {
      grid-column: 1 / -1;
    }

    @media (max-width: 640px) {
      .tab-panel {
        grid-template-columns: 1fr;
      }
    }

    .col {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .card {
      background: #1d212b;
      border: 1px solid #303746;
      border-radius: 10px;
      padding: 9px 10px;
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

    .card-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .card-actions .btn {
      white-space: nowrap;
      flex-shrink: 0;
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

    /* Presets, Saved Themes, Modes & Logos */
    .preset-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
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

    .custom-save-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .text-input {
      flex: 1 1 auto;
      min-width: 0;
      background: #141821;
      color: #e7ebf2;
      border: 1px solid #353d4e;
      border-radius: 7px;
      padding: 5px 8px;
      font-size: 11px;
      outline: none;
    }

    .text-input::placeholder {
      color: #7d879b;
    }

    .text-input:focus {
      border-color: #6ea8fe;
    }

    .saved-themes-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
      max-height: 112px;
      overflow-y: auto;
    }

    .saved-theme-item {
      display: flex;
      align-items: stretch;
      border: 1px solid #353d4e;
      border-radius: 7px;
      background: #252b38;
      overflow: hidden;
      min-width: 0;
    }

    .saved-theme-item:hover {
      border-color: #6ea8fe;
    }

    .saved-theme-item.active {
      border-color: #6ea8fe;
      background: rgba(110, 168, 254, 0.24);
    }

    .saved-theme-apply {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px 7px;
      border: none;
      background: transparent;
      color: #e7ebf2;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
    }

    .saved-theme-item.active .saved-theme-apply {
      color: #ffffff;
      font-weight: 600;
    }

    .saved-theme-del {
      flex-shrink: 0;
      width: 22px;
      border: none;
      border-left: 1px solid rgba(255, 255, 255, 0.08);
      background: transparent;
      color: #9ba5b8;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
    }

    .saved-theme-del:hover {
      color: #f0828b;
      background: rgba(224, 108, 117, 0.16);
    }

    .empty-hint {
      grid-column: 1 / -1;
      font-size: 11px;
      color: #8c96aa;
      padding: 2px 0;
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

    .logo-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .logo-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 5px 6px;
      border-radius: 7px;
      border: 1px solid #353d4e;
      background: var(--gmc-preview-header-bg, #252b38);
      color: var(--gmc-preview-header-text, #e7ebf2);
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      overflow: hidden;
      white-space: nowrap;
      transition: border-color 0.15s, transform 0.1s;
    }

    .logo-btn:hover {
      border-color: #6ea8fe;
    }

    .logo-btn.active {
      border-color: #6ea8fe;
      box-shadow: inset 0 0 0 1px #6ea8fe;
      font-weight: 600;
    }

    .logo-btn-mono {
      font-family: ui-monospace, "Cascadia Code", "Fira Code", Menlo, Consolas, monospace;
      font-weight: 700;
    }

    .logo-btn .gmc-logo-svg {
      flex-shrink: 0;
      display: block;
    }

    .logo-btn .gmc-fill-accent {
      fill: var(--gmc-preview-accent, #6ea8fe);
    }

    .logo-btn .gmc-stroke-accent {
      stroke: var(--gmc-preview-accent, #6ea8fe);
    }

    .logo-btn .gmc-fill-header-text {
      fill: var(--gmc-preview-header-text, #e7ebf2);
    }

    .logo-btn .gmc-stroke-header-text {
      stroke: var(--gmc-preview-header-text, #e7ebf2);
    }

    .logo-btn .gmc-stroke-header-bg {
      stroke: var(--gmc-preview-header-bg, #252b38);
    }

    .logo-btn .gmc-fill-accent-tint {
      fill: var(--gmc-preview-accent, #6ea8fe);
      fill-opacity: 0.18;
    }

    /* Sliders & Swatch Pickers */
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

    input[type="range"]:not(.shade-slider) {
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

    .swatch-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 3px 8px 3px 4px;
      background: #252b38;
      border: 1px solid #353d4e;
      border-radius: 7px;
      cursor: pointer;
      font: inherit;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    .swatch-btn:hover,
    .swatch-btn.active {
      border-color: #6ea8fe;
      box-shadow: 0 0 0 2px rgba(110, 168, 254, 0.24);
    }

    .swatch-preview {
      display: inline-block;
      width: 24px;
      height: 18px;
      border-radius: 4px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      flex-shrink: 0;
    }

    .hex-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      color: #dce2ec;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .inline-color-cell {
      gap: 6px;
      align-self: center;
    }

    .inline-color-cell label {
      font-size: 11.5px;
      color: #dce2ec;
      white-space: nowrap;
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
      width: 100%;
      padding: 4px 7px;
      background: #252b38;
      border: 1px solid #353d4e;
      border-radius: 7px;
      cursor: pointer;
      font: inherit;
      text-align: left;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    .color-cell:hover,
    .color-cell.active {
      border-color: #6ea8fe;
    }

    .color-cell.active {
      box-shadow: 0 0 0 2px rgba(110, 168, 254, 0.24);
    }

    .color-cell .swatch-preview {
      width: 26px;
      height: 20px;
    }

    .color-name {
      font-size: 11px;
      color: #e7ebf2;
    }

    /* Floating Color Picker Popover */
    #gmc-color-popover.color-popover {
      position: fixed;
      z-index: 5;
      width: 340px;
      max-width: calc(100vw - 24px);
      background: #222733;
      border: 1px solid #353d4e;
      border-radius: 12px;
      padding: 12px 14px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65), 0 0 1px rgba(255, 255, 255, 0.2);
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    #gmc-color-popover.hidden {
      display: none !important;
    }

    .color-popover-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding-bottom: 8px;
    }

    .color-popover-title {
      font-size: 11.5px;
      font-weight: 600;
      color: #8bb9fe;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .color-popover-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .color-popover-btn {
      background: none;
      border: 1px solid transparent;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 5px;
      cursor: pointer;
      transition: all 0.12s ease;
      line-height: 1.2;
    }

    .color-popover-cancel {
      color: #9ba5b8;
      border-color: #353d4e;
      background: rgba(255, 255, 255, 0.03);
    }

    .color-popover-cancel:hover {
      color: #f0828b;
      border-color: #e06c75;
      background: rgba(224, 108, 117, 0.14);
    }

    .color-popover-done {
      color: #ffffff;
      background: #4e8df5;
      border-color: #6ea8fe;
    }

    .color-popover-done:hover {
      filter: brightness(1.12);
    }

    .custom-chips-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .color-chip {
      flex: 1;
      height: 24px;
      border-radius: 5px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      cursor: pointer;
      transition: transform 0.12s ease, box-shadow 0.12s ease;
      padding: 0;
      outline: none;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    }

    .color-chip:hover {
      transform: translateY(-2px) scale(1.1);
      box-shadow: 0 0 0 1.5px #ffffff, 0 3px 8px rgba(0, 0, 0, 0.4);
    }

    .color-chip.active {
      box-shadow: 0 0 0 2.5px #ffffff, 0 0 8px rgba(0, 0, 0, 0.8);
      transform: scale(1.08);
    }

    .picker-bottom-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .custom-preview-dot {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      background: #6ea8fe;
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.25);
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.45);
    }

    .shade-slider-track {
      flex: 1;
      display: flex;
      align-items: center;
    }

    .shade-slider {
      width: 100%;
      height: 10px;
      border-radius: 5px;
      appearance: none;
      -webkit-appearance: none;
      background: linear-gradient(to right, #000000 0%, #6ea8fe 50%, #ffffff 100%);
      outline: none;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .shade-slider::-moz-range-thumb {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #ffffff;
      border: 2px solid #14161b;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
      cursor: pointer;
    }

    .shade-slider::-webkit-slider-thumb {
      appearance: none;
      -webkit-appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #ffffff;
      border: 2px solid #14161b;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
      cursor: pointer;
    }

    .custom-hex-box {
      display: flex;
      align-items: center;
      background: #161920;
      border: 1px solid #353d4e;
      border-radius: 5px;
      padding: 4px 7px;
      width: 82px;
      flex-shrink: 0;
    }

    .custom-hex-box:focus-within {
      border-color: #6ea8fe;
    }

    .custom-hex-prefix {
      color: #8f9bb0;
      font-size: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      margin-right: 3px;
    }

    .custom-hex-input {
      background: none;
      border: none;
      color: #e7ebf2;
      font-size: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      width: 100%;
      outline: none;
      text-transform: uppercase;
      padding: 0;
    }

    .status-note {
      font-size: 11px;
      color: #9ba5b8;
      min-height: 15px;
    }

    /* Toggles & Unread Indicators Preview */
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

    .time-mode-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .helper-text {
      font-size: 11px;
      color: #9ba5b8;
      line-height: 1.35;
    }

    .unread-preview-list {
      display: flex;
      flex-direction: column;
      border-radius: 9px;
      border: 1px solid rgba(128, 138, 156, 0.28);
      overflow: hidden;
    }

    .unread-preview-list[data-has-gap="false"] {
      gap: 0;
      padding: 0;
      border-radius: 3px;
      background: var(--gmc-u-surface, #1e2229);
    }

    .unread-preview-list[data-has-gap="true"] {
      gap: var(--gmc-u-gap, 6px);
      padding: 6px;
      background: var(--gmc-u-canvas, #14161a);
    }

    .unread-preview-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: var(--gmc-u-py, 8px) 12px;
      background: var(--gmc-u-surface, #1e2229);
      color: var(--gmc-u-text, #e6e9ef);
      font-size: calc(14px * var(--gmc-u-font-scale, 1));
      line-height: 1.35;
    }

    .unread-preview-row:hover {
      background: var(--gmc-u-hover, var(--gmc-u-surface, #1e2229));
    }

    .unread-preview-list[data-has-gap="false"] .unread-preview-row {
      border: none;
      border-bottom: var(--gmc-u-row-line-w, 1px) solid var(--gmc-u-line, #383f4c);
      border-radius: 0;
    }

    .unread-preview-list[data-has-gap="false"] .unread-preview-row:last-child {
      border-bottom: none;
    }

    .unread-preview-list[data-has-gap="true"] .unread-preview-row {
      border: var(--gmc-u-row-line-w, 1px) solid var(--gmc-u-line, #383f4c);
      border-radius: var(--gmc-u-radius, 8px);
    }

    .unread-preview-row.is-unread {
      background: var(--gmc-u-unread, #262d3a);
    }

    .unread-preview-row.is-unread[data-stripe="true"] {
      box-shadow: inset var(--gmc-u-stripe, 0px) 0 0 var(--gmc-u-accent, #6ea8fe);
    }

    .unread-preview-row.is-unread:hover {
      background: var(--gmc-u-hover, var(--gmc-u-unread, #262d3a));
    }

    .unread-preview-list[data-has-gap="true"] .unread-preview-row.is-unread[data-border-boost="true"] {
      border-color: var(--gmc-u-border, #6ea8fe);
    }

    .unread-preview-list[data-has-gap="false"] .unread-preview-row.is-unread[data-border-boost="true"] {
      outline: max(var(--gmc-u-row-line-w, 1px), 1px) solid var(--gmc-u-border, #6ea8fe);
      outline-offset: calc(-1 * max(var(--gmc-u-row-line-w, 1px), 1px));
    }

    .favicon-style-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
    }

    .favicon-style-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 7px 4px;
      border-radius: 8px;
      border: 1px solid rgba(128, 138, 156, 0.28);
      background: rgba(255, 255, 255, 0.03);
      color: #c7cfde;
      font-size: 10.5px;
      font-weight: 550;
      cursor: pointer;
      transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    .favicon-style-btn:hover {
      background: rgba(255, 255, 255, 0.07);
      border-color: rgba(160, 174, 198, 0.48);
    }

    .favicon-style-btn.active {
      background: color-mix(in srgb, var(--gmc-preview-accent, #6ea8fe) 18%, transparent);
      border-color: var(--gmc-preview-accent, #6ea8fe);
      color: #f4f7fc;
    }

    .favicon-style-thumb {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .favicon-default-glyph {
      width: 22px;
      height: 22px;
      border-radius: 5px;
      border: 1.5px dashed rgba(160, 174, 198, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      color: #b7c0d1;
    }

    .favicon-badge-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .favicon-preset-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }

    .favicon-preset-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 6.5px 9px;
      border-radius: 8px;
      border: 1px solid rgba(128, 138, 156, 0.25);
      background: rgba(255, 255, 255, 0.03);
      color: #d4dbe8;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      text-align: left;
      min-width: 0;
    }

    .favicon-preset-btn[data-favicon-preset="auto"] {
      grid-column: 1 / -1;
      justify-content: center;
    }

    .favicon-preset-btn:hover {
      background: rgba(255, 255, 255, 0.07);
      border-color: rgba(160, 174, 198, 0.45);
    }

    .favicon-preset-btn.active {
      background: color-mix(in srgb, var(--gmc-preview-accent, #6ea8fe) 18%, transparent);
      border-color: var(--gmc-preview-accent, #6ea8fe);
      color: #f4f7fc;
    }

    .favicon-preset-dots {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
    }

    .favicon-preset-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.22);
    }

    .favicon-preset-dot + .favicon-preset-dot {
      margin-left: -4px;
    }

    .favicon-preset-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .favicon-preview-strip {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
    }

    .favicon-preview-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 6px 5px;
      border-radius: 8px;
      border: 1px solid rgba(128, 138, 156, 0.25);
      background: rgba(255, 255, 255, 0.03);
      font-size: 10.5px;
      color: #9ba5b8;
    }

    .favicon-preview-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 34px;
    }

    .compose-slider-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px 12px;
    }

    .compose-width-row {
      grid-column: span 2;
    }

    .compose-preview-slot {
      width: 240px;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      flex-shrink: 0;
    }

    .compose-preview-ref {
      width: 100%;
      height: 22px;
      border-radius: 999px;
      background: rgba(128, 138, 156, 0.14);
      border: 1px dashed rgba(128, 138, 156, 0.28);
      display: flex;
      align-items: center;
      padding: 0 10px;
      font-size: 10px;
      color: #9ba5b8;
      box-sizing: border-box;
    }

    @media (max-width: 640px) {
      .compose-slider-grid {
        grid-template-columns: 1fr;
      }

      .compose-width-row {
        grid-column: auto;
      }
    }

    .compose-preview-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 9px;
      border: 1px solid rgba(128, 138, 156, 0.24);
      background: var(--gmc-compose-preview-bg, #181b20);
      min-height: 60px;
    }

    .compose-preview-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-family: inherit;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      border: 0;
      cursor: default;
      user-select: none;
      background: var(--gmc-preview-accent, #6ea8fe);
      color: var(--gmc-preview-accent-text, #101216);
      box-sizing: border-box;
      flex-shrink: 0;
    }

    .compose-preview-btn svg {
      display: block;
      flex-shrink: 0;
    }

    .preview-icons {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      color: var(--gmc-u-muted, #9aa3b2);
      opacity: 0.78;
    }

    .preview-row-icon {
      display: block;
      flex-shrink: 0;
    }

    .preview-sender-wrap {
      display: flex;
      align-items: center;
      width: 132px;
      flex-shrink: 0;
      overflow: hidden;
    }

    .preview-dot {
      width: 7px;
      height: 7px;
      margin-right: 8px;
      border-radius: 50%;
      background: var(--gmc-u-accent, #6ea8fe);
      flex-shrink: 0;
      display: none;
    }

    .unread-preview-row.is-unread[data-dot="true"] .preview-dot {
      display: inline-block;
    }

    .preview-sender {
      flex: 1 1 auto;
      min-width: 0;
      font-weight: 400;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .unread-preview-row.is-unread .preview-sender,
    .unread-preview-row.is-unread .preview-subject {
      font-weight: 700;
    }

    .preview-body {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .preview-snippet {
      color: var(--gmc-u-muted, #9aa3b2);
      font-weight: 400;
    }

    .preview-time-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
      font-size: 12px;
      color: var(--gmc-u-muted, #9aa3b2);
    }

    .preview-new-badge {
      display: none;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--gmc-u-accent, #6ea8fe);
      color: var(--gmc-u-accent-text, #ffffff);
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }

    .unread-preview-row.is-unread[data-time-mode="accent"] .preview-time-wrap,
    .unread-preview-row.is-unread[data-time-mode="new_badge"] .preview-time-wrap {
      color: var(--gmc-u-accent, #6ea8fe);
      font-weight: 700;
    }

    .unread-preview-row.is-unread[data-time-mode="new_badge"] .preview-new-badge {
      display: inline-flex;
    }

    .unread-preview-row.is-unread[data-time-mode="pill"] .preview-time-text {
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--gmc-u-time-pill, rgba(110, 168, 254, 0.22));
      border: 1px solid var(--gmc-u-border, #6ea8fe);
      color: var(--gmc-u-accent, #6ea8fe);
      font-weight: 700;
    }
  `;

  const PICKER_BASE_CHIPS = [
    { hex: "#ef4444", label: "Red" },
    { hex: "#f97316", label: "Orange" },
    { hex: "#eab308", label: "Yellow" },
    { hex: "#84cc16", label: "Lime" },
    { hex: "#22c55e", label: "Green" },
    { hex: "#06b6d4", label: "Cyan" },
    { hex: "#3b82f6", label: "Blue" },
    { hex: "#9146ff", label: "Purple" },
    { hex: "#ec4899", label: "Pink" },
    { hex: "#ffffff", label: "White" }
  ];

  const COLOR_CELLS = [
    { key: "bgCanvas", label: "Outer Canvas" },
    { key: "bgSidebar", label: "Sidebar" },
    { key: "bgHeader", label: "Top Header" },
    { key: "bgSurface", label: "Row Surface" },
    { key: "bgEmailBody", label: "Email Body" },
    { key: "bgUnread", label: "Unread Row" },
    { key: "bgHover", label: "Hover Row" },
    { key: "accentColor", label: "Accent" },
    { key: "textPrimary", label: "Primary Text" },
    { key: "textMuted", label: "Muted Text" },
    { key: "sidebarText", label: "Sidebar Text" },
    { key: "sidebarIconColor", label: "Sidebar Icons" }
  ];

  const ADVANCED_COLOR_CELLS = [
    { key: "headerText", label: "Header Text" },
    { key: "bgInput", label: "Input / Search" },
    { key: "bgChip", label: "Buttons / Chips" },
    { key: "bgSelected", label: "Selected Row" },
    { key: "bgPill", label: "Active Nav Pill" },
    { key: "accentText", label: "Accent Text" }
  ];

  const OPTIONAL_TOKEN_MAP = {
    headerText: "--gmc-header-text",
    bgInput: "--gmc-bg-input",
    bgChip: "--gmc-bg-chip",
    bgSelected: "--gmc-bg-selected",
    bgPill: "--gmc-bg-pill",
    accentText: "--gmc-accent-text"
  };

  let hostEl = null;
  let refs = null;
  let activeTab = "themes";
  let currentSettings = GMC.sanitizeSettings(GMC.DEFAULT_SETTINGS);
  let changeCallback = null;
  let dragOffset = { x: 0, y: 0 };
  let lastFocusedEl = null;
  let modalCleanupFns = [];

  /* ========================================================================
     2. DOM & Control Builders
     ======================================================================== */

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

  function makePreviewIcon(kind) {
    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("viewBox", kind === "checkbox" ? "0 0 18 18" : "0 0 24 24");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "14");
    svg.setAttribute("class", "preview-row-icon");
    svg.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS(svgNs, kind === "checkbox" ? "rect" : "polygon");
    if (kind === "checkbox") {
      shape.setAttribute("x", "2.25");
      shape.setAttribute("y", "2.25");
      shape.setAttribute("width", "13.5");
      shape.setAttribute("height", "13.5");
      shape.setAttribute("rx", "2");
      shape.setAttribute("stroke-width", "1.5");
    } else {
      shape.setAttribute("points", "12 2.5 14.9 8.6 21.6 9.5 16.7 14.2 17.9 20.9 12 17.7 6.1 20.9 7.3 14.2 2.4 9.5 9.1 8.6");
      shape.setAttribute("stroke-width", "1.6");
      shape.setAttribute("stroke-linejoin", "round");
    }
    shape.setAttribute("fill", "none");
    shape.setAttribute("stroke", "currentColor");
    svg.appendChild(shape);
    return svg;
  }

  function makeSwitch(id, titleText, onChange) {
    const labelEl = makeEl("label", "switch");
    if (titleText) {
      labelEl.title = titleText;
    }
    const input = makeEl("input");
    input.type = "checkbox";
    if (id) {
      input.id = id;
    }
    input.addEventListener("change", () => onChange(input.checked));
    labelEl.appendChild(input);
    labelEl.appendChild(makeEl("span", "slider"));
    return { wrapper: labelEl, input };
  }

  function makeToggleRow(labelText, id, titleText, onChange) {
    const row = makeEl("div", "toggle-row");
    const label = makeEl("label", "toggle-label", labelText);
    label.htmlFor = id;
    const sw = makeSwitch(id, titleText, onChange);
    row.appendChild(label);
    row.appendChild(sw.wrapper);
    return { row, input: sw.input };
  }

  function makeRangeRow(labelText, id, min, max, step, settingKey, titleText, scale = 1) {
    const row = makeEl("div", "control-row");
    if (titleText) {
      row.title = titleText;
    }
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
    if (settingKey) {
      input.addEventListener("input", () => {
        currentSettings[settingKey] = scale === 1 ? Number(input.value) : Number(input.value) / scale;
        emitChange(false);
      });
    }
    header.appendChild(label);
    header.appendChild(badge);
    row.appendChild(header);
    row.appendChild(input);
    return { row, input, badge };
  }

  function isolateInputHotkeys(inputEl, onEnter, onEscape) {
    inputEl.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        if (typeof onEnter === "function") {
          onEnter();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (typeof onEscape === "function") {
          onEscape();
        }
      }
    });
    inputEl.addEventListener("keyup", (e) => e.stopPropagation());
    inputEl.addEventListener("keypress", (e) => e.stopPropagation());
  }

  function emitChange(immediate) {
    currentSettings = GMC.sanitizeSettings(currentSettings);
    renderModal();
    if (typeof changeCallback === "function") {
      changeCallback(currentSettings, immediate);
    }
  }

  /* ========================================================================
     3. Floating Color Picker Controller
     ======================================================================== */

  function createColorPickerController(shadow) {
    const popover = makeEl("div", "color-popover hidden");
    popover.id = "gmc-color-popover";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "Color Picker");

    const popoverHeader = makeEl("div", "color-popover-header");
    const popoverTitle = makeEl("span", "color-popover-title", "Color Picker");
    const popoverActions = makeEl("div", "color-popover-header-actions");
    const cancelBtn = makeEl("button", "color-popover-btn color-popover-cancel", "Cancel");
    cancelBtn.type = "button";
    cancelBtn.id = "gmcColorPopoverCancel";
    cancelBtn.title = "Revert and close";
    const doneBtn = makeEl("button", "color-popover-btn color-popover-done", "Done");
    doneBtn.type = "button";
    doneBtn.id = "gmcColorPopoverDone";
    doneBtn.title = "Confirm and close";
    popoverActions.appendChild(cancelBtn);
    popoverActions.appendChild(doneBtn);
    popoverHeader.appendChild(popoverTitle);
    popoverHeader.appendChild(popoverActions);

    const chipsRow = makeEl("div", "custom-chips-row");
    const chipButtons = PICKER_BASE_CHIPS.map((chipDef) => {
      const chipBtn = makeEl("button", "color-chip");
      chipBtn.type = "button";
      chipBtn.dataset.color = chipDef.hex;
      chipBtn.title = chipDef.label;
      chipBtn.setAttribute("aria-label", chipDef.label);
      chipBtn.style.backgroundColor = chipDef.hex;
      chipsRow.appendChild(chipBtn);
      return chipBtn;
    });

    const bottomRow = makeEl("div", "picker-bottom-row");
    const previewDot = makeEl("span", "custom-preview-dot");
    previewDot.id = "gmcPickerPreviewDot";
    previewDot.title = "Current shade preview";

    const shadeTrack = makeEl("div", "shade-slider-track");
    const shadeSlider = makeEl("input", "shade-slider");
    shadeSlider.type = "range";
    shadeSlider.id = "gmcCustomShadeSlider";
    shadeSlider.min = "0";
    shadeSlider.max = "100";
    shadeSlider.value = "50";
    shadeSlider.setAttribute("aria-label", "Color shade from darker to lighter");
    shadeSlider.title = "Drag left for darker shades, right for lighter shades";
    shadeTrack.appendChild(shadeSlider);

    const customHexBox = makeEl("div", "custom-hex-box");
    customHexBox.appendChild(makeEl("span", "custom-hex-prefix", "#"));
    const customHexInput = makeEl("input", "custom-hex-input");
    customHexInput.type = "text";
    customHexInput.id = "gmcCustomHexInput";
    customHexInput.maxLength = 7;
    customHexInput.placeholder = "8AADF4";
    customHexInput.spellcheck = false;
    customHexInput.setAttribute("aria-label", "Hex color code");
    customHexInput.title = "Hex code";
    customHexBox.appendChild(customHexInput);

    bottomRow.appendChild(previewDot);
    bottomRow.appendChild(shadeTrack);
    bottomRow.appendChild(customHexBox);

    popover.appendChild(popoverHeader);
    popover.appendChild(chipsRow);
    popover.appendChild(bottomRow);

    let activePicker = null;
    const isOpen = () => !popover.classList.contains("hidden");

    const syncPopoverUi = (cleanHex, baseHex, shadeVal) => {
      previewDot.style.backgroundColor = cleanHex;
      if (shadow.activeElement !== customHexInput) {
        customHexInput.value = cleanHex.slice(1).toUpperCase();
      }
      if (baseHex) {
        const cleanBase = GMC.normalizeHex(baseHex, cleanHex);
        shadeSlider.style.background = `linear-gradient(to right, #000000 0%, ${cleanBase} 50%, #ffffff 100%)`;
        if (shadow.activeElement !== shadeSlider && shadeVal !== undefined) {
          shadeSlider.value = String(shadeVal);
        }
      }
      const lowerHex = cleanHex.toLowerCase();
      for (const chipBtn of chipButtons) {
        chipBtn.classList.toggle("active", (chipBtn.dataset.color || "").toLowerCase() === lowerHex);
      }
    };

    const parseHexField = (allowShortHex = false) => {
      const cleanRaw = customHexInput.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
      customHexInput.value = cleanRaw.toUpperCase();
      if (cleanRaw.length === 6 || (allowShortHex && cleanRaw.length === 3)) {
        return GMC.normalizeHex(`#${cleanRaw}`, "");
      }
      return "";
    };

    const commitHexField = (immediate) => {
      if (!activePicker) {
        return;
      }
      const fullHex = parseHexField(true);
      if (fullHex) {
        applySelection(fullHex, fullHex, 50, immediate);
      }
    };

    const close = () => {
      if (activePicker && shadow.activeElement === customHexInput) {
        commitHexField(true);
      }
      const needsFlush = Boolean(activePicker && activePicker.pendingFlush);
      popover.classList.add("hidden");
      if (activePicker && activePicker.triggerEl) {
        activePicker.triggerEl.classList.remove("active");
      }
      activePicker = null;
      if (needsFlush) {
        emitChange(true);
      }
    };

    const cancel = () => {
      const picker = activePicker;
      activePicker = null;
      popover.classList.add("hidden");
      if (picker && picker.triggerEl) {
        picker.triggerEl.classList.remove("active");
      }
      if (picker && typeof picker.restoreSnapshot === "function") {
        picker.restoreSnapshot(picker.snapshot);
      }
    };

    const positionNear = (triggerEl) => {
      const rect = triggerEl.getBoundingClientRect();
      const vw = globalScope.innerWidth || document.documentElement.clientWidth || 1024;
      const vh = globalScope.innerHeight || document.documentElement.clientHeight || 768;
      const popoverW = popover.offsetWidth || 340;
      const popoverH = popover.offsetHeight || 128;

      const left = Math.max(12, Math.min(vw - popoverW - 12, rect.left + rect.width / 2 - popoverW / 2));
      let top = rect.bottom + 6;
      if (top + popoverH > vh - 12) {
        top = Math.max(12, rect.top - popoverH - 6);
      }
      popover.style.left = `${Math.round(left)}px`;
      popover.style.top = `${Math.round(top)}px`;
    };

    const openForTrigger = (triggerEl, cfg) => {
      if (activePicker && activePicker.triggerEl === triggerEl && isOpen()) {
        close();
        return;
      }
      if (activePicker && activePicker.triggerEl) {
        activePicker.triggerEl.classList.remove("active");
      }
      const initialColor = GMC.normalizeHex(cfg.getCurrentColor(), "#8aadf4");
      activePicker = {
        triggerEl,
        label: cfg.label || "Color Picker",
        snapshot: cfg.getSnapshot(),
        baseColor: initialColor,
        currentColor: initialColor,
        shade: 50,
        pendingFlush: false,
        applyColor: cfg.applyColor,
        restoreSnapshot: cfg.restoreSnapshot
      };
      triggerEl.classList.add("active");
      popoverTitle.textContent = activePicker.label;
      popover.classList.remove("hidden");
      if (shadow.activeElement === customHexInput || shadow.activeElement === shadeSlider) {
        shadow.activeElement.blur();
      }
      syncPopoverUi(initialColor, initialColor, 50);
      positionNear(triggerEl);
    };

    const applySelection = (rawHex, nextBaseHex, shadeVal, immediate) => {
      if (!activePicker) {
        return;
      }
      const cleanHex = GMC.normalizeHex(rawHex, activePicker.currentColor);
      activePicker.currentColor = cleanHex;
      if (nextBaseHex) {
        activePicker.baseColor = GMC.normalizeHex(nextBaseHex, cleanHex);
      }
      if (shadeVal !== undefined) {
        activePicker.shade = shadeVal;
      }
      syncPopoverUi(cleanHex, activePicker.baseColor, activePicker.shade);
      activePicker.pendingFlush = !immediate;
      activePicker.applyColor(cleanHex, immediate);
    };

    for (const chipBtn of chipButtons) {
      chipBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const col = chipBtn.dataset.color || "#ffffff";
        applySelection(col, col, 50, true);
      });
    }

    const handleShadeEvent = (immediate) => {
      if (!activePicker) {
        return;
      }
      const val = Number(shadeSlider.value);
      applySelection(GMC.computeShade(activePicker.baseColor, val), activePicker.baseColor, val, immediate);
    };
    shadeSlider.addEventListener("input", () => handleShadeEvent(false));
    shadeSlider.addEventListener("change", () => handleShadeEvent(true));

    customHexInput.addEventListener("input", () => {
      if (!activePicker) {
        return;
      }
      // Only apply live preview once all 6 digits are entered so typing doesn't flash 3-digit shorthands.
      const fullHex = parseHexField(false);
      if (fullHex) {
        applySelection(fullHex, fullHex, 50, false);
      }
    });
    customHexInput.addEventListener("blur", (e) => {
      if (activePicker) {
        if (e.relatedTarget !== cancelBtn) {
          const fullHex = parseHexField(true);
          if (fullHex && fullHex !== activePicker.currentColor) {
            applySelection(fullHex, fullHex, 50, false);
          }
        }
        customHexInput.value = activePicker.currentColor.slice(1).toUpperCase();
      }
    });
    isolateInputHotkeys(
      customHexInput,
      () => {
        commitHexField(true);
        close();
      },
      cancel
    );

    cancelBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cancel();
    });
    doneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      close();
    });

    const bindTrigger = (triggerEl, cfg) => {
      triggerEl.dataset.gmcColorTrigger = "true";
      triggerEl.addEventListener("click", (e) => {
        e.stopPropagation();
        openForTrigger(triggerEl, cfg);
      });
    };

    const bindSettingTrigger = (triggerEl, label, key, getCurrentColor) => {
      bindTrigger(triggerEl, {
        label,
        getCurrentColor: getCurrentColor || (() => currentSettings[key]),
        getSnapshot: () => ({ color: currentSettings[key], preset: currentSettings.preset }),
        applyColor: (hex, immediate) => {
          currentSettings[key] = hex;
          currentSettings.preset = "custom";
          emitChange(immediate);
        },
        restoreSnapshot: (snap) => {
          currentSettings[key] = snap.color;
          currentSettings.preset = snap.preset;
          emitChange(true);
        }
      });
    };

    return {
      el: popover,
      isOpen,
      close,
      cancel,
      bindTrigger,
      bindSettingTrigger
    };
  }

  /* ========================================================================
     4. Modal Section Builders
     ======================================================================== */

  function buildModalHeader(refsOut, picker, shadow) {
    const header = makeEl("div", "header");
    const titleGroup = makeEl("div", "title-group");
    const logo = makeEl("img", "logo");
    logo.src =
      typeof browser !== "undefined" && browser.runtime && typeof browser.runtime.getURL === "function"
        ? browser.runtime.getURL("icons/icon-32.png")
        : "";
    logo.alt = "Gmail UI Customizer";

    const title = makeEl("span", "title", "Gmail UI Customizer");
    const extManifest =
      typeof browser !== "undefined" &&
      browser.runtime &&
      typeof browser.runtime.getManifest === "function"
        ? browser.runtime.getManifest()
        : null;
    const extVersion = extManifest && typeof extManifest.version === "string" ? extManifest.version.trim() : "";

    titleGroup.appendChild(logo);
    titleGroup.appendChild(title);
    if (extVersion) {
      titleGroup.appendChild(makeEl("span", "version-pill", `v${extVersion}`));
    }
    titleGroup.appendChild(makeEl("span", "live-pill", "Live"));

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

    const enabledSwitch = makeSwitch("gmcEnabledSwitch", "Enable or disable Gmail UI Customizer", (checked) => {
      currentSettings.enabled = checked;
      emitChange(true);
    });
    enabledSwitch.input.setAttribute("aria-label", "Enable or disable Gmail UI Customizer");

    const closeBtn = makeEl("button", "btn close-btn", "X");
    closeBtn.type = "button";
    closeBtn.title = "Close settings (Esc)";
    closeBtn.addEventListener("click", closeModal);

    headerControls.appendChild(exportBtn);
    headerControls.appendChild(importBtn);
    headerControls.appendChild(importFile);
    headerControls.appendChild(resetBtn);
    headerControls.appendChild(enabledSwitch.wrapper);
    headerControls.appendChild(closeBtn);
    header.appendChild(titleGroup);
    header.appendChild(headerControls);

    resetBtn.addEventListener("click", () => {
      picker.close();
      currentSettings = GMC.sanitizeSettings({
        ...GMC.DEFAULT_SETTINGS,
        customThemes: currentSettings.customThemes
      });
      refsOut.statusNote.textContent = "Reset to defaults (saved custom themes kept).";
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
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      refsOut.statusNote.textContent = "Theme exported.";
    });

    importBtn.addEventListener("click", () => importFile.click());
    importFile.addEventListener("change", async () => {
      const file = importFile.files && importFile.files[0];
      if (!file) {
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        refsOut.statusNote.textContent = "Theme file is too large (max 2 MB).";
        importFile.value = "";
        return;
      }
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Invalid theme JSON");
        }
        const existingThemes = Array.isArray(currentSettings.customThemes) ? currentSettings.customThemes.slice() : [];
        let mergedThemes = existingThemes;
        let nextPreset = parsed.preset;
        if (Object.prototype.hasOwnProperty.call(parsed, "customThemes") && Array.isArray(parsed.customThemes)) {
          const sanitizedIncoming = GMC.sanitizeSettings({ customThemes: parsed.customThemes }).customThemes;
          const byLabel = new Map(existingThemes.map((item, idx) => [item.label.toLowerCase(), idx]));
          const byId = new Map(existingThemes.map((item, idx) => [item.id, idx]));
          mergedThemes = existingThemes.slice();
          const maxThemes = GMC.MAX_CUSTOM_THEMES || 24;
          for (const incoming of sanitizedIncoming) {
            const matchIdx = byId.has(incoming.id)
              ? byId.get(incoming.id)
              : (byLabel.has(incoming.label.toLowerCase()) ? byLabel.get(incoming.label.toLowerCase()) : -1);
            if (matchIdx >= 0) {
              if (nextPreset === incoming.id) {
                nextPreset = mergedThemes[matchIdx].id;
              }
              mergedThemes[matchIdx] = { ...incoming, id: mergedThemes[matchIdx].id };
            } else if (mergedThemes.length < maxThemes) {
              const nextIdx = mergedThemes.length;
              mergedThemes.push(incoming);
              byId.set(incoming.id, nextIdx);
              byLabel.set(incoming.label.toLowerCase(), nextIdx);
            }
          }
        }
        const merged = { ...parsed, preset: nextPreset, customThemes: mergedThemes };
        picker.close();
        currentSettings = GMC.sanitizeSettings(merged);
        refsOut.statusNote.textContent = "Theme imported (existing saved themes kept).";
        emitChange(true);
      } catch (_err) {
        refsOut.statusNote.textContent = "Invalid theme JSON file.";
      } finally {
        importFile.value = "";
      }
    });

    refsOut.enabled = enabledSwitch.input;
    return header;
  }

  function buildThemesTab(refsOut, picker) {
    const panel = makeEl("div", "tab-panel");
    panel.dataset.tabPanel = "themes";
    panel.setAttribute("role", "tabpanel");

    const leftCol = makeEl("div", "col");
    const rightCol = makeEl("div", "col");
    const statusNote = makeEl("div", "status-note", "Changes apply immediately. Drag the header to reposition.");

    // Preset Card
    const presetCard = makeEl("div", "card");
    const presetHeader = makeEl("div", "card-header");
    presetHeader.appendChild(makeEl("span", "card-title", "Theme Presets"));
    const presetBadge = makeEl("span", "badge");
    presetHeader.appendChild(presetBadge);

    const presetGrid = makeEl("div", "preset-grid");
    const presetButtons = Object.entries(GMC.PRESETS).map(([key, preset]) => {
      const btn = makeEl("button", "preset-btn");
      btn.type = "button";
      btn.dataset.preset = key;
      const swatch = makeEl("span", "swatch");
      swatch.style.backgroundColor = preset.bgSurface;
      btn.appendChild(swatch);
      btn.appendChild(makeEl("span", "preset-name", preset.label));
      btn.addEventListener("click", () => {
        picker.close();
        currentSettings = GMC.applyThemeColors(currentSettings, preset, key);
        statusNote.textContent = `Applied "${preset.label}" colors (layout settings preserved).`;
        emitChange(true);
      });
      presetGrid.appendChild(btn);
      return btn;
    });

    const shadeOffset = makeRangeRow("Shade Darkness / Lightness", "gmcShadeOffset", -25, 25, 1, "shadeOffset");
    presetCard.appendChild(presetHeader);
    presetCard.appendChild(presetGrid);
    presetCard.appendChild(shadeOffset.row);

    // Saved Custom Themes Card
    const savedThemesCard = makeEl("div", "card");
    const savedThemesHeader = makeEl("div", "card-header");
    savedThemesHeader.appendChild(makeEl("span", "card-title", "Saved Custom Themes"));
    const savedThemesCountBadge = makeEl("span", "badge", "0 saved");
    savedThemesHeader.appendChild(savedThemesCountBadge);

    const customSaveRow = makeEl("div", "custom-save-row");
    const themeNameInput = makeEl("input", "text-input");
    themeNameInput.type = "text";
    themeNameInput.id = "gmcCustomThemeName";
    themeNameInput.maxLength = 32;
    themeNameInput.placeholder = "Custom theme name...";
    const saveThemeBtn = makeEl("button", "btn btn-primary", "Save Theme");
    saveThemeBtn.type = "button";

    const handleSaveCustomTheme = () => {
      const list = Array.isArray(currentSettings.customThemes) ? currentSettings.customThemes.slice() : [];
      let label = themeNameInput.value.trim().replace(/\s+/g, " ").slice(0, 32);
      if (!label) {
        const used = new Set(list.map((t) => t.label.toLowerCase()));
        let idx = 1;
        while (used.has(`custom ${idx}`)) {
          idx += 1;
        }
        label = `Custom ${idx}`;
      }
      const colors = GMC.extractThemeColors(currentSettings);
      const existingIdx = list.findIndex((t) => t.label.toLowerCase() === label.toLowerCase());
      let activeId;
      if (existingIdx >= 0) {
        activeId = list[existingIdx].id;
        list[existingIdx] = { id: activeId, label, ...colors };
        statusNote.textContent = `Updated custom theme "${label}".`;
      } else {
        const maxThemes = GMC.MAX_CUSTOM_THEMES || 24;
        if (list.length >= maxThemes) {
          statusNote.textContent = `Limit of ${maxThemes} saved themes reached.`;
          return;
        }
        activeId = `saved:${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        list.push({ id: activeId, label, ...colors });
        statusNote.textContent = `Saved custom theme "${label}".`;
      }
      themeNameInput.value = "";
      currentSettings = GMC.sanitizeSettings({
        ...currentSettings,
        preset: activeId,
        customThemes: list
      });
      emitChange(true);
    };

    saveThemeBtn.addEventListener("click", handleSaveCustomTheme);
    isolateInputHotkeys(themeNameInput, handleSaveCustomTheme, () => themeNameInput.blur());
    customSaveRow.appendChild(themeNameInput);
    customSaveRow.appendChild(saveThemeBtn);

    const savedThemesGrid = makeEl("div", "saved-themes-grid");
    savedThemesCard.appendChild(savedThemesHeader);
    savedThemesCard.appendChild(customSaveRow);
    savedThemesCard.appendChild(savedThemesGrid);

    // Custom Surface & Text Colors Card
    const colorsCard = makeEl("div", "card");
    const colorsHeader = makeEl("div", "card-header");
    colorsHeader.appendChild(makeEl("span", "card-title", "Custom Surface & Text Colors"));
    const colorsActions = makeEl("div", "card-actions");

    const moreColorsBtn = makeEl("button", "btn", "More Colors");
    moreColorsBtn.type = "button";
    moreColorsBtn.title = "Customize additional GUI and text colors";

    const resetMoreColorsBtn = makeEl("button", "btn", "Auto");
    resetMoreColorsBtn.type = "button";
    resetMoreColorsBtn.title = "Reset extra GUI and text colors to automatic theme values";
    resetMoreColorsBtn.hidden = true;

    const autoContrastBtn = makeEl("button", "btn", "Auto Text");
    autoContrastBtn.type = "button";
    autoContrastBtn.title = "Match text colors for readability against your chosen background";
    autoContrastBtn.addEventListener("click", () => {
      picker.close();
      const lumThreshold = GMC.DARK_SURFACE_LUM_THRESHOLD || 0.42;
      const isDark = GMC.getLuminance(GMC.shiftLightness(currentSettings.bgSurface, currentSettings.shadeOffset)) < lumThreshold;
      const sidebarIsDark = GMC.getLuminance(GMC.shiftLightness(currentSettings.bgSidebar, currentSettings.shadeOffset)) < lumThreshold;
      currentSettings.textPrimary = isDark ? "#e6e9ef" : "#1f2328";
      currentSettings.textMuted = isDark ? "#9aa3b2" : "#59636e";
      currentSettings.sidebarText = sidebarIsDark ? "#dce2ec" : "#24201b";
      currentSettings.sidebarIconColor = currentSettings.sidebarText;
      currentSettings.headerText = "";
      currentSettings.accentText = "";
      currentSettings.preset = "custom";
      emitChange(true);
    });

    colorsActions.appendChild(moreColorsBtn);
    colorsActions.appendChild(resetMoreColorsBtn);
    colorsActions.appendChild(autoContrastBtn);
    colorsHeader.appendChild(colorsActions);

    const colorGrid = makeEl("div", "color-grid");
    const colorSwatches = {};
    const addColorGroup = (defs) => defs.map((cellDef) => {
      const cell = makeEl("button", "color-cell");
      cell.type = "button";
      cell.dataset.colorKey = cellDef.key;
      const swatch = makeEl("span", "swatch-preview");
      const tokenVar = OPTIONAL_TOKEN_MAP[cellDef.key];
      picker.bindSettingTrigger(cell, cellDef.label, cellDef.key, () => {
        if (currentSettings[cellDef.key]) {
          return currentSettings[cellDef.key];
        }
        return tokenVar ? GMC.computeThemeTokens(currentSettings).vars[tokenVar] || "#000000" : "#000000";
      });
      colorSwatches[cellDef.key] = swatch;
      cell.appendChild(makeEl("span", "color-name", cellDef.label));
      cell.appendChild(swatch);
      colorGrid.appendChild(cell);
      return cell;
    });

    const coreColorCells = addColorGroup(COLOR_CELLS);
    const advancedColorCells = addColorGroup(ADVANCED_COLOR_CELLS);
    let showMoreColors = false;

    const syncColorGroupVisibility = () => {
      for (const el of coreColorCells) {
        el.hidden = showMoreColors;
      }
      for (const el of advancedColorCells) {
        el.hidden = !showMoreColors;
      }
      moreColorsBtn.textContent = showMoreColors ? "Core Colors" : "More Colors";
      resetMoreColorsBtn.hidden = !showMoreColors;
    };
    syncColorGroupVisibility();

    moreColorsBtn.addEventListener("click", () => {
      picker.close();
      showMoreColors = !showMoreColors;
      syncColorGroupVisibility();
    });
    resetMoreColorsBtn.addEventListener("click", () => {
      picker.close();
      for (const cellDef of ADVANCED_COLOR_CELLS) {
        currentSettings[cellDef.key] = "";
      }
      currentSettings.preset = "custom";
      emitChange(true);
      statusNote.textContent = "Extra GUI & text colors reset to Auto.";
    });

    colorsCard.appendChild(colorsHeader);
    colorsCard.appendChild(colorGrid);
    colorsCard.appendChild(statusNote);

    leftCol.appendChild(presetCard);
    leftCol.appendChild(savedThemesCard);
    rightCol.appendChild(colorsCard);
    panel.appendChild(leftCol);
    panel.appendChild(rightCol);

    Object.assign(refsOut, {
      presetBadge,
      presetButtons,
      savedThemesCountBadge,
      savedThemesGrid,
      savedThemeItems: [],
      renderedSavedSig: null,
      shadeOffset,
      colorSwatches,
      statusNote
    });

    return panel;
  }

  function buildLayoutTab(refsOut, picker) {
    const panel = makeEl("div", "tab-panel");
    panel.dataset.tabPanel = "layout";
    panel.setAttribute("role", "tabpanel");

    const leftCol = makeEl("div", "col");
    const rightCol = makeEl("div", "col");

    // Roundness & Spacing Card
    const spacingCard = makeEl("div", "card");
    const spacingHeader = makeEl("div", "card-header");
    spacingHeader.appendChild(makeEl("span", "card-title", "Roundness & Spacing"));
    const cornerRadius = makeRangeRow("Corner Roundness", "gmcCornerRadius", 0, 24, 1, "cornerRadius");
    const emailGap = makeRangeRow("Email Gap", "gmcEmailGap", 0, 18, 1, "emailGap");
    const rowPaddingY = makeRangeRow("Row Padding", "gmcRowPaddingY", 2, 18, 1, "rowPaddingY");
    const fontScale = makeRangeRow("Text Scale", "gmcFontScale", 85, 125, 5, "fontScale");
    const spacingGrid = makeEl("div", "slider-grid");
    spacingGrid.appendChild(cornerRadius.row);
    spacingGrid.appendChild(emailGap.row);
    spacingGrid.appendChild(rowPaddingY.row);
    spacingGrid.appendChild(fontScale.row);
    spacingCard.appendChild(spacingHeader);
    spacingCard.appendChild(spacingGrid);

    // GUI Lines Card
    const linesCard = makeEl("div", "card");
    const linesHeader = makeEl("div", "card-header");
    linesHeader.appendChild(makeEl("span", "card-title", "GUI Lines"));
    const lineWidth = makeRangeRow("GUI Thickness", "gmcLineWidth", 0, 4, 0.5, "lineWidth", "Thickness of general GUI lines, panels, and borders");
    const emailLineWidth = makeRangeRow("Email List Lines", "gmcEmailLineWidth", 0, 4, 0.5, "emailLineWidth", "Thickness of border lines between or around email listings");
    const lineOpacity = makeRangeRow("Line Opacity", "gmcLineOpacity", 0, 100, 5, "lineOpacity", "", 100);

    const lineColorCell = makeEl("div", "inline-color-row inline-color-cell");
    const lineColorLabel = makeEl("label", "", "Line Color");
    lineColorLabel.htmlFor = "gmcLineColor";
    const lineColorBtn = makeEl("button", "swatch-btn");
    lineColorBtn.type = "button";
    lineColorBtn.id = "gmcLineColor";
    lineColorBtn.title = "Pick GUI line color";
    const lineColorSwatch = makeEl("span", "swatch-preview");
    const lineColorHex = makeEl("span", "hex-code");
    lineColorBtn.appendChild(lineColorSwatch);
    lineColorBtn.appendChild(lineColorHex);
    picker.bindSettingTrigger(lineColorBtn, "Line Color", "lineColor");
    lineColorCell.appendChild(lineColorLabel);
    lineColorCell.appendChild(lineColorBtn);

    const lineSliderGrid = makeEl("div", "slider-grid");
    lineSliderGrid.appendChild(lineWidth.row);
    lineSliderGrid.appendChild(emailLineWidth.row);
    lineSliderGrid.appendChild(lineColorCell);
    lineSliderGrid.appendChild(lineOpacity.row);
    linesCard.appendChild(linesHeader);
    linesCard.appendChild(lineSliderGrid);

    // Email Body Styling Card
    const emailCard = makeEl("div", "card");
    const emailHeader = makeEl("div", "card-header");
    emailHeader.appendChild(makeEl("span", "card-title", "Email Body Styling"));
    const modeGrid = makeEl("div", "mode-grid");
    const emailModes = [
      { id: "theme", label: "Theme Colors" },
      { id: "invert", label: "Adaptive Invert" },
      { id: "native", label: "Original" }
    ];
    const emailModeButtons = emailModes.map((m) => {
      const btn = makeEl("button", "mode-btn", m.label);
      btn.type = "button";
      btn.dataset.emailMode = m.id;
      btn.addEventListener("click", () => {
        currentSettings.emailBodyMode = m.id;
        emitChange(true);
      });
      modeGrid.appendChild(btn);
      return btn;
    });
    emailCard.appendChild(emailHeader);
    emailCard.appendChild(modeGrid);

    // Sidebar Sizes Card
    const sidebarScaleCard = makeEl("div", "card");
    const sidebarScaleHeader = makeEl("div", "card-header");
    sidebarScaleHeader.appendChild(makeEl("span", "card-title", "Sidebar Sizes"));
    const sidebarFontScale = makeRangeRow("Sidebar Text", "gmcSidebarFontScale", 85, 150, 5, "sidebarFontScale");
    const sidebarCountScale = makeRangeRow("Inbox Counts", "gmcSidebarCountScale", 85, 175, 5, "sidebarCountScale");
    const sidebarIconScale = makeRangeRow("Sidebar Icons", "gmcSidebarIconScale", 85, 150, 5, "sidebarIconScale");
    const composeBtnScale = makeRangeRow("Compose Scale", "gmcComposeBtnScale", 75, 150, 5, "composeBtnScale");
    const sidebarScaleGrid = makeEl("div", "slider-grid");
    sidebarScaleGrid.appendChild(sidebarFontScale.row);
    sidebarScaleGrid.appendChild(sidebarCountScale.row);
    sidebarScaleGrid.appendChild(sidebarIconScale.row);
    sidebarScaleGrid.appendChild(composeBtnScale.row);
    sidebarScaleCard.appendChild(sidebarScaleHeader);
    sidebarScaleCard.appendChild(sidebarScaleGrid);

    // Gmail Header Logo Card
    const logoCard = makeEl("div", "card");
    const logoHeader = makeEl("div", "card-header");
    logoHeader.appendChild(makeEl("span", "card-title", "Gmail Header Logo"));
    const logoBadge = makeEl("span", "badge");
    logoHeader.appendChild(logoBadge);

    const logoGrid = makeEl("div", "logo-grid");
    const logoButtons = (GMC.HEADER_LOGOS || []).map((logoItem) => {
      const btn = makeEl("button", logoItem.id === "terminal" ? "logo-btn logo-btn-mono" : "logo-btn");
      btn.type = "button";
      btn.dataset.headerLogo = logoItem.id;
      if (typeof GMC.createLogoSvg === "function") {
        const previewSvg = GMC.createLogoSvg(logoItem.id, document, 18, 14);
        if (previewSvg) {
          btn.appendChild(previewSvg);
        }
      }
      btn.appendChild(makeEl("span", "", logoItem.label));
      btn.addEventListener("click", () => {
        currentSettings.headerLogo = logoItem.id;
        emitChange(true);
      });
      logoGrid.appendChild(btn);
      return btn;
    });
    logoCard.appendChild(logoHeader);
    logoCard.appendChild(logoGrid);

    // Top Bar Shortcut Card
    const shortcutCard = makeEl("div", "card");
    const shortcutToggle = makeToggleRow(
      "Show Settings Button in Top Bar",
      "gmcShowHeaderBtn",
      "Show or hide the extension Settings button next to Gmail's Settings gear",
      (checked) => {
        currentSettings.showHeaderButton = checked;
        emitChange(true);
      }
    );
    shortcutCard.appendChild(shortcutToggle.row);

    // Full-Width Compose Button Pill Card
    const composeCard = makeEl("div", "card tab-panel-full");
    const composeHeader = makeEl("div", "card-header");
    composeHeader.appendChild(makeEl("span", "card-title", "Compose Button"));
    const composeResetBtn = makeEl("button", "btn", "Reset");
    composeResetBtn.type = "button";
    composeResetBtn.title = "Reset Compose button to Compact Pill defaults (36px, Auto width, Pill)";
    composeResetBtn.addEventListener("click", () => {
      currentSettings.composeBtnHeight = GMC.DEFAULT_SETTINGS.composeBtnHeight;
      currentSettings.composeBtnWidth = GMC.DEFAULT_SETTINGS.composeBtnWidth;
      currentSettings.composeBtnRadius = GMC.DEFAULT_SETTINGS.composeBtnRadius;
      emitChange(true);
    });
    composeHeader.appendChild(composeResetBtn);

    const composeBtnHeight = makeRangeRow("Height", "gmcComposeBtnHeight", 28, 56, 2, "composeBtnHeight", "Compose button height (default 36 px compact pill)");
    const composeBtnWidth = makeRangeRow("Width", "gmcComposeBtnWidth", 49, 100, 1, null, "Width relative to sidebar Inbox pill (drag left for Auto, right up to 100% matching Inbox)");
    composeBtnWidth.row.classList.add("compose-width-row");
    composeBtnWidth.input.addEventListener("input", () => {
      const val = Number(composeBtnWidth.input.value);
      currentSettings.composeBtnWidth = val <= 49 ? 0 : val;
      emitChange(false);
    });
    const composeBtnRadius = makeRangeRow("Roundness", "gmcComposeBtnRadius", 4, 28, 2, "composeBtnRadius", "Corner radius (values >= half the height form a full pill)");

    const composeSliderGrid = makeEl("div", "compose-slider-grid");
    composeSliderGrid.appendChild(composeBtnHeight.row);
    composeSliderGrid.appendChild(composeBtnWidth.row);
    composeSliderGrid.appendChild(composeBtnRadius.row);

    const composePreviewBar = makeEl("div", "compose-preview-bar");
    const composePreviewSlot = makeEl("div", "compose-preview-slot");
    const composePreviewBtn = makeEl("span", "compose-preview-btn");
    composePreviewBtn.setAttribute("aria-hidden", "true");
    const pencilSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    pencilSvg.setAttribute("viewBox", "0 0 24 24");
    pencilSvg.setAttribute("fill", "none");
    pencilSvg.setAttribute("stroke", "currentColor");
    pencilSvg.setAttribute("stroke-width", "2.1");
    pencilSvg.setAttribute("stroke-linecap", "round");
    pencilSvg.setAttribute("stroke-linejoin", "round");
    const p1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p1.setAttribute("d", "M12 20h9");
    const p2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p2.setAttribute("d", "M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z");
    pencilSvg.appendChild(p1);
    pencilSvg.appendChild(p2);
    composePreviewBtn.appendChild(pencilSvg);
    composePreviewBtn.appendChild(makeEl("span", "", "Compose"));
    composePreviewSlot.appendChild(composePreviewBtn);
    const composePreviewRef = makeEl("div", "compose-preview-ref", "Inbox pill width reference");
    composePreviewRef.setAttribute("aria-hidden", "true");
    composePreviewSlot.appendChild(composePreviewRef);
    composePreviewBar.appendChild(composePreviewSlot);
    composePreviewBar.appendChild(makeEl("span", "helper-text", "Live preview · Collapses cleanly to a circle in narrow rail"));

    composeCard.appendChild(composeHeader);
    composeCard.appendChild(composeSliderGrid);
    composeCard.appendChild(composePreviewBar);

    leftCol.appendChild(spacingCard);
    leftCol.appendChild(linesCard);
    leftCol.appendChild(emailCard);
    rightCol.appendChild(sidebarScaleCard);
    rightCol.appendChild(logoCard);
    rightCol.appendChild(shortcutCard);
    panel.appendChild(leftCol);
    panel.appendChild(rightCol);
    panel.appendChild(composeCard);

    Object.assign(refsOut, {
      cornerRadius,
      emailGap,
      rowPaddingY,
      fontScale,
      lineWidth,
      emailLineWidth,
      lineOpacity,
      lineColorBtn,
      lineColorSwatch,
      lineColorHex,
      emailModeButtons,
      sidebarFontScale,
      sidebarIconScale,
      sidebarCountScale,
      composeBtnScale,
      composeBtnHeight,
      composeBtnWidth,
      composeBtnRadius,
      composePreviewBar,
      composePreviewBtn,
      composePreviewIcon: pencilSvg,
      logoBadge,
      logoButtons,
      showHeaderButton: shortcutToggle.input
    });

    return panel;
  }

  function buildUnreadTab(refsOut, picker) {
    const panel = makeEl("div", "tab-panel");
    panel.dataset.tabPanel = "unread";
    panel.setAttribute("role", "tabpanel");

    const leftCol = makeEl("div", "col");
    const rightCol = makeEl("div", "col");

    // Highlight Color & Tint Card
    const unreadColorCard = makeEl("div", "card");
    const unreadColorHeader = makeEl("div", "card-header");
    unreadColorHeader.appendChild(makeEl("span", "card-title", "Highlight Color & Tint"));

    const matchAccentToggle = makeToggleRow("Match Theme Accent Color", "gmcUnreadUseAccent", "", (checked) => {
      currentSettings.unreadUseAccentColor = checked;
      emitChange(true);
    });

    const customUnreadRow = makeEl("div", "inline-color-row");
    const customUnreadLabel = makeEl("label", "toggle-label", "Unread Highlight Color");
    customUnreadLabel.htmlFor = "gmcUnreadColor";
    const unreadColorBtn = makeEl("button", "swatch-btn");
    unreadColorBtn.type = "button";
    unreadColorBtn.id = "gmcUnreadColor";
    unreadColorBtn.title = "Pick unread highlight color";
    const unreadColorSwatch = makeEl("span", "swatch-preview");
    const unreadColorHex = makeEl("span", "hex-code");
    unreadColorBtn.appendChild(unreadColorSwatch);
    unreadColorBtn.appendChild(unreadColorHex);
    picker.bindTrigger(unreadColorBtn, {
      label: "Unread Highlight Color",
      getCurrentColor: () => GMC.computeThemeTokens(currentSettings).vars["--gmc-unread-accent"],
      getSnapshot: () => ({
        color: currentSettings.unreadAccentColor,
        useAccent: currentSettings.unreadUseAccentColor
      }),
      applyColor: (hex, immediate) => {
        currentSettings.unreadUseAccentColor = false;
        currentSettings.unreadAccentColor = hex;
        emitChange(immediate);
      },
      restoreSnapshot: (snap) => {
        currentSettings.unreadAccentColor = snap.color;
        currentSettings.unreadUseAccentColor = snap.useAccent;
        emitChange(true);
      }
    });
    customUnreadRow.appendChild(customUnreadLabel);
    customUnreadRow.appendChild(unreadColorBtn);

    const unreadBgBoost = makeRangeRow("Unread Background Boost", "gmcUnreadBgBoost", 0, 40, 5, "unreadBgBoost");
    const unreadBorderToggle = makeToggleRow(
      "Highlight Unread Card Border",
      "gmcUnreadBorder",
      "Adds an accent-tinted border around unread rows (especially visible with Email Gap)",
      (checked) => {
        currentSettings.unreadBorderBoost = checked;
        emitChange(true);
      }
    );

    unreadColorCard.appendChild(unreadColorHeader);
    unreadColorCard.appendChild(matchAccentToggle.row);
    unreadColorCard.appendChild(customUnreadRow);
    unreadColorCard.appendChild(unreadBgBoost.row);
    unreadColorCard.appendChild(unreadBorderToggle.row);
    leftCol.appendChild(unreadColorCard);

    // Unread Indicators Card
    const unreadMarkersCard = makeEl("div", "card");
    const unreadMarkersHeader = makeEl("div", "card-header");
    unreadMarkersHeader.appendChild(makeEl("span", "card-title", "Unread Indicators"));
    const unreadQuickActions = makeEl("div", "card-actions");

    const unreadBalancedBtn = makeEl("button", "btn", "Balanced");
    unreadBalancedBtn.type = "button";
    unreadBalancedBtn.title = "Apply a clean left bar, dot, accent timestamp, and subtle background boost";
    unreadBalancedBtn.addEventListener("click", () => {
      picker.close();
      currentSettings.unreadStripeWidth = 3;
      currentSettings.unreadDot = true;
      currentSettings.unreadTimeMode = "accent";
      currentSettings.unreadBgBoost = 15;
      currentSettings.unreadBorderBoost = false;
      emitChange(true);
    });

    const unreadResetBtn = makeEl("button", "btn btn-danger", "Clear");
    unreadResetBtn.type = "button";
    unreadResetBtn.title = "Turn off extra unread highlights";
    unreadResetBtn.addEventListener("click", () => {
      picker.close();
      currentSettings.unreadUseAccentColor = GMC.DEFAULT_SETTINGS.unreadUseAccentColor;
      currentSettings.unreadAccentColor = currentSettings.accentColor;
      currentSettings.unreadStripeWidth = 0;
      currentSettings.unreadDot = false;
      currentSettings.unreadTimeMode = "none";
      currentSettings.unreadBorderBoost = false;
      currentSettings.unreadBgBoost = 0;
      emitChange(true);
    });

    unreadQuickActions.appendChild(unreadBalancedBtn);
    unreadQuickActions.appendChild(unreadResetBtn);
    unreadMarkersHeader.appendChild(unreadQuickActions);

    const unreadStripeWidth = makeRangeRow("Left Accent Stripe", "gmcUnreadStripeWidth", 0, 6, 1, "unreadStripeWidth");
    const unreadDotToggle = makeToggleRow("Unread Dot Next to Sender", "gmcUnreadDot", "", (checked) => {
      currentSettings.unreadDot = checked;
      emitChange(true);
    });

    const timeModeLabel = makeEl("div", "control-label-group");
    timeModeLabel.appendChild(makeEl("span", "", "Timestamp & NEW Badge"));
    const timeModeGrid = makeEl("div", "time-mode-grid");
    const unreadTimeButtons = (GMC.UNREAD_TIME_MODES || []).map((modeDef) => {
      const btn = makeEl("button", "mode-btn", modeDef.label);
      btn.type = "button";
      btn.dataset.unreadTime = modeDef.id;
      btn.addEventListener("click", () => {
        currentSettings.unreadTimeMode = modeDef.id;
        emitChange(true);
      });
      timeModeGrid.appendChild(btn);
      return btn;
    });

    unreadMarkersCard.appendChild(unreadMarkersHeader);
    unreadMarkersCard.appendChild(unreadStripeWidth.row);
    unreadMarkersCard.appendChild(unreadDotToggle.row);
    unreadMarkersCard.appendChild(timeModeLabel);
    unreadMarkersCard.appendChild(timeModeGrid);
    rightCol.appendChild(unreadMarkersCard);

    // Full-Width Live Preview Card
    const unreadPreviewCard = makeEl("div", "card tab-panel-full");
    const unreadPreviewHeader = makeEl("div", "card-header");
    unreadPreviewHeader.appendChild(makeEl("span", "card-title", "Live Preview (Unread vs. Read)"));
    unreadPreviewHeader.appendChild(makeEl("span", "helper-text", "Updates live with your active theme & layout settings"));

    const buildPreviewRow = (isUnread, senderText, subjectText, snippetText, timeText) => {
      const row = makeEl("div", isUnread ? "unread-preview-row is-unread" : "unread-preview-row");
      const iconsWrap = makeEl("span", "preview-icons");
      iconsWrap.setAttribute("aria-hidden", "true");
      iconsWrap.appendChild(makePreviewIcon("checkbox"));
      iconsWrap.appendChild(makePreviewIcon("star"));
      row.appendChild(iconsWrap);

      const senderWrap = makeEl("span", "preview-sender-wrap");
      if (isUnread) {
        senderWrap.appendChild(makeEl("span", "preview-dot"));
      }
      senderWrap.appendChild(makeEl("span", "preview-sender", senderText));
      row.appendChild(senderWrap);

      const bodySpan = makeEl("span", "preview-body");
      bodySpan.appendChild(makeEl("span", "preview-subject", subjectText));
      bodySpan.appendChild(makeEl("span", "preview-snippet", ` - ${snippetText}`));
      row.appendChild(bodySpan);
      const timeWrap = makeEl("span", "preview-time-wrap");
      if (isUnread) {
        timeWrap.appendChild(makeEl("span", "preview-new-badge", "NEW"));
      }
      timeWrap.appendChild(makeEl("span", "preview-time-text", timeText));
      row.appendChild(timeWrap);
      return row;
    };

    const unreadPreviewBox = makeEl("div", "unread-preview-list");
    const unreadPreviewRow = buildPreviewRow(
      true,
      "Maya Lin",
      "Release checklist ready for final review",
      "All dark contrast and spacing checks passed cleanly.",
      "10:14 AM"
    );
    const readPreviewRow = buildPreviewRow(
      false,
      "Alex Rivera",
      "Re: Theme palette notes",
      "Let's keep read message titles clear and legible.",
      "Yesterday"
    );
    unreadPreviewBox.appendChild(unreadPreviewRow);
    unreadPreviewBox.appendChild(readPreviewRow);
    unreadPreviewCard.appendChild(unreadPreviewHeader);
    unreadPreviewCard.appendChild(unreadPreviewBox);

    panel.appendChild(leftCol);
    panel.appendChild(rightCol);
    panel.appendChild(unreadPreviewCard);

    Object.assign(refsOut, {
      unreadUseAccent: matchAccentToggle.input,
      unreadColorBtn,
      unreadColorSwatch,
      unreadColorHex,
      unreadBgBoost,
      unreadBorderBoost: unreadBorderToggle.input,
      unreadStripeWidth,
      unreadDot: unreadDotToggle.input,
      unreadTimeButtons,
      unreadPreviewBox,
      unreadPreviewRow
    });

    return panel;
  }

  function buildFaviconTab(refsOut, picker) {
    const panel = makeEl("div", "tab-panel");
    const leftCol = makeEl("div", "col");
    const rightCol = makeEl("div", "col");

    // Icon Style Card
    const styleCard = makeEl("div", "card");
    const styleHeader = makeEl("div", "card-header");
    styleHeader.appendChild(makeEl("span", "card-title", "Favicon Style"));
    const styleBadge = makeEl("span", "badge", "Default");
    styleHeader.appendChild(styleBadge);

    const styleGrid = makeEl("div", "favicon-style-grid");
    const styleButtons = (GMC.FAVICON_STYLES || []).map((item) => {
      const btn = makeEl("button", "favicon-style-btn");
      btn.type = "button";
      btn.dataset.faviconStyle = item.id;
      btn.title = item.label;
      btn.setAttribute("aria-label", item.label);
      const thumb = makeEl("span", "favicon-style-thumb");
      btn.appendChild(thumb);
      const shortLabel = item.id === "tile" ? "Tile" : (item.id === "folded" ? "Folded" : (item.id === "solid" ? "Solid" : item.label));
      btn.appendChild(makeEl("span", "", shortLabel));
      btn.addEventListener("click", () => {
        currentSettings.faviconStyle = item.id;
        emitChange(true);
      });
      styleGrid.appendChild(btn);
      return { id: item.id, btn, thumb };
    });

    styleCard.appendChild(styleHeader);
    styleCard.appendChild(styleGrid);
    leftCol.appendChild(styleCard);

    // Badge Options Card
    const badgeCard = makeEl("div", "card");
    const badgeHeader = makeEl("div", "card-header");
    badgeHeader.appendChild(makeEl("span", "card-title", "Unread Badge"));
    const badgeResetBtn = makeEl("button", "btn", "Reset");
    badgeResetBtn.type = "button";
    badgeResetBtn.addEventListener("click", () => {
      picker.close();
      currentSettings.faviconBadgeMode = GMC.DEFAULT_SETTINGS.faviconBadgeMode;
      currentSettings.faviconBadgeColorMode = GMC.DEFAULT_SETTINGS.faviconBadgeColorMode;
      currentSettings.faviconBadgeColor = GMC.DEFAULT_SETTINGS.faviconBadgeColor;
      currentSettings.faviconBadgeTextColorMode = GMC.DEFAULT_SETTINGS.faviconBadgeTextColorMode;
      currentSettings.faviconBadgeTextColor = GMC.DEFAULT_SETTINGS.faviconBadgeTextColor;
      currentSettings.faviconBadgeScale = GMC.DEFAULT_SETTINGS.faviconBadgeScale;
      emitChange(true);
    });
    badgeHeader.appendChild(badgeResetBtn);

    const badgeModeLabel = makeEl("div", "control-label-group");
    badgeModeLabel.appendChild(makeEl("span", "", "Badge Display"));
    const badgeModeGrid = makeEl("div", "favicon-badge-grid");
    const badgeModeButtons = (GMC.FAVICON_BADGE_MODES || []).map((m) => {
      const btn = makeEl("button", "mode-btn", m.label);
      btn.type = "button";
      btn.dataset.faviconBadgeMode = m.id;
      btn.addEventListener("click", () => {
        currentSettings.faviconBadgeMode = m.id;
        emitChange(true);
      });
      badgeModeGrid.appendChild(btn);
      return btn;
    });

    const badgeColorModeLabel = makeEl("div", "control-label-group");
    badgeColorModeLabel.appendChild(makeEl("span", "", "Badge Color"));
    const badgeColorModeGrid = makeEl("div", "favicon-badge-grid");
    const badgeColorModeButtons = (GMC.FAVICON_BADGE_COLOR_MODES || []).map((m) => {
      const btn = makeEl("button", "mode-btn", m.label);
      btn.type = "button";
      btn.dataset.faviconBadgeColorMode = m.id;
      btn.addEventListener("click", () => {
        currentSettings.faviconBadgeColorMode = m.id;
        emitChange(true);
      });
      badgeColorModeGrid.appendChild(btn);
      return btn;
    });

    const customBadgeRow = makeEl("div", "inline-color-row");
    customBadgeRow.title = "Pick a custom badge color (switches Badge Color mode to Custom)";
    const customBadgeLabel = makeEl("label", "toggle-label", "Custom Badge Color");
    customBadgeLabel.htmlFor = "gmcFaviconBadgeColor";
    const badgeColorBtn = makeEl("button", "swatch-btn");
    badgeColorBtn.type = "button";
    badgeColorBtn.id = "gmcFaviconBadgeColor";
    const badgeColorSwatch = makeEl("span", "swatch-preview");
    const badgeColorHex = makeEl("span", "hex-code");
    badgeColorBtn.appendChild(badgeColorSwatch);
    badgeColorBtn.appendChild(badgeColorHex);
    picker.bindTrigger(badgeColorBtn, {
      label: "Favicon Badge Color",
      getCurrentColor: () => {
        const pal = GMC.resolveFaviconPalette(currentSettings);
        return GMC.resolveFaviconBadgeColors(currentSettings, pal).fill;
      },
      getSnapshot: () => ({
        color: currentSettings.faviconBadgeColor,
        mode: currentSettings.faviconBadgeColorMode
      }),
      applyColor: (hex, immediate) => {
        currentSettings.faviconBadgeColorMode = "custom";
        currentSettings.faviconBadgeColor = hex;
        emitChange(immediate);
      },
      restoreSnapshot: (snap) => {
        currentSettings.faviconBadgeColor = snap.color;
        currentSettings.faviconBadgeColorMode = snap.mode;
        emitChange(true);
      }
    });
    customBadgeRow.appendChild(customBadgeLabel);
    customBadgeRow.appendChild(badgeColorBtn);

    const badgeTextRow = makeEl("div", "inline-color-row");
    badgeTextRow.title = "Pick badge number color or click Auto for contrast-matched text";
    const badgeTextLabel = makeEl("label", "toggle-label", "Badge Number Color");
    badgeTextLabel.htmlFor = "gmcFaviconBadgeTextColor";
    const badgeTextControls = makeEl("div", "card-actions");
    const badgeTextAutoBtn = makeEl("button", "btn", "Auto");
    badgeTextAutoBtn.type = "button";
    badgeTextAutoBtn.title = "Use automatic contrast text color";
    badgeTextAutoBtn.addEventListener("click", () => {
      picker.close();
      currentSettings.faviconBadgeTextColorMode = "auto";
      emitChange(true);
    });
    const badgeTextColorBtn = makeEl("button", "swatch-btn");
    badgeTextColorBtn.type = "button";
    badgeTextColorBtn.id = "gmcFaviconBadgeTextColor";
    const badgeTextColorSwatch = makeEl("span", "swatch-preview");
    const badgeTextColorHex = makeEl("span", "hex-code");
    badgeTextColorBtn.appendChild(badgeTextColorSwatch);
    badgeTextColorBtn.appendChild(badgeTextColorHex);
    picker.bindTrigger(badgeTextColorBtn, {
      label: "Badge Number Color",
      getCurrentColor: () => {
        const pal = GMC.resolveFaviconPalette(currentSettings);
        return GMC.resolveFaviconBadgeColors(currentSettings, pal).ink;
      },
      getSnapshot: () => ({
        color: currentSettings.faviconBadgeTextColor,
        mode: currentSettings.faviconBadgeTextColorMode
      }),
      applyColor: (hex, immediate) => {
        currentSettings.faviconBadgeTextColorMode = "custom";
        currentSettings.faviconBadgeTextColor = hex;
        emitChange(immediate);
      },
      restoreSnapshot: (snap) => {
        currentSettings.faviconBadgeTextColor = snap.color;
        currentSettings.faviconBadgeTextColorMode = snap.mode;
        emitChange(true);
      }
    });
    badgeTextControls.appendChild(badgeTextAutoBtn);
    badgeTextControls.appendChild(badgeTextColorBtn);
    badgeTextRow.appendChild(badgeTextLabel);
    badgeTextRow.appendChild(badgeTextControls);

    const badgeScale = makeRangeRow(
      "Badge Size",
      "gmcFaviconBadgeScale",
      100,
      200,
      5,
      "faviconBadgeScale",
      "Adjust unread badge size on the favicon (100% standard up to 200% extra large)"
    );

    badgeCard.appendChild(badgeHeader);
    badgeCard.appendChild(badgeModeLabel);
    badgeCard.appendChild(badgeModeGrid);
    badgeCard.appendChild(badgeColorModeLabel);
    badgeCard.appendChild(badgeColorModeGrid);
    badgeCard.appendChild(customBadgeRow);
    badgeCard.appendChild(badgeTextRow);
    badgeCard.appendChild(badgeScale.row);
    leftCol.appendChild(badgeCard);

    // Favicon Preset Card (Match Theme + all 10 Presets)
    const presetCard = makeEl("div", "card");
    const presetHeader = makeEl("div", "card-header");
    presetHeader.appendChild(makeEl("span", "card-title", "Favicon Color Preset"));
    const presetBadge = makeEl("span", "badge", "Match Theme");
    presetHeader.appendChild(presetBadge);

    const presetGrid = makeEl("div", "favicon-preset-grid");
    const makePresetBtn = (id, label, colorA, colorB) => {
      const btn = makeEl("button", "favicon-preset-btn");
      btn.type = "button";
      btn.dataset.faviconPreset = id;
      btn.title = label;
      btn.setAttribute("aria-label", label);
      const dots = makeEl("span", "favicon-preset-dots");
      const dotA = makeEl("span", "favicon-preset-dot");
      dotA.style.backgroundColor = colorA;
      const dotB = makeEl("span", "favicon-preset-dot");
      dotB.style.backgroundColor = colorB;
      dots.appendChild(dotA);
      dots.appendChild(dotB);
      btn.appendChild(dots);
      btn.appendChild(makeEl("span", "favicon-preset-label", label));
      btn.addEventListener("click", () => {
        currentSettings.faviconPreset = id;
        emitChange(true);
      });
      presetGrid.appendChild(btn);
      return { id, btn, dotA, dotB };
    };

    const presetButtons = [
      makePresetBtn("auto", "Match Active Theme", currentSettings.bgSurface, currentSettings.accentColor)
    ];
    for (const [id, p] of Object.entries(GMC.PRESETS || {})) {
      presetButtons.push(makePresetBtn(id, p.label, p.bgSurface, p.accentColor));
    }

    presetCard.appendChild(presetHeader);
    presetCard.appendChild(presetGrid);
    rightCol.appendChild(presetCard);

    // Favicon Size Card (balances right column without increasing modal height)
    const iconSizeCard = makeEl("div", "card");
    const iconSizeHeader = makeEl("div", "card-header");
    iconSizeHeader.appendChild(makeEl("span", "card-title", "Favicon Size"));
    const iconSizeResetBtn = makeEl("button", "btn", "Reset");
    iconSizeResetBtn.type = "button";
    iconSizeResetBtn.title = "Reset favicon icon size to 100% (max browser tab slot size)";
    iconSizeResetBtn.addEventListener("click", () => {
      currentSettings.faviconIconScale = GMC.DEFAULT_SETTINGS.faviconIconScale;
      emitChange(true);
    });
    iconSizeHeader.appendChild(iconSizeResetBtn);
    const iconScale = makeRangeRow(
      "Icon Scale",
      "gmcFaviconIconScale",
      50,
      100,
      5,
      "faviconIconScale",
      "Scales the icon artwork inside the fixed browser tab slot (100% is the maximum size browsers allow)"
    );
    const iconSizeNote = makeEl(
      "span",
      "helper-text",
      "Browser tabs cap the slot at 100% (16px); lower values shrink the icon inside it."
    );
    iconSizeCard.appendChild(iconSizeHeader);
    iconSizeCard.appendChild(iconScale.row);
    iconSizeCard.appendChild(iconSizeNote);
    rightCol.appendChild(iconSizeCard);

    // Full-Width Live Preview Card
    const previewCard = makeEl("div", "card tab-panel-full");
    const previewHeader = makeEl("div", "card-header");
    previewHeader.appendChild(makeEl("span", "card-title", "Live Favicon Preview"));
    previewHeader.appendChild(makeEl("span", "helper-text", "Icons fill the full tab slot; badge updates live from Gmail's unread count"));

    const previewStrip = makeEl("div", "favicon-preview-strip");
    const previewCells = [
      { id: "clean", label: "No Unread", count: 0, size: 34 },
      { id: "c3", label: "3 Unread", count: 3, size: 34 },
      { id: "c24", label: "24 Unread", count: 24, size: 34 },
      { id: "c120", label: "99+ Overflow", count: 120, size: 34 },
      { id: "s16", label: "Tab 16px", count: 3, size: 16 },
      { id: "s32", label: "HiDPI 32px", count: 24, size: 32 }
    ].map((spec) => {
      const cell = makeEl("div", "favicon-preview-cell");
      const iconSlot = makeEl("div", "favicon-preview-icon");
      cell.appendChild(iconSlot);
      cell.appendChild(makeEl("span", "", spec.label));
      previewStrip.appendChild(cell);
      return { ...spec, iconSlot };
    });

    previewCard.appendChild(previewHeader);
    previewCard.appendChild(previewStrip);

    panel.appendChild(leftCol);
    panel.appendChild(rightCol);
    panel.appendChild(previewCard);

    Object.assign(refsOut, {
      faviconStyleBadge: styleBadge,
      faviconStyleButtons: styleButtons,
      faviconBadgeModeButtons: badgeModeButtons,
      faviconBadgeColorModeButtons: badgeColorModeButtons,
      faviconBadgeColorSwatch: badgeColorSwatch,
      faviconBadgeColorHex: badgeColorHex,
      faviconBadgeTextAutoBtn: badgeTextAutoBtn,
      faviconBadgeTextColorSwatch: badgeTextColorSwatch,
      faviconBadgeTextColorHex: badgeTextColorHex,
      faviconBadgeScale: badgeScale,
      faviconIconScale: iconScale,
      faviconPresetBadge: presetBadge,
      faviconPresetButtons: presetButtons,
      faviconPreviewCells: previewCells,
      renderedFaviconSig: ""
    });

    return panel;
  }

  /* ========================================================================
     5. Modal Rendering & Saved Theme Grid
     ======================================================================== */

  function getSavedThemesRenderSig(list) {
    return list.map((t) => `${t.id}\0${t.label}\0${t.bgSurface}\0${t.accentColor}`).join("\n");
  }

  function renderSavedThemesGrid(savedThemes) {
    if (!refs || !refs.savedThemesGrid) {
      return;
    }
    const savedSig = getSavedThemesRenderSig(savedThemes);
    if (refs.renderedSavedSig === savedSig) {
      return;
    }
    refs.renderedSavedSig = savedSig;
    refs.savedThemesGrid.textContent = "";
    refs.savedThemeItems = [];

    if (savedThemes.length === 0) {
      refs.savedThemesGrid.appendChild(
        makeEl("div", "empty-hint", "Adjust colors on the right and save a custom theme.")
      );
      return;
    }

    for (const themeItem of savedThemes) {
      const themeId = themeItem.id;
      const itemWrap = makeEl("div", "saved-theme-item");
      itemWrap.dataset.savedPreset = themeId;

      const applyBtn = makeEl("button", "saved-theme-apply");
      applyBtn.type = "button";
      applyBtn.title = `Apply ${themeItem.label}`;
      const swatch = makeEl("span", "swatch");
      swatch.style.backgroundColor = themeItem.bgSurface;
      swatch.style.borderColor = themeItem.accentColor;
      applyBtn.appendChild(swatch);
      applyBtn.appendChild(makeEl("span", "preset-name", themeItem.label));
      applyBtn.addEventListener("click", () => {
        if (typeof refs.closeColorPicker === "function") {
          refs.closeColorPicker();
        }
        const latestItem = (currentSettings.customThemes || []).find((entry) => entry.id === themeId) || themeItem;
        currentSettings = GMC.applyThemeColors(currentSettings, latestItem, themeId);
        refs.statusNote.textContent = `Applied "${latestItem.label}" colors.`;
        emitChange(true);
      });

      const delBtn = makeEl("button", "saved-theme-del", "x");
      delBtn.type = "button";
      delBtn.title = `Delete ${themeItem.label}`;
      delBtn.setAttribute("aria-label", `Delete theme ${themeItem.label}`);
      delBtn.addEventListener("click", () => {
        const nextList = (currentSettings.customThemes || []).filter((entry) => entry.id !== themeId);
        const nextPreset = currentSettings.preset === themeId ? "custom" : currentSettings.preset;
        currentSettings = GMC.sanitizeSettings({
          ...currentSettings,
          preset: nextPreset,
          customThemes: nextList
        });
        refs.statusNote.textContent = `Deleted "${themeItem.label}".`;
        emitChange(true);
      });

      itemWrap.appendChild(applyBtn);
      itemWrap.appendChild(delBtn);
      refs.savedThemesGrid.appendChild(itemWrap);
      refs.savedThemeItems.push(itemWrap);
    }
  }

  function renderUnreadPreview(tokens, s) {
    if (!refs.unreadPreviewBox || !refs.unreadPreviewRow) {
      return;
    }
    const boxStyle = refs.unreadPreviewBox.style;
    boxStyle.setProperty("--gmc-u-canvas", tokens.vars["--gmc-bg-canvas"]);
    boxStyle.setProperty("--gmc-u-surface", tokens.vars["--gmc-bg-surface"]);
    boxStyle.setProperty("--gmc-u-unread", tokens.vars["--gmc-bg-unread"]);
    boxStyle.setProperty("--gmc-u-hover", tokens.vars["--gmc-bg-hover"]);
    boxStyle.setProperty("--gmc-u-text", tokens.vars["--gmc-text-primary"]);
    boxStyle.setProperty("--gmc-u-muted", tokens.vars["--gmc-text-muted"]);
    boxStyle.setProperty("--gmc-u-accent", tokens.vars["--gmc-unread-accent"]);
    boxStyle.setProperty("--gmc-u-accent-text", tokens.vars["--gmc-unread-accent-text"]);
    boxStyle.setProperty("--gmc-u-line", tokens.vars["--gmc-line-color"]);
    boxStyle.setProperty("--gmc-u-border", tokens.vars["--gmc-unread-border"]);
    boxStyle.setProperty("--gmc-u-time-pill", tokens.vars["--gmc-unread-time-pill"]);
    boxStyle.setProperty("--gmc-u-stripe", tokens.vars["--gmc-unread-stripe-width"]);
    boxStyle.setProperty("--gmc-u-row-line-w", tokens.vars["--gmc-email-line-width"]);
    boxStyle.setProperty("--gmc-u-radius", tokens.vars["--gmc-radius-sm"]);
    boxStyle.setProperty("--gmc-u-gap", tokens.vars["--gmc-email-gap"]);
    boxStyle.setProperty("--gmc-u-py", tokens.vars["--gmc-row-py"]);
    boxStyle.setProperty("--gmc-u-font-scale", (s.fontScale / 100).toFixed(3));

    refs.unreadPreviewBox.dataset.hasGap = tokens.hasEmailGap ? "true" : "false";
    refs.unreadPreviewRow.dataset.stripe = tokens.hasUnreadStripe ? "true" : "false";
    refs.unreadPreviewRow.dataset.dot = s.unreadDot ? "true" : "false";
    refs.unreadPreviewRow.dataset.borderBoost = tokens.hasUnreadBorder ? "true" : "false";
    refs.unreadPreviewRow.dataset.timeMode = tokens.unreadTimeMode;
  }

  function syncRangeControl(ctrl, rawVal, badgeText) {
    ctrl.input.value = String(rawVal);
    ctrl.badge.textContent = badgeText;
  }

  function renderFaviconPreview(s) {
    if (!refs || !refs.faviconStyleButtons) {
      return;
    }
    const palette = GMC.resolveFaviconPalette(s);
    const badgeColors = GMC.resolveFaviconBadgeColors(s, palette);
    const activeSurface = GMC.shiftLightness(s.bgSurface, s.shadeOffset || 0);
    const renderSig = [
      s.faviconStyle,
      s.faviconPreset,
      s.faviconIconScale,
      s.faviconBadgeMode,
      s.faviconBadgeColorMode,
      s.faviconBadgeTextColorMode,
      s.faviconBadgeScale,
      badgeColors.fill,
      badgeColors.ink,
      palette.bgSurface,
      palette.accentColor,
      palette.textPrimary,
      palette.textMuted,
      palette.sidebarIconColor,
      palette.lineColor,
      activeSurface,
      s.accentColor
    ].join("|");
    if (refs.renderedFaviconSig === renderSig) {
      return;
    }
    refs.renderedFaviconSig = renderSig;

    const styleInfo = (GMC.FAVICON_STYLES || []).find((item) => item.id === s.faviconStyle);
    refs.faviconStyleBadge.textContent = styleInfo ? styleInfo.label : "Default";

    for (const entry of refs.faviconStyleButtons) {
      const isActive = entry.id === s.faviconStyle;
      entry.btn.classList.toggle("active", isActive);
      entry.btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      entry.thumb.textContent = "";
      if (entry.id === "default") {
        entry.thumb.appendChild(makeEl("span", "favicon-default-glyph", "M"));
      } else if (typeof GMC.createFaviconSvg === "function") {
        // Keep style selector thumbnails full-size for readability regardless of Icon Scale.
        const svg = GMC.createFaviconSvg({ ...s, faviconIconScale: 100 }, 0, document, 26, entry.id);
        if (svg) {
          entry.thumb.appendChild(svg);
        }
      }
    }

    const presetInfo = GMC.PRESETS[s.faviconPreset];
    refs.faviconPresetBadge.textContent = s.faviconPreset === "auto"
      ? "Match Theme"
      : (presetInfo ? presetInfo.label : "Match Theme");

    for (const entry of refs.faviconPresetButtons) {
      const isActive = entry.id === s.faviconPreset;
      entry.btn.classList.toggle("active", isActive);
      entry.btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      if (entry.id === "auto") {
        entry.dotA.style.backgroundColor = activeSurface;
        entry.dotB.style.backgroundColor = s.accentColor;
      }
    }

    for (const btn of refs.faviconBadgeModeButtons) {
      const isActive = btn.dataset.faviconBadgeMode === s.faviconBadgeMode;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    }
    for (const btn of refs.faviconBadgeColorModeButtons) {
      const isActive = btn.dataset.faviconBadgeColorMode === s.faviconBadgeColorMode;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    }

    refs.faviconBadgeColorSwatch.style.backgroundColor = badgeColors.fill;
    refs.faviconBadgeColorHex.textContent = badgeColors.fill.toUpperCase();
    const isTextAuto = s.faviconBadgeTextColorMode !== "custom";
    refs.faviconBadgeTextAutoBtn.classList.toggle("btn-primary", isTextAuto);
    refs.faviconBadgeTextAutoBtn.setAttribute("aria-pressed", isTextAuto ? "true" : "false");
    refs.faviconBadgeTextColorSwatch.style.backgroundColor = badgeColors.ink;
    refs.faviconBadgeTextColorHex.textContent = badgeColors.ink.toUpperCase();
    syncRangeControl(refs.faviconBadgeScale, s.faviconBadgeScale, `${s.faviconBadgeScale}%`);
    syncRangeControl(refs.faviconIconScale, s.faviconIconScale, `${s.faviconIconScale}%`);

    for (const cell of refs.faviconPreviewCells) {
      cell.iconSlot.textContent = "";
      if (s.faviconStyle === "default") {
        cell.iconSlot.appendChild(makeEl("span", "favicon-default-glyph", "M"));
      } else if (typeof GMC.createFaviconSvg === "function") {
        const svg = GMC.createFaviconSvg(s, cell.count, document, cell.size);
        if (svg) {
          cell.iconSlot.appendChild(svg);
        }
      }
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
    const savedThemes = Array.isArray(s.customThemes) ? s.customThemes : [];
    const activeSaved = savedThemes.find((item) => item.id === s.preset);
    refs.presetBadge.textContent = presetInfo ? presetInfo.label : (activeSaved ? activeSaved.label : "Custom");

    for (const btn of refs.presetButtons) {
      btn.classList.toggle("active", btn.dataset.preset === s.preset);
    }

    if (refs.savedThemesCountBadge) {
      refs.savedThemesCountBadge.textContent = `${savedThemes.length} saved`;
    }
    renderSavedThemesGrid(savedThemes);
    for (const itemWrap of refs.savedThemeItems || []) {
      itemWrap.classList.toggle("active", itemWrap.dataset.savedPreset === s.preset);
    }

    for (const btn of refs.emailModeButtons) {
      btn.classList.toggle("active", btn.dataset.emailMode === s.emailBodyMode);
    }

    const tokens = GMC.computeThemeTokens(s, true);
    if (refs.dialog) {
      refs.dialog.style.setProperty("--gmc-preview-accent", tokens.vars["--gmc-accent"]);
      refs.dialog.style.setProperty("--gmc-preview-accent-text", tokens.vars["--gmc-accent-text"]);
      refs.dialog.style.setProperty("--gmc-preview-header-text", tokens.vars["--gmc-header-text"]);
      refs.dialog.style.setProperty("--gmc-preview-header-bg", tokens.vars["--gmc-bg-header"]);
    }

    const logoInfo = (GMC.HEADER_LOGOS || []).find((item) => item.id === s.headerLogo);
    if (refs.logoBadge) {
      refs.logoBadge.textContent = logoInfo ? logoInfo.label : "Default";
    }
    for (const btn of refs.logoButtons) {
      btn.classList.toggle("active", btn.dataset.headerLogo === s.headerLogo);
    }

    const opacityPct = Math.round(s.lineOpacity * 100);
    refs.lineColorSwatch.style.backgroundColor = s.lineColor;
    refs.lineColorHex.textContent = s.lineColor.toUpperCase();

    syncRangeControl(refs.shadeOffset, s.shadeOffset, `${s.shadeOffset > 0 ? "+" : ""}${s.shadeOffset}%`);
    syncRangeControl(refs.lineWidth, s.lineWidth, `${s.lineWidth} px`);
    syncRangeControl(refs.emailLineWidth, s.emailLineWidth, `${s.emailLineWidth} px`);
    syncRangeControl(refs.lineOpacity, opacityPct, `${opacityPct}%`);
    syncRangeControl(refs.cornerRadius, s.cornerRadius, `${s.cornerRadius} px`);
    syncRangeControl(refs.emailGap, s.emailGap, `${s.emailGap} px`);
    syncRangeControl(refs.rowPaddingY, s.rowPaddingY, `${s.rowPaddingY} px`);
    syncRangeControl(refs.fontScale, s.fontScale, `${s.fontScale}%`);
    syncRangeControl(refs.sidebarFontScale, s.sidebarFontScale, `${s.sidebarFontScale}%`);
    syncRangeControl(refs.sidebarIconScale, s.sidebarIconScale, `${s.sidebarIconScale}%`);
    syncRangeControl(refs.sidebarCountScale, s.sidebarCountScale, `${s.sidebarCountScale}%`);
    syncRangeControl(refs.composeBtnScale, s.composeBtnScale, `${s.composeBtnScale}%`);
    syncRangeControl(refs.composeBtnHeight, s.composeBtnHeight, `${s.composeBtnHeight} px`);
    syncRangeControl(
      refs.composeBtnWidth,
      s.composeBtnWidth > 0 ? s.composeBtnWidth : 49,
      s.composeBtnWidth >= 100 ? "Full (100%)" : (s.composeBtnWidth > 0 ? `${s.composeBtnWidth}%` : "Auto")
    );
    const isComposePill = s.composeBtnRadius >= s.composeBtnHeight / 2;
    syncRangeControl(
      refs.composeBtnRadius,
      s.composeBtnRadius,
      isComposePill ? "Pill" : `${s.composeBtnRadius} px`
    );
    if (refs.composePreviewBar && refs.composePreviewBtn && refs.composePreviewIcon) {
      refs.composePreviewBar.style.setProperty("--gmc-compose-preview-bg", tokens.vars["--gmc-bg-sidebar"]);
      refs.composePreviewBtn.style.height = tokens.vars["--gmc-compose-btn-height"];
      refs.composePreviewBtn.style.width = s.composeBtnWidth > 0 ? `${s.composeBtnWidth}%` : "auto";
      refs.composePreviewBtn.style.minWidth = "max-content";
      refs.composePreviewBtn.style.maxWidth = "100%";
      refs.composePreviewBtn.style.padding = "0 16px 0 13px";
      refs.composePreviewBtn.style.borderRadius = tokens.vars["--gmc-compose-btn-radius"];
      refs.composePreviewBtn.style.fontSize = tokens.vars["--gmc-compose-btn-font-size"];
      refs.composePreviewIcon.setAttribute("width", tokens.vars["--gmc-compose-btn-icon-size"].replace("px", ""));
      refs.composePreviewIcon.setAttribute("height", tokens.vars["--gmc-compose-btn-icon-size"].replace("px", ""));
    }

    for (const [key, swatch] of Object.entries(refs.colorSwatches)) {
      const tokenVar = OPTIONAL_TOKEN_MAP[key];
      swatch.style.backgroundColor = s[key] || (tokenVar ? tokens.vars[tokenVar] : "");
      if (swatch.parentElement) {
        swatch.parentElement.title = s[key]
          ? s[key].toUpperCase()
          : (tokenVar ? "Auto (computed from theme)" : "");
      }
    }

    const activeUnreadColor = tokens.vars["--gmc-unread-accent"];
    refs.unreadUseAccent.checked = s.unreadUseAccentColor;
    refs.unreadColorSwatch.style.backgroundColor = activeUnreadColor;
    refs.unreadColorHex.textContent = activeUnreadColor.toUpperCase();
    refs.unreadBorderBoost.checked = s.unreadBorderBoost;
    refs.unreadDot.checked = s.unreadDot;
    syncRangeControl(refs.unreadBgBoost, s.unreadBgBoost, `+${s.unreadBgBoost}%`);
    syncRangeControl(
      refs.unreadStripeWidth,
      s.unreadStripeWidth,
      s.unreadStripeWidth > 0 ? `${s.unreadStripeWidth} px` : "Off"
    );

    for (const btn of refs.unreadTimeButtons) {
      btn.classList.toggle("active", btn.dataset.unreadTime === s.unreadTimeMode);
    }

    renderUnreadPreview(tokens, s);
    renderFaviconPreview(s);
  }

  /* ========================================================================
     6. Modal Dragging & Lifecycle API
     ======================================================================== */

  function setupDragging(headerEl, dialogEl, onDragStart) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;
    let dragBounds = null;

    headerEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("button, label, input")) {
        return;
      }
      if (typeof onDragStart === "function") {
        onDragStart();
      }
      const rect = dialogEl.getBoundingClientRect();
      const baseLeft = rect.left - dragOffset.x;
      const baseTop = rect.top - dragOffset.y;
      const vw = globalScope.innerWidth || document.documentElement.clientWidth || 1024;
      const vh = globalScope.innerHeight || document.documentElement.clientHeight || 768;
      dragBounds = {
        minX: 8 - baseLeft - rect.width * 0.75,
        maxX: vw - 8 - rect.width * 0.25 - baseLeft,
        minY: 8 - baseTop,
        maxY: Math.max(8 - baseTop, vh - 48 - baseTop)
      };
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
      let nextX = originX + (e.clientX - startX);
      let nextY = originY + (e.clientY - startY);
      if (dragBounds) {
        nextX = Math.min(dragBounds.maxX, Math.max(dragBounds.minX, nextX));
        nextY = Math.min(dragBounds.maxY, Math.max(dragBounds.minY, nextY));
      }
      dragOffset.x = nextX;
      dragOffset.y = nextY;
      dialogEl.style.transform = `translate(${dragOffset.x}px, ${dragOffset.y}px)`;
    });

    const endDrag = () => {
      dragging = false;
      dragBounds = null;
    };
    headerEl.addEventListener("pointerup", endDrag);
    headerEl.addEventListener("pointercancel", endDrag);

    const handleResize = () => {
      const rect = dialogEl.getBoundingClientRect();
      const baseLeft = rect.left - dragOffset.x;
      const baseTop = rect.top - dragOffset.y;
      const vw = globalScope.innerWidth || document.documentElement.clientWidth || 1024;
      const vh = globalScope.innerHeight || document.documentElement.clientHeight || 768;
      const minX = 8 - baseLeft - rect.width * 0.75;
      const maxX = vw - 8 - rect.width * 0.25 - baseLeft;
      const minY = 8 - baseTop;
      const maxY = Math.max(8 - baseTop, vh - 48 - baseTop);
      const nextX = Math.min(maxX, Math.max(minX, dragOffset.x));
      const nextY = Math.min(maxY, Math.max(minY, dragOffset.y));
      if (nextX !== dragOffset.x || nextY !== dragOffset.y) {
        dragOffset.x = nextX;
        dragOffset.y = nextY;
        dialogEl.style.transform = `translate(${dragOffset.x}px, ${dragOffset.y}px)`;
      }
    };
    globalScope.addEventListener("resize", handleResize);
    modalCleanupFns.push(() => globalScope.removeEventListener("resize", handleResize));
  }

  function buildModalDom() {
    const host = makeEl("div");
    host.id = HOST_ID;
    host.addEventListener("keyup", (e) => e.stopPropagation());
    host.addEventListener("keypress", (e) => e.stopPropagation());

    const shadow = host.attachShadow({ mode: "open" });
    shadow.appendChild(makeEl("style", "", MODAL_CSS));

    const backdrop = makeEl("div", "backdrop");
    const picker = createColorPickerController(shadow);
    const refsOut = { closeColorPicker: picker.close };

    const dialog = makeEl("div", "dialog");
    dialog.tabIndex = -1;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-label", "Gmail UI Customizer Settings");

    const header = buildModalHeader(refsOut, picker, shadow);
    setupDragging(header, dialog, picker.close);

    const themesPanel = buildThemesTab(refsOut, picker);
    const layoutPanel = buildLayoutTab(refsOut, picker);
    const unreadPanel = buildUnreadTab(refsOut, picker);
    const faviconPanel = buildFaviconTab(refsOut, picker);

    const tabsBar = makeEl("div", "tabs-bar");
    tabsBar.setAttribute("role", "tablist");
    const tabEntries = [
      { id: "themes", label: "Themes & Colors", panel: themesPanel },
      { id: "layout", label: "Layout", panel: layoutPanel },
      { id: "unread", label: "Unread Emails", panel: unreadPanel },
      { id: "favicon", label: "Favicon", panel: faviconPanel }
    ].map((entry) => {
      const tabId = `gmc-tab-${entry.id}`;
      const panelId = `gmc-panel-${entry.id}`;
      const btn = makeEl("button", "tab-btn", entry.label);
      btn.type = "button";
      btn.id = tabId;
      btn.dataset.tab = entry.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-controls", panelId);
      entry.panel.id = panelId;
      entry.panel.setAttribute("aria-labelledby", tabId);
      tabsBar.appendChild(btn);
      return { ...entry, btn };
    });

    const body = makeEl("div", "body");
    const setActiveTab = (tabId) => {
      picker.close();
      activeTab = tabId === "layout" || tabId === "unread" || tabId === "favicon" ? tabId : "themes";
      for (const entry of tabEntries) {
        const isActive = entry.id === activeTab;
        entry.btn.classList.toggle("active", isActive);
        entry.btn.setAttribute("aria-selected", isActive ? "true" : "false");
        entry.btn.tabIndex = isActive ? 0 : -1;
        entry.panel.classList.toggle("active", isActive);
        entry.panel.inert = !isActive;
      }
      body.scrollTop = 0;
    };

    for (const entry of tabEntries) {
      entry.btn.addEventListener("click", () => setActiveTab(entry.id));
      body.appendChild(entry.panel);
    }
    tabsBar.addEventListener("keydown", (e) => {
      const idx = tabEntries.findIndex((entry) => entry.id === activeTab);
      if (idx < 0) {
        return;
      }
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabEntries.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabEntries.length) % tabEntries.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabEntries.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        setActiveTab(tabEntries[nextIdx].id);
        tabEntries[nextIdx].btn.focus();
      }
    });
    setActiveTab(activeTab);

    let backdropPressStarted = false;
    let popoverDismissedOnPress = false;
    host.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (picker.isOpen()) {
          picker.cancel();
        } else {
          closeModal();
        }
      }
      e.stopPropagation();
    });
    backdrop.addEventListener("pointerdown", (e) => {
      const target = e.target;
      const insidePopover = picker.el.contains(target);
      const insideTrigger = Boolean(
        target && typeof target.closest === "function" && target.closest('[data-gmc-color-trigger="true"]')
      );
      popoverDismissedOnPress = false;
      if (picker.isOpen() && !insidePopover && !insideTrigger) {
        picker.close();
        popoverDismissedOnPress = true;
      }
      backdropPressStarted = !popoverDismissedOnPress && target === backdrop;
    });
    backdrop.addEventListener("click", (e) => {
      if (!popoverDismissedOnPress && backdropPressStarted && e.target === backdrop) {
        closeModal();
      }
      backdropPressStarted = false;
      popoverDismissedOnPress = false;
    });

    dialog.appendChild(header);
    dialog.appendChild(tabsBar);
    dialog.appendChild(body);
    backdrop.appendChild(dialog);
    backdrop.appendChild(picker.el);
    shadow.appendChild(backdrop);

    refsOut.dialog = dialog;
    refsOut.themesTabBtn = tabEntries[0].btn;
    refsOut.layoutTabBtn = tabEntries[1].btn;
    refsOut.unreadTabBtn = tabEntries[2].btn;
    refsOut.faviconTabBtn = tabEntries[3].btn;
    refs = refsOut;
    hostEl = host;
    return host;
  }

  function openModal(settings, onChange) {
    currentSettings = GMC.sanitizeSettings(settings);
    changeCallback = onChange;

    const wasClosed = !hostEl || !hostEl.isConnected;
    if (wasClosed) {
      const prevFocused = document.activeElement;
      lastFocusedEl = prevFocused && prevFocused.id !== HOST_ID && prevFocused !== document.body ? prevFocused : null;
      dragOffset = { x: 0, y: 0 };
      const parent = document.body || document.documentElement;
      if (!parent) {
        return;
      }
      parent.appendChild(buildModalDom());
    }

    renderModal();
    if (wasClosed && refs && refs.dialog) {
      refs.dialog.focus({ preventScroll: true });
    }
  }

  function closeModal() {
    if (refs && typeof refs.closeColorPicker === "function") {
      refs.closeColorPicker();
    }
    while (modalCleanupFns.length > 0) {
      const fn = modalCleanupFns.pop();
      try {
        fn();
      } catch (_err) {
        // Ignore cleanup errors.
      }
    }
    if (hostEl && hostEl.isConnected) {
      hostEl.remove();
    }
    hostEl = null;
    refs = null;
    const restoreTarget = lastFocusedEl;
    lastFocusedEl = null;
    if (restoreTarget && restoreTarget.isConnected && typeof restoreTarget.focus === "function") {
      restoreTarget.focus({ preventScroll: true });
    }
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
