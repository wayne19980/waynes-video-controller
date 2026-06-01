// background.js - Wayne's Video Controller & Snapshot background script
const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

// Listen for messages from content scripts
browserAPI.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'downloadScreenshot') {
    const { url, filename } = message;
    
    browserAPI.downloads.download({
      url: url,
      filename: filename,
      saveAs: false // Download silently to the default download folder
    }, (downloadId) => {
      if (browserAPI.runtime.lastError) {
        console.error('Download failed:', browserAPI.runtime.lastError.message);
        sendResponse({ success: false, error: browserAPI.runtime.lastError.message });
      } else {
        sendResponse({ success: true, downloadId });
      }
    });
    return true; // Keep message channel open for async response
  }
});
