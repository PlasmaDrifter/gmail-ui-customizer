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

  browser.action.onClicked.addListener(async (activeTab) => {
    if (activeTab && typeof activeTab.id === "number" && activeTab.url && activeTab.url.startsWith("https://mail.google.com/")) {
      await toggleModalOnTab(activeTab.id);
      return;
    }

    try {
      const gmailTabs = await browser.tabs.query({ url: GMAIL_URL_PATTERN });
      if (gmailTabs.length > 0 && typeof gmailTabs[0].id === "number") {
        const target = gmailTabs[0];
        await browser.tabs.update(target.id, { active: true });
        if (typeof target.windowId === "number") {
          await browser.windows.update(target.windowId, { focused: true });
        }
        await toggleModalOnTab(target.id);
        return;
      }
    } catch (_err) {
      // Fallback below opens Gmail if querying tabs fails.
    }

    await browser.tabs.create({ url: "https://mail.google.com/" });
  });
})();
