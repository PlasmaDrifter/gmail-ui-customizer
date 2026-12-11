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

    [hidden] {
      display: none !important;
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
      gap: var(--gmc-u-gap, 4px);
      padding: 8px;
      border-radius: 9px;
      background: var(--gmc-u-canvas, #14161a);
      border: 1px solid #2d3444;
    }

    .unread-preview-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: var(--gmc-u-radius, 8px);
      border: 1px solid var(--gmc-u-line, #383f4c);
      background: var(--gmc-u-surface, #1e2229);
      color: var(--gmc-u-text, #e6e9ef);
      font-size: 12px;
    }

    .unread-preview-row.is-unread {
      background: var(--gmc-u-unread, #262d3a);
      border-color: var(--gmc-u-border-effective, var(--gmc-u-line, #383f4c));
      box-shadow: inset var(--gmc-u-stripe, 0px) 0 0 var(--gmc-u-accent, #6ea8fe);
    }

    .preview-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--gmc-u-accent, #6ea8fe);
      flex-shrink: 0;
      display: none;
    }

    .unread-preview-row.is-unread[data-dot="true"] .preview-dot {
      display: inline-block;
    }

    .preview-sender {
      width: 110px;
      flex-shrink: 0;
      font-weight: 500;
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
      font-size: 11px;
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
    const savedThemes = Array.isArray(s.customThemes) ? s.customThemes : [];
    const activeSaved = savedThemes.find((item) => item.id === s.preset);
    refs.presetBadge.textContent = presetInfo ? presetInfo.label : (activeSaved ? activeSaved.label : "Custom");
    for (const btn of refs.presetButtons) {
      btn.classList.toggle("active", btn.dataset.preset === s.preset);
    }

    if (refs.savedThemesCountBadge) {
      refs.savedThemesCountBadge.textContent = `${savedThemes.length} saved`;
    }
    const savedSig = JSON.stringify(savedThemes);
    if (refs.savedThemesGrid && refs.renderedSavedSig !== savedSig) {
      refs.renderedSavedSig = savedSig;
      refs.savedThemesGrid.textContent = "";
      refs.savedThemeItems = [];
      if (savedThemes.length === 0) {
        refs.savedThemesGrid.appendChild(
          makeEl("div", "empty-hint", "Adjust colors on the right and save a custom theme.")
        );
      } else {
        for (const themeItem of savedThemes) {
          const itemWrap = makeEl("div", "saved-theme-item");
          itemWrap.dataset.savedPreset = themeItem.id;

          const applyBtn = makeEl("button", "saved-theme-apply");
          applyBtn.type = "button";
          applyBtn.title = `Apply ${themeItem.label}`;
          const swatch = makeEl("span", "swatch");
          swatch.style.backgroundColor = themeItem.bgSurface;
          swatch.style.borderColor = themeItem.accentColor;
          const labelSpan = makeEl("span", "preset-name", themeItem.label);
          applyBtn.appendChild(swatch);
          applyBtn.appendChild(labelSpan);
          applyBtn.addEventListener("click", () => {
            if (typeof refs.closeColorPicker === "function") {
              refs.closeColorPicker();
            }
            currentSettings = GMC.applyThemeColors(currentSettings, themeItem, themeItem.id);
            refs.statusNote.textContent = `Applied "${themeItem.label}" colors.`;
            emitChange(true);
          });

          const delBtn = makeEl("button", "saved-theme-del", "x");
          delBtn.type = "button";
          delBtn.title = `Delete ${themeItem.label}`;
          delBtn.setAttribute("aria-label", `Delete theme ${themeItem.label}`);
          delBtn.addEventListener("click", () => {
            const nextList = (currentSettings.customThemes || []).filter((entry) => entry.id !== themeItem.id);
            const nextPreset = currentSettings.preset === themeItem.id ? "custom" : currentSettings.preset;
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
    }
    for (const itemWrap of refs.savedThemeItems || []) {
      itemWrap.classList.toggle("active", itemWrap.dataset.savedPreset === s.preset);
    }

    for (const btn of refs.emailModeButtons) {
      btn.classList.toggle("active", btn.dataset.emailMode === s.emailBodyMode);
    }

    const tokens = GMC.computeThemeTokens(s);
    if (refs.dialog) {
      refs.dialog.style.setProperty("--gmc-preview-accent", tokens.vars["--gmc-accent"]);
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

    const sign = s.shadeOffset > 0 ? "+" : "";
    refs.shadeOffset.input.value = String(s.shadeOffset);
    refs.shadeOffset.badge.textContent = `${sign}${s.shadeOffset}%`;

    refs.lineColorSwatch.style.backgroundColor = s.lineColor;
    refs.lineColorHex.textContent = s.lineColor.toUpperCase();

    refs.lineWidth.input.value = String(s.lineWidth);
    refs.lineWidth.badge.textContent = `${s.lineWidth} px`;

    refs.emailLineWidth.input.value = String(s.emailLineWidth);
    refs.emailLineWidth.badge.textContent = `${s.emailLineWidth} px`;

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

    refs.sidebarFontScale.input.value = String(s.sidebarFontScale);
    refs.sidebarFontScale.badge.textContent = `${s.sidebarFontScale}%`;

    refs.sidebarIconScale.input.value = String(s.sidebarIconScale);
    refs.sidebarIconScale.badge.textContent = `${s.sidebarIconScale}%`;

    refs.sidebarCountScale.input.value = String(s.sidebarCountScale);
    refs.sidebarCountScale.badge.textContent = `${s.sidebarCountScale}%`;

    refs.composeBtnScale.input.value = String(s.composeBtnScale);
    refs.composeBtnScale.badge.textContent = `${s.composeBtnScale}%`;

    for (const [key, swatch] of Object.entries(refs.colorSwatches)) {
      const tokenVar = OPTIONAL_TOKEN_MAP[key];
      swatch.style.backgroundColor = s[key] || (tokenVar ? tokens.vars[tokenVar] : "");
      if (swatch.parentElement) {
        swatch.parentElement.title = s[key]
          ? s[key].toUpperCase()
          : (tokenVar ? "Auto (computed from theme)" : "");
      }
    }

    // Unread Emails tab controls & live preview
    const activeUnreadColor = tokens.vars["--gmc-unread-accent"];
    refs.unreadUseAccent.checked = s.unreadUseAccentColor;
    refs.unreadColorSwatch.style.backgroundColor = activeUnreadColor;
    refs.unreadColorHex.textContent = activeUnreadColor.toUpperCase();

    refs.unreadBgBoost.input.value = String(s.unreadBgBoost);
    refs.unreadBgBoost.badge.textContent = `+${s.unreadBgBoost}%`;

    refs.unreadBorderBoost.checked = s.unreadBorderBoost;

    refs.unreadStripeWidth.input.value = String(s.unreadStripeWidth);
    refs.unreadStripeWidth.badge.textContent = s.unreadStripeWidth > 0 ? `${s.unreadStripeWidth} px` : "Off";

    refs.unreadDot.checked = s.unreadDot;

    for (const btn of refs.unreadTimeButtons) {
      btn.classList.toggle("active", btn.dataset.unreadTime === s.unreadTimeMode);
    }

    if (refs.unreadPreviewBox && refs.unreadPreviewRow) {
      const boxStyle = refs.unreadPreviewBox.style;
      boxStyle.setProperty("--gmc-u-canvas", tokens.vars["--gmc-bg-canvas"]);
      boxStyle.setProperty("--gmc-u-surface", tokens.vars["--gmc-bg-surface"]);
      boxStyle.setProperty("--gmc-u-unread", tokens.vars["--gmc-bg-unread"]);
      boxStyle.setProperty("--gmc-u-text", tokens.vars["--gmc-text-primary"]);
      boxStyle.setProperty("--gmc-u-muted", tokens.vars["--gmc-text-muted"]);
      boxStyle.setProperty("--gmc-u-accent", tokens.vars["--gmc-unread-accent"]);
      boxStyle.setProperty("--gmc-u-accent-text", tokens.vars["--gmc-unread-accent-text"]);
      boxStyle.setProperty("--gmc-u-line", tokens.vars["--gmc-line-color"]);
      boxStyle.setProperty("--gmc-u-border", tokens.vars["--gmc-unread-border"]);
      boxStyle.setProperty(
        "--gmc-u-border-effective",
        s.unreadBorderBoost ? tokens.vars["--gmc-unread-border"] : tokens.vars["--gmc-line-color"]
      );
      boxStyle.setProperty("--gmc-u-time-pill", tokens.vars["--gmc-unread-time-pill"]);
      boxStyle.setProperty("--gmc-u-stripe", `${s.unreadStripeWidth}px`);
      boxStyle.setProperty("--gmc-u-radius", `${Math.min(Math.round(s.cornerRadius * 0.65), 14)}px`);
      boxStyle.setProperty("--gmc-u-gap", `${Math.max(Math.min(s.emailGap, 10), 4)}px`);

      refs.unreadPreviewRow.dataset.dot = s.unreadDot ? "true" : "false";
      refs.unreadPreviewRow.dataset.timeMode = s.unreadTimeMode;
    }
  }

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
  }

  function buildModalDom() {
    const host = makeEl("div");
    host.id = HOST_ID;

    // Prevent Gmail hotkeys (c/e/j/k/etc.) from triggering while interacting with modal.
    host.addEventListener("keyup", (e) => e.stopPropagation());
    host.addEventListener("keypress", (e) => e.stopPropagation());

    const shadow = host.attachShadow({ mode: "open" });
    const style = makeEl("style", "", MODAL_CSS);
    shadow.appendChild(style);

    const backdrop = makeEl("div", "backdrop");
    let backdropPressStarted = false;
    let popoverDismissedOnPress = false;

    const colorPopover = makeEl("div", "color-popover hidden");
    colorPopover.id = "gmc-color-popover";
    colorPopover.setAttribute("role", "dialog");
    colorPopover.setAttribute("aria-label", "Color Picker");

    const popoverHeader = makeEl("div", "color-popover-header");
    const popoverTitle = makeEl("span", "color-popover-title", "Color Picker");
    const popoverActions = makeEl("div", "color-popover-header-actions");
    const popoverCancelBtn = makeEl("button", "color-popover-btn color-popover-cancel", "Cancel");
    popoverCancelBtn.type = "button";
    popoverCancelBtn.id = "gmcColorPopoverCancel";
    popoverCancelBtn.title = "Revert and close";
    const popoverDoneBtn = makeEl("button", "color-popover-btn color-popover-done", "Done");
    popoverDoneBtn.type = "button";
    popoverDoneBtn.id = "gmcColorPopoverDone";
    popoverDoneBtn.title = "Confirm and close";
    popoverActions.appendChild(popoverCancelBtn);
    popoverActions.appendChild(popoverDoneBtn);
    popoverHeader.appendChild(popoverTitle);
    popoverHeader.appendChild(popoverActions);

    const chipsRow = makeEl("div", "custom-chips-row");
    const chipButtons = [];
    for (const chipDef of PICKER_BASE_CHIPS) {
      const chipBtn = makeEl("button", "color-chip");
      chipBtn.type = "button";
      chipBtn.dataset.color = chipDef.hex;
      chipBtn.title = chipDef.label;
      chipBtn.setAttribute("aria-label", chipDef.label);
      chipBtn.style.backgroundColor = chipDef.hex;
      chipsRow.appendChild(chipBtn);
      chipButtons.push(chipBtn);
    }

    const pickerBottomRow = makeEl("div", "picker-bottom-row");
    const pickerPreviewDot = makeEl("span", "custom-preview-dot");
    pickerPreviewDot.id = "gmcPickerPreviewDot";
    pickerPreviewDot.title = "Current shade preview";
    const shadeTrack = makeEl("div", "shade-slider-track");
    const shadeSlider = makeEl("input", "shade-slider");
    shadeSlider.type = "range";
    shadeSlider.id = "gmcCustomShadeSlider";
    shadeSlider.min = "0";
    shadeSlider.max = "100";
    shadeSlider.value = "50";
    shadeSlider.title = "Drag left for darker shades, right for lighter shades";
    shadeTrack.appendChild(shadeSlider);

    const customHexBox = makeEl("div", "custom-hex-box");
    customHexBox.appendChild(makeEl("span", "custom-hex-prefix", "#"));
    const customHexInput = makeEl("input", "custom-hex-input");
    customHexInput.type = "text";
    customHexInput.id = "gmcCustomHexInput";
    customHexInput.maxLength = 6;
    customHexInput.placeholder = "8AADF4";
    customHexInput.spellcheck = false;
    customHexInput.title = "Hex code";
    customHexBox.appendChild(customHexInput);

    pickerBottomRow.appendChild(pickerPreviewDot);
    pickerBottomRow.appendChild(shadeTrack);
    pickerBottomRow.appendChild(customHexBox);

    colorPopover.appendChild(popoverHeader);
    colorPopover.appendChild(chipsRow);
    colorPopover.appendChild(pickerBottomRow);

    let activePicker = null;
    const isPopoverOpen = () => !colorPopover.classList.contains("hidden");

    const syncPopoverUi = (cleanHex, baseHex, shadeVal) => {
      pickerPreviewDot.style.backgroundColor = cleanHex;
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

    const closeColorPicker = () => {
      const needsFlush = Boolean(activePicker && activePicker.pendingFlush);
      colorPopover.classList.add("hidden");
      if (activePicker && activePicker.triggerEl) {
        activePicker.triggerEl.classList.remove("active");
      }
      activePicker = null;
      if (needsFlush) {
        emitChange(true);
      }
    };

    const cancelColorPicker = () => {
      const picker = activePicker;
      activePicker = null;
      colorPopover.classList.add("hidden");
      if (picker && picker.triggerEl) {
        picker.triggerEl.classList.remove("active");
      }
      if (picker && typeof picker.restoreSnapshot === "function") {
        picker.restoreSnapshot(picker.snapshot);
      }
    };

    const positionColorPopover = (triggerEl) => {
      const rect = triggerEl.getBoundingClientRect();
      const vw = globalScope.innerWidth || document.documentElement.clientWidth || 1024;
      const vh = globalScope.innerHeight || document.documentElement.clientHeight || 768;
      const popoverW = colorPopover.offsetWidth || 340;
      const popoverH = colorPopover.offsetHeight || 128;

      let left = rect.left + rect.width / 2 - popoverW / 2;
      if (left + popoverW > vw - 12) {
        left = vw - popoverW - 12;
      }
      if (left < 12) {
        left = 12;
      }
      let top = rect.bottom + 6;
      if (top + popoverH > vh - 12) {
        top = Math.max(12, rect.top - popoverH - 6);
      }
      colorPopover.style.left = `${Math.round(left)}px`;
      colorPopover.style.top = `${Math.round(top)}px`;
    };

    const openColorPicker = (triggerEl, cfg) => {
      if (activePicker && activePicker.triggerEl === triggerEl && isPopoverOpen()) {
        closeColorPicker();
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
      colorPopover.classList.remove("hidden");
      if (shadow.activeElement === customHexInput || shadow.activeElement === shadeSlider) {
        shadow.activeElement.blur();
      }
      syncPopoverUi(initialColor, initialColor, 50);
      positionColorPopover(triggerEl);
    };

    const applyPickerSelection = (rawHex, nextBaseHex, shadeVal, immediate) => {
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

    const bindColorTrigger = (triggerEl, cfg) => {
      triggerEl.dataset.gmcColorTrigger = "true";
      triggerEl.addEventListener("click", (e) => {
        e.stopPropagation();
        openColorPicker(triggerEl, cfg);
      });
    };

    for (const chipBtn of chipButtons) {
      chipBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const col = chipBtn.dataset.color || "#ffffff";
        applyPickerSelection(col, col, 50, true);
      });
    }

    shadeSlider.addEventListener("input", () => {
      if (!activePicker) {
        return;
      }
      const val = Number(shadeSlider.value);
      const shaded = GMC.computeShade(activePicker.baseColor, val);
      applyPickerSelection(shaded, activePicker.baseColor, val, false);
    });

    shadeSlider.addEventListener("change", () => {
      if (!activePicker) {
        return;
      }
      const val = Number(shadeSlider.value);
      const shaded = GMC.computeShade(activePicker.baseColor, val);
      applyPickerSelection(shaded, activePicker.baseColor, val, true);
    });

    customHexInput.addEventListener("input", () => {
      if (!activePicker) {
        return;
      }
      const cleanRaw = customHexInput.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
      customHexInput.value = cleanRaw.toUpperCase();
      if (cleanRaw.length === 3 || cleanRaw.length === 6) {
        const fullHex = GMC.normalizeHex(`#${cleanRaw}`, "");
        if (fullHex) {
          applyPickerSelection(fullHex, fullHex, 50, false);
        }
      }
    });

    customHexInput.addEventListener("blur", () => {
      if (activePicker) {
        customHexInput.value = activePicker.currentColor.slice(1).toUpperCase();
      }
    });

    customHexInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        if (activePicker) {
          const cleanRaw = customHexInput.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
          const fullHex = cleanRaw.length === 3 || cleanRaw.length === 6 ? GMC.normalizeHex(`#${cleanRaw}`, "") : "";
          if (fullHex) {
            applyPickerSelection(fullHex, fullHex, 50, true);
          }
        }
        closeColorPicker();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeColorPicker();
      }
    });
    customHexInput.addEventListener("keyup", (e) => e.stopPropagation());
    customHexInput.addEventListener("keypress", (e) => e.stopPropagation());

    popoverCancelBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cancelColorPicker();
    });

    popoverDoneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeColorPicker();
    });

    // Handle Esc (close open color popover first, otherwise close modal) and stop Gmail hotkeys
    host.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (isPopoverOpen()) {
          closeColorPicker();
        } else {
          closeModal();
        }
      }
      e.stopPropagation();
    });

    backdrop.addEventListener("pointerdown", (e) => {
      const target = e.target;
      const insidePopover = colorPopover.contains(target);
      const insideTrigger = Boolean(target && typeof target.closest === "function" && target.closest('[data-gmc-color-trigger="true"]'));
      popoverDismissedOnPress = false;
      if (isPopoverOpen() && !insidePopover && !insideTrigger) {
        closeColorPicker();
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

    const dialog = makeEl("div", "dialog");
    dialog.tabIndex = -1;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-label", "Gmail UI Customizer Settings");

    // Header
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
    const livePill = makeEl("span", "live-pill", "Live");
    titleGroup.appendChild(logo);
    titleGroup.appendChild(title);
    if (extVersion) {
      titleGroup.appendChild(makeEl("span", "version-pill", `v${extVersion}`));
    }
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
    setupDragging(header, dialog, closeColorPicker);

    // Three-tab body switcher: Themes & Colors | Layout | Unread Emails
    const tabsBar = makeEl("div", "tabs-bar");
    const themesTabBtn = makeEl("button", "tab-btn", "Themes & Colors");
    themesTabBtn.type = "button";
    themesTabBtn.dataset.tab = "themes";

    const layoutTabBtn = makeEl("button", "tab-btn", "Layout");
    layoutTabBtn.type = "button";
    layoutTabBtn.dataset.tab = "layout";

    const unreadTabBtn = makeEl("button", "tab-btn", "Unread Emails");
    unreadTabBtn.type = "button";
    unreadTabBtn.dataset.tab = "unread";

    tabsBar.appendChild(themesTabBtn);
    tabsBar.appendChild(layoutTabBtn);
    tabsBar.appendChild(unreadTabBtn);

    const body = makeEl("div", "body");
    const themesPanel = makeEl("div", "tab-panel");
    themesPanel.dataset.tabPanel = "themes";
    const layoutPanel = makeEl("div", "tab-panel");
    layoutPanel.dataset.tabPanel = "layout";
    const unreadPanel = makeEl("div", "tab-panel");
    unreadPanel.dataset.tabPanel = "unread";

    const setActiveTab = (tabId) => {
      closeColorPicker();
      activeTab = tabId === "layout" || tabId === "unread" ? tabId : "themes";
      themesTabBtn.classList.toggle("active", activeTab === "themes");
      layoutTabBtn.classList.toggle("active", activeTab === "layout");
      unreadTabBtn.classList.toggle("active", activeTab === "unread");
      themesPanel.classList.toggle("active", activeTab === "themes");
      layoutPanel.classList.toggle("active", activeTab === "layout");
      unreadPanel.classList.toggle("active", activeTab === "unread");
      themesPanel.inert = activeTab !== "themes";
      layoutPanel.inert = activeTab !== "layout";
      unreadPanel.inert = activeTab !== "unread";
      body.scrollTop = 0;
    };

    themesTabBtn.addEventListener("click", () => setActiveTab("themes"));
    layoutTabBtn.addEventListener("click", () => setActiveTab("layout"));
    unreadTabBtn.addEventListener("click", () => setActiveTab("unread"));

    const themesLeftCol = makeEl("div", "col");
    const themesRightCol = makeEl("div", "col");
    const layoutLeftCol = makeEl("div", "col");
    const layoutRightCol = makeEl("div", "col");

    // Themes Tab Left Card 1: Theme Presets & Shade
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
        closeColorPicker();
        currentSettings = GMC.applyThemeColors(currentSettings, preset, key);
        statusNote.textContent = `Applied "${preset.label}" colors (layout settings preserved).`;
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

    // Themes Tab Left Card 2: Save / Load Custom Themes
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
    themeNameInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        handleSaveCustomTheme();
      } else if (e.key === "Escape") {
        e.preventDefault();
        themeNameInput.blur();
      }
    });
    themeNameInput.addEventListener("keyup", (e) => e.stopPropagation());
    themeNameInput.addEventListener("keypress", (e) => e.stopPropagation());

    customSaveRow.appendChild(themeNameInput);
    customSaveRow.appendChild(saveThemeBtn);

    const savedThemesGrid = makeEl("div", "saved-themes-grid");

    savedThemesCard.appendChild(savedThemesHeader);
    savedThemesCard.appendChild(customSaveRow);
    savedThemesCard.appendChild(savedThemesGrid);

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

    const lineWidth = makeRangeRow("GUI Thickness", "gmcLineWidth", 0, 4, 0.5);
    lineWidth.row.title = "Thickness of general GUI lines, panels, and borders";
    lineWidth.input.addEventListener("input", () => {
      currentSettings.lineWidth = Number(lineWidth.input.value);
      emitChange(false);
    });

    const emailLineWidth = makeRangeRow("Email List Lines", "gmcEmailLineWidth", 0, 4, 0.5);
    emailLineWidth.row.title = "Thickness of border lines between or around email listings";
    emailLineWidth.input.addEventListener("input", () => {
      currentSettings.emailLineWidth = Number(emailLineWidth.input.value);
      emitChange(false);
    });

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
    bindColorTrigger(lineColorBtn, {
      label: "Line Color",
      getCurrentColor: () => currentSettings.lineColor,
      getSnapshot: () => ({ color: currentSettings.lineColor, preset: currentSettings.preset }),
      applyColor: (hex, immediate) => {
        currentSettings.lineColor = hex;
        currentSettings.preset = "custom";
        emitChange(immediate);
      },
      restoreSnapshot: (snap) => {
        currentSettings.lineColor = snap.color;
        currentSettings.preset = snap.preset;
        emitChange(true);
      }
    });
    lineColorCell.appendChild(lineColorLabel);
    lineColorCell.appendChild(lineColorBtn);

    const lineOpacity = makeRangeRow("Line Opacity", "gmcLineOpacity", 0, 100, 5);
    lineOpacity.input.addEventListener("input", () => {
      currentSettings.lineOpacity = Number(lineOpacity.input.value) / 100;
      emitChange(false);
    });

    const lineSliderGrid = makeEl("div", "slider-grid");
    lineSliderGrid.appendChild(lineWidth.row);
    lineSliderGrid.appendChild(emailLineWidth.row);
    lineSliderGrid.appendChild(lineColorCell);
    lineSliderGrid.appendChild(lineOpacity.row);

    linesCard.appendChild(linesHeader);
    linesCard.appendChild(lineSliderGrid);

    // Left Card 4: Top Bar Settings Shortcut Toggle
    const shortcutCard = makeEl("div", "card");
    const shortcutRow = makeEl("div", "toggle-row");
    const shortcutLabel = makeEl("label", "toggle-label", "Show Settings Button in Top Bar");
    shortcutLabel.htmlFor = "gmcShowHeaderBtn";
    const shortcutSwitch = makeEl("label", "switch");
    shortcutSwitch.title = "Show or hide the extension Settings button next to Gmail's Settings gear";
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

    // Left Card 5: Sidebar Text, Icons & Count Numbers
    const sidebarScaleCard = makeEl("div", "card");
    const sidebarScaleHeader = makeEl("div", "card-header");
    sidebarScaleHeader.appendChild(makeEl("span", "card-title", "Sidebar Sizes"));

    const sidebarFontScale = makeRangeRow("Sidebar Text", "gmcSidebarFontScale", 85, 150, 5);
    sidebarFontScale.input.addEventListener("input", () => {
      currentSettings.sidebarFontScale = Number(sidebarFontScale.input.value);
      emitChange(false);
    });

    const sidebarCountScale = makeRangeRow("Inbox Counts", "gmcSidebarCountScale", 85, 175, 5);
    sidebarCountScale.input.addEventListener("input", () => {
      currentSettings.sidebarCountScale = Number(sidebarCountScale.input.value);
      emitChange(false);
    });

    const sidebarIconScale = makeRangeRow("Sidebar Icons", "gmcSidebarIconScale", 85, 150, 5);
    sidebarIconScale.input.addEventListener("input", () => {
      currentSettings.sidebarIconScale = Number(sidebarIconScale.input.value);
      emitChange(false);
    });

    const composeBtnScale = makeRangeRow("Compose Button", "gmcComposeBtnScale", 75, 150, 5);
    composeBtnScale.input.addEventListener("input", () => {
      currentSettings.composeBtnScale = Number(composeBtnScale.input.value);
      emitChange(false);
    });

    const sidebarScaleGrid = makeEl("div", "slider-grid");
    sidebarScaleGrid.appendChild(sidebarFontScale.row);
    sidebarScaleGrid.appendChild(sidebarCountScale.row);
    sidebarScaleGrid.appendChild(sidebarIconScale.row);
    sidebarScaleGrid.appendChild(composeBtnScale.row);
    sidebarScaleCard.appendChild(sidebarScaleHeader);
    sidebarScaleCard.appendChild(sidebarScaleGrid);

    // Layout Tab Left Card 1: Spacing & Roundness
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

    // Themes Tab Right Card: Custom Surface & Text Colors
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
      closeColorPicker();
      const surfaceShifted = GMC.shiftLightness(currentSettings.bgSurface, currentSettings.shadeOffset);
      const sidebarShifted = GMC.shiftLightness(currentSettings.bgSidebar, currentSettings.shadeOffset);
      const isDark = GMC.getLuminance(surfaceShifted) < 0.42;
      const sidebarIsDark = GMC.getLuminance(sidebarShifted) < 0.42;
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
    const coreColorCells = [];
    const advancedColorCells = [];
    let showMoreColors = false;

    const buildColorCell = (cellDef, targetList) => {
      const cell = makeEl("button", "color-cell");
      cell.type = "button";
      cell.dataset.colorKey = cellDef.key;
      const name = makeEl("span", "color-name", cellDef.label);
      const swatch = makeEl("span", "swatch-preview");
      const getEffectiveColor = () => {
        if (currentSettings[cellDef.key]) {
          return currentSettings[cellDef.key];
        }
        const tokenVar = OPTIONAL_TOKEN_MAP[cellDef.key];
        if (tokenVar) {
          return GMC.computeThemeTokens(currentSettings).vars[tokenVar] || "#000000";
        }
        return "#000000";
      };
      bindColorTrigger(cell, {
        label: cellDef.label,
        getCurrentColor: getEffectiveColor,
        getSnapshot: () => ({ color: currentSettings[cellDef.key], preset: currentSettings.preset }),
        applyColor: (hex, immediate) => {
          currentSettings[cellDef.key] = hex;
          currentSettings.preset = "custom";
          emitChange(immediate);
        },
        restoreSnapshot: (snap) => {
          currentSettings[cellDef.key] = snap.color;
          currentSettings.preset = snap.preset;
          emitChange(true);
        }
      });
      colorSwatches[cellDef.key] = swatch;
      cell.appendChild(name);
      cell.appendChild(swatch);
      colorGrid.appendChild(cell);
      targetList.push(cell);
    };

    for (const cellDef of COLOR_CELLS) {
      buildColorCell(cellDef, coreColorCells);
    }
    for (const cellDef of ADVANCED_COLOR_CELLS) {
      buildColorCell(cellDef, advancedColorCells);
    }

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
      closeColorPicker();
      showMoreColors = !showMoreColors;
      syncColorGroupVisibility();
    });

    resetMoreColorsBtn.addEventListener("click", () => {
      closeColorPicker();
      for (const cellDef of ADVANCED_COLOR_CELLS) {
        currentSettings[cellDef.key] = "";
      }
      currentSettings.preset = "custom";
      emitChange(true);
      statusNote.textContent = "Extra GUI & text colors reset to Auto.";
    });

    const statusNote = makeEl("div", "status-note", "Changes apply immediately. Drag the header to reposition.");

    colorsCard.appendChild(colorsHeader);
    colorsCard.appendChild(colorGrid);
    colorsCard.appendChild(statusNote);

    // Right Card 3: Custom Gmail Header Logo
    const logoCard = makeEl("div", "card");
    const logoHeader = makeEl("div", "card-header");
    logoHeader.appendChild(makeEl("span", "card-title", "Gmail Header Logo"));
    const logoBadge = makeEl("span", "badge");
    logoHeader.appendChild(logoBadge);

    const logoGrid = makeEl("div", "logo-grid");
    const logoButtons = [];
    for (const logoItem of GMC.HEADER_LOGOS || []) {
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
      logoButtons.push(btn);
      logoGrid.appendChild(btn);
    }
    logoCard.appendChild(logoHeader);
    logoCard.appendChild(logoGrid);

    themesLeftCol.appendChild(presetCard);
    themesLeftCol.appendChild(savedThemesCard);
    themesRightCol.appendChild(colorsCard);

    themesPanel.appendChild(themesLeftCol);
    themesPanel.appendChild(themesRightCol);

    layoutLeftCol.appendChild(spacingCard);
    layoutLeftCol.appendChild(linesCard);
    layoutLeftCol.appendChild(emailCard);
    layoutRightCol.appendChild(sidebarScaleCard);
    layoutRightCol.appendChild(logoCard);
    layoutRightCol.appendChild(shortcutCard);

    layoutPanel.appendChild(layoutLeftCol);
    layoutPanel.appendChild(layoutRightCol);

    // Tab 2: Unread Emails
    const unreadLeftCol = makeEl("div", "col");
    const unreadRightCol = makeEl("div", "col");

    const unreadColorCard = makeEl("div", "card");
    const unreadColorHeader = makeEl("div", "card-header");
    unreadColorHeader.appendChild(makeEl("span", "card-title", "Highlight Color & Tint"));

    const matchAccentRow = makeEl("div", "toggle-row");
    const matchAccentLabel = makeEl("label", "toggle-label", "Match Theme Accent Color");
    matchAccentLabel.htmlFor = "gmcUnreadUseAccent";
    const matchAccentSwitch = makeEl("label", "switch");
    const unreadUseAccentInput = makeEl("input");
    unreadUseAccentInput.type = "checkbox";
    unreadUseAccentInput.id = "gmcUnreadUseAccent";
    unreadUseAccentInput.addEventListener("change", () => {
      currentSettings.unreadUseAccentColor = unreadUseAccentInput.checked;
      emitChange(true);
    });
    matchAccentSwitch.appendChild(unreadUseAccentInput);
    matchAccentSwitch.appendChild(makeEl("span", "slider"));
    matchAccentRow.appendChild(matchAccentLabel);
    matchAccentRow.appendChild(matchAccentSwitch);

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
    bindColorTrigger(unreadColorBtn, {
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

    const unreadBgBoost = makeRangeRow("Unread Background Boost", "gmcUnreadBgBoost", 0, 40, 5);
    unreadBgBoost.input.addEventListener("input", () => {
      currentSettings.unreadBgBoost = Number(unreadBgBoost.input.value);
      emitChange(false);
    });

    const unreadBorderRow = makeEl("div", "toggle-row");
    const unreadBorderLabel = makeEl("label", "toggle-label", "Highlight Unread Card Border");
    unreadBorderLabel.htmlFor = "gmcUnreadBorder";
    const unreadBorderSwitch = makeEl("label", "switch");
    unreadBorderSwitch.title = "Adds an accent-tinted border around unread rows (especially visible with Email Gap)";
    const unreadBorderInput = makeEl("input");
    unreadBorderInput.type = "checkbox";
    unreadBorderInput.id = "gmcUnreadBorder";
    unreadBorderInput.addEventListener("change", () => {
      currentSettings.unreadBorderBoost = unreadBorderInput.checked;
      emitChange(true);
    });
    unreadBorderSwitch.appendChild(unreadBorderInput);
    unreadBorderSwitch.appendChild(makeEl("span", "slider"));
    unreadBorderRow.appendChild(unreadBorderLabel);
    unreadBorderRow.appendChild(unreadBorderSwitch);

    unreadColorCard.appendChild(unreadColorHeader);
    unreadColorCard.appendChild(matchAccentRow);
    unreadColorCard.appendChild(customUnreadRow);
    unreadColorCard.appendChild(unreadBgBoost.row);
    unreadColorCard.appendChild(unreadBorderRow);
    unreadLeftCol.appendChild(unreadColorCard);

    const unreadMarkersCard = makeEl("div", "card");
    const unreadMarkersHeader = makeEl("div", "card-header");
    unreadMarkersHeader.appendChild(makeEl("span", "card-title", "Unread Indicators"));
    const unreadQuickActions = makeEl("div", "card-actions");
    const unreadBalancedBtn = makeEl("button", "btn", "Balanced");
    unreadBalancedBtn.type = "button";
    unreadBalancedBtn.title = "Apply a clean left bar, dot, accent timestamp, and subtle background boost";
    unreadBalancedBtn.addEventListener("click", () => {
      closeColorPicker();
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
      closeColorPicker();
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

    const unreadStripeWidth = makeRangeRow("Left Accent Stripe", "gmcUnreadStripeWidth", 0, 6, 1);
    unreadStripeWidth.input.addEventListener("input", () => {
      currentSettings.unreadStripeWidth = Number(unreadStripeWidth.input.value);
      emitChange(false);
    });

    const unreadDotRow = makeEl("div", "toggle-row");
    const unreadDotLabel = makeEl("label", "toggle-label", "Unread Dot Next to Sender");
    unreadDotLabel.htmlFor = "gmcUnreadDot";
    const unreadDotSwitch = makeEl("label", "switch");
    const unreadDotInput = makeEl("input");
    unreadDotInput.type = "checkbox";
    unreadDotInput.id = "gmcUnreadDot";
    unreadDotInput.addEventListener("change", () => {
      currentSettings.unreadDot = unreadDotInput.checked;
      emitChange(true);
    });
    unreadDotSwitch.appendChild(unreadDotInput);
    unreadDotSwitch.appendChild(makeEl("span", "slider"));
    unreadDotRow.appendChild(unreadDotLabel);
    unreadDotRow.appendChild(unreadDotSwitch);

    const timeModeLabel = makeEl("div", "control-label-group");
    timeModeLabel.appendChild(makeEl("span", "", "Timestamp & NEW Badge"));
    const timeModeGrid = makeEl("div", "time-mode-grid");
    const unreadTimeButtons = [];
    for (const modeDef of GMC.UNREAD_TIME_MODES || []) {
      const btn = makeEl("button", "mode-btn", modeDef.label);
      btn.type = "button";
      btn.dataset.unreadTime = modeDef.id;
      btn.addEventListener("click", () => {
        currentSettings.unreadTimeMode = modeDef.id;
        emitChange(true);
      });
      unreadTimeButtons.push(btn);
      timeModeGrid.appendChild(btn);
    }

    unreadMarkersCard.appendChild(unreadMarkersHeader);
    unreadMarkersCard.appendChild(unreadStripeWidth.row);
    unreadMarkersCard.appendChild(unreadDotRow);
    unreadMarkersCard.appendChild(timeModeLabel);
    unreadMarkersCard.appendChild(timeModeGrid);
    unreadRightCol.appendChild(unreadMarkersCard);

    // Full-width Live Row Preview
    const unreadPreviewCard = makeEl("div", "card tab-panel-full");
    const unreadPreviewHeader = makeEl("div", "card-header");
    unreadPreviewHeader.appendChild(makeEl("span", "card-title", "Live Preview (Unread vs. Read)"));
    unreadPreviewHeader.appendChild(makeEl("span", "helper-text", "Updates live with your active theme colors"));

    const unreadPreviewBox = makeEl("div", "unread-preview-list");
    const buildPreviewRow = (isUnread, senderText, subjectText, snippetText, timeText) => {
      const row = makeEl("div", isUnread ? "unread-preview-row is-unread" : "unread-preview-row");
      if (isUnread) {
        row.appendChild(makeEl("span", "preview-dot"));
      }
      row.appendChild(makeEl("span", "preview-sender", senderText));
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

    unreadPanel.appendChild(unreadLeftCol);
    unreadPanel.appendChild(unreadRightCol);
    unreadPanel.appendChild(unreadPreviewCard);

    body.appendChild(themesPanel);
    body.appendChild(layoutPanel);
    body.appendChild(unreadPanel);
    setActiveTab(activeTab);

    dialog.appendChild(header);
    dialog.appendChild(tabsBar);
    dialog.appendChild(body);
    backdrop.appendChild(dialog);
    backdrop.appendChild(colorPopover);
    shadow.appendChild(backdrop);

    // Header Actions
    enabledInput.addEventListener("change", () => {
      currentSettings.enabled = enabledInput.checked;
      emitChange(true);
    });

    resetBtn.addEventListener("click", () => {
      closeColorPicker();
      currentSettings = GMC.sanitizeSettings({
        ...GMC.DEFAULT_SETTINGS,
        customThemes: currentSettings.customThemes
      });
      statusNote.textContent = "Reset to defaults (saved custom themes kept).";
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
      setTimeout(() => URL.revokeObjectURL(url), 1000);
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
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Invalid theme JSON");
        }
        const merged = Object.prototype.hasOwnProperty.call(parsed, "customThemes")
          ? parsed
          : { ...parsed, customThemes: currentSettings.customThemes };
        closeColorPicker();
        currentSettings = GMC.sanitizeSettings(merged);
        statusNote.textContent = "Theme imported.";
        emitChange(true);
      } catch (_err) {
        statusNote.textContent = "Invalid theme JSON file.";
      } finally {
        importFile.value = "";
      }
    });

    refs = {
      dialog,
      themesTabBtn,
      layoutTabBtn,
      unreadTabBtn,
      enabled: enabledInput,
      showHeaderButton: showHeaderBtnInput,
      presetBadge,
      presetButtons,
      savedThemesCountBadge,
      savedThemesGrid,
      savedThemeItems: [],
      renderedSavedSig: null,
      emailModeButtons,
      logoBadge,
      logoButtons,
      shadeOffset,
      lineColorBtn,
      lineColorSwatch,
      lineColorHex,
      lineWidth,
      emailLineWidth,
      lineOpacity,
      cornerRadius,
      emailGap,
      rowPaddingY,
      fontScale,
      sidebarFontScale,
      sidebarIconScale,
      sidebarCountScale,
      composeBtnScale,
      colorSwatches,
      unreadUseAccent: unreadUseAccentInput,
      unreadColorBtn,
      unreadColorSwatch,
      unreadColorHex,
      unreadBgBoost,
      unreadBorderBoost: unreadBorderInput,
      unreadStripeWidth,
      unreadDot: unreadDotInput,
      unreadTimeButtons,
      unreadPreviewBox,
      unreadPreviewRow,
      statusNote,
      closeColorPicker
    };

    hostEl = host;
    return host;
  }

  function openModal(settings, onChange) {
    currentSettings = GMC.sanitizeSettings(settings);
    changeCallback = onChange;

    const wasClosed = !hostEl || !hostEl.isConnected;
    if (wasClosed) {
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
