# Gmail UI Customizer

Firefox Manifest V3 WebExtension for customizing Gmail's visual theme, surface darkness or light colors, email body styling, unread email highlights, custom favicons with live unread badges, sidebar icon sizing and tinting, GUI line color and thickness, row spacing, header lockup logo, and corner roundness directly inside Gmail with live updates.

**[Install from Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/gmail-ui-customizer/)**

## Screenshots

### In-Page Settings Modal
| Themes & Colors (`Tokyo Night`) | Layout (`Soft Sage`) |
| --- | --- |
| ![Themes & Colors Settings Tab](screenshots/themes-settings.png) | ![Layout Settings Tab](screenshots/layout-settings.png) |

### Unread Emails & Favicon Settings
| Unread Emails (`Warm Charcoal`) | Favicon (`Tokyo Night`, `Folded M` + `Classic Red`) |
| --- | --- |
| ![Unread Emails Settings Tab](screenshots/unread-settings.png) | ![Favicon Settings Tab](screenshots/favicon-settings.png) |

### Custom Favicon Presets (10 Themes, 4 Styles & Live Unread Badges)
![Custom Favicon Presets](screenshots/favicon-presets.png)

### Varied Theme & Border Views
| Tokyo Night (`22 px` Radius, `3.5 px` Borders, `NEW` Badge) | Warm Paper Light (`22 px` Radius, `3.5 px` Borders, `Time Pill`) |
| --- | --- |
| ![Tokyo Night Rounded Borders Theme](screenshots/theme-tokyo-night.png) | ![Warm Paper Light Rounded Theme](screenshots/theme-warm-paper.png) |

| Everforest Dark (Flat List Rows) | Omarchy (Navy & Peach Contrast) |
| --- | --- |
| ![Everforest Dark Theme](screenshots/theme-everforest.png) | ![Omarchy Theme](screenshots/theme-omarchy.png) |

---

## Features

- **Built-In Presets, Saved Custom Themes & Shade Slider**: Switch between 10 built-in presets (*Charcoal Dark*, *Midnight OLED*, *Soft Slate*, *Warm Charcoal*, *Omarchy*, *Soft Sage*, *Catppuccin Mocha*, *Everforest Dark*, *Tokyo Night*, and *Warm Paper*) on the **Themes & Colors** tab, save up to 24 reusable custom palettes under **Saved Custom Themes**, and fine-tune surface brightness smoothly from `-25%` to `+25%`. Switching presets or saved themes updates only colors while preserving your layout, line, spacing, and unread settings.
- **Email Body Styling Modes**: Choose between *Theme Colors* (apply your palette to message backgrounds, text, links, quotes, and code blocks), *Adaptive Invert* (darkens bright HTML emails while keeping embedded media colors intact), or *Original*.
- **Unread Email Highlights Tab**: Dedicated tab with live preview for custom unread accent override, left accent stripe (`0 px` to `6 px`), unread dot indicator, highlighted row border, background intensity boost (`0%` to `40%`), and timestamp styles (*Standard*, *Accent Time*, *Time Pill*, *NEW Tag*).
- **Custom Colors & Auto Contrast**: Customize 12 core colors (*Outer Canvas*, *Sidebar*, *Top Header*, *Row Surface*, *Email Body*, *Unread Row*, *Hover Row*, *Accent*, *Primary Text*, *Muted Text*, *Sidebar Text*, and *Sidebar Icons*) plus 6 additional overrides via **More Colors** (*Header Text*, *Input / Search*, *Buttons / Chips*, *Selected Row*, *Active Nav Pill*, and *Accent Text*) using a floating color picker with preset chips, shade slider, and hex input, or click **Auto** / **Auto Text** for automatic theme-matched values.
- **Sidebar Scaling, Compact Compose Pill & Collapsed Rail Polish**: Independently scale *Sidebar Text* (`85%`–`150%`), *Sidebar Icons* (`85%`–`150%`), *Inbox Counts* (`85%`–`175%`), and *Compose Scale* (`75%`–`150%`), with a compact borderless pill **Compose Button** featuring live **Height** (`28`–`56 px`), **Width** (`Auto` or `50%`–`100%` dynamically aligned edge-to-edge with Gmail's real Inbox pill), and **Roundness** (`4`–`28 px` / `Pill`) sliders plus contrast-matched pencil icon. Includes uniform high-contrast folder icons, Material user-label icons, and theme-accent unread badges in the collapsed sidebar rail.
- **Selectable Gmail Header Logos**: Choose from six theme-adaptive header logos (*Default* with themed Gmail wordmark, *Folded M*, *Wireframe*, *Paper Plane*, *Dual-Tone*, *Terminal*).
- **GUI Line Customization**: Control border and divider color, opacity (`0%` to `100%`), general **GUI Thickness** (`0 px` to `4 px`), and separate **Email List Lines** thickness (`0 px` to `4 px`) without double lines across the inbox list, compose windows, inline replies, and reading pane.
- **Roundness & Spacing Controls**: Adjust corner roundness (`0 px` to `24 px`), gap between email rows (`0 px` to `18 px`), vertical row padding (`2 px` to `18 px`), and text scale (`85%` to `125%`) live without reloading Gmail.
- **Custom Favicons & Live Unread Badges Tab**: Dedicated **Favicon** tab with four maximized `64x64` vector icon styles (*Rounded Tile*, *Folded M*, *Outline*, *Solid Fill*) plus Gmail's *Default* icon, **Match Active Theme** (follows active surface, accent, and *Shade Offset*) or any of the 10 preset color palettes, an **Icon Scale** slider (`50%`–`100%`) to scale the artwork inside the fixed browser tab slot without shrinking the badge, live preview strip (*No Unread*, `3`, `24`, `99+`, *Tab 16px*, *HiDPI 32px*), and unread badge controls (*Count*, *Dot*, or *Hidden* display, *Accent*, *Classic Red* `#d93025`, or *Custom* badge fill, a **Badge Number Color** picker with **Auto** contrast toggle, and a **Badge Size** slider from `100%` to `200%`, default `125%`). Unread counts are read from Gmail's Inbox nav badge when mounted (with a strict folder-prefix title fallback so subjects containing numbers like `(2026)` do not trigger false counts), use WCAG-safe auto-contrast badge text by default, and restore Gmail's current native favicon cleanly when disabled or reset to *Default*.
- **Centered Draggable Modal**: Four-tab (`Themes & Colors`, `Layout`, `Unread Emails`, `Favicon`), fixed-height modal that opens over Gmail without dimming the page behind it; accessible from the Firefox toolbar icon or an optional top-bar shortcut next to Gmail's Settings gear.
- **Backup & Restore**: Export and import custom theme configurations as JSON files, or toggle customization on/off anytime.

---

## Installation

### From Firefox Add-ons (Recommended)

- Install directly from [Gmail UI Customizer on Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/gmail-ui-customizer/).

### From GitHub Releases (`.xpi` / `.zip`)

- Download the `.xpi` package from the [Releases](../../releases) page.
  - Standard release Firefox requires Mozilla-signed add-ons for permanent installation (use the signed release from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/gmail-ui-customizer/), load the unsigned `.xpi` in Firefox Developer Edition / Nightly with `xpinstall.signatures.required` disabled, or extract the `.zip` and load `manifest.json` via `about:debugging`).

### Temporary Installation in Standard Firefox

1. Clone or download this repository (or extract the release archive).
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...**.
4. Select `manifest.json`.
5. Open `https://mail.google.com/` and click the extension icon or top-bar Customizer button.

---

## Building & Linting

Build `gmail-ui-customizer-v<version>.zip` and `gmail-ui-customizer.xpi`:

```bash
./build.sh
```

Validate against Mozilla Add-ons rules with `web-ext`:

```bash
npx web-ext lint --ignore-files build.sh README.md "icons/icon.svg" "screenshots/*" "*.zip" "*.xpi"
```

---

## Permissions & Privacy

- `https://mail.google.com/*`: Styles Gmail and injects the in-page settings modal.
- `storage`: Persists theme preferences locally via `browser.storage.local` (plus a local page cache without saved theme names at `document_start` to prevent bright flashes on load).
- **Data Collection**: None (`data_collection_permissions.required: ["none"]`). No external network requests, tracking, or telemetry.
