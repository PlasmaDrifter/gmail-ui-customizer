(function initGmailCustomizerBackground() {
  "use strict";

  const GMAIL_URL_PATTERN = "https://mail.google.com/*";

  async function toggleModalOnTab(tabId) {
    try {
      await browser.tabs.sendMessage(tabId, { type: "GMC_TOGGLE_MODAL" });
      return true;
    } catch (_err) {
      return false;
    }
  }

  async function focusTab(tab) {
    try {
      await browser.tabs.update(tab.id, { active: true });
      if (typeof tab.windowId === "number") {
        await browser.windows.update(tab.windowId, { focused: true });
      }
    } catch (_err) {
      // Tab or window closed concurrently.
    }
  }

  // Toggle the settings modal on the active Gmail tab, focus an open Gmail tab, or open Gmail.
  browser.action.onClicked.addListener(async (activeTab) => {
    if (activeTab && typeof activeTab.id === "number" && activeTab.url && activeTab.url.startsWith("https://mail.google.com/")) {
      await toggleModalOnTab(activeTab.id);
      return;
    }

    try {
      const gmailTabs = await browser.tabs.query({ url: GMAIL_URL_PATTERN });
      for (const target of gmailTabs) {
        if (typeof target.id === "number" && (await toggleModalOnTab(target.id))) {
          await focusTab(target);
          return;
        }
      }
      if (gmailTabs.length > 0 && typeof gmailTabs[0].id === "number") {
        await focusTab(gmailTabs[0]);
        return;
      }
    } catch (_err) {
      // Fallback below opens Gmail if tab querying is unavailable.
    }

    try {
      await browser.tabs.create({ url: "https://mail.google.com/" });
    } catch (_err) {
      // Window may be unavailable.
    }
  });
})();
