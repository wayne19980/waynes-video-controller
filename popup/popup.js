// popup.js - Wayne's Video Controller popup controller
const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

const masterOverlayToggle = document.getElementById('masterOverlayToggle');
const btnCaptureCurrent = document.getElementById('btnCaptureCurrent');
const btnConfigure = document.getElementById('btnConfigure');
const feedbackText = document.getElementById('popupFeedback');

// Load stored settings
function loadSettings() {
  browserAPI.storage.sync.get(['settings'], (result) => {
    if (result.settings) {
      masterOverlayToggle.checked = result.settings.autoShowOverlay !== false;
    }
  });
}

// Save toggle settings
masterOverlayToggle.addEventListener('change', () => {
  const isEnabled = masterOverlayToggle.checked;
  
  browserAPI.storage.sync.get(['settings'], (result) => {
    let settings = result.settings || {};
    settings.autoShowOverlay = isEnabled;
    
    browserAPI.storage.sync.set({ settings }, () => {
      showFeedback(isEnabled ? 'Overlays enabled' : 'Overlays disabled', 'success');
    });
  });
});

// Configure button action
btnConfigure.addEventListener('click', () => {
  if (browserAPI.runtime.openOptionsPage) {
    browserAPI.runtime.openOptionsPage();
  } else {
    window.open(browserAPI.runtime.getURL('options/options.html'));
  }
});

// Capture action targeting active tab content script
btnCaptureCurrent.addEventListener('click', () => {
  browserAPI.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) {
      showFeedback('No active tab found', 'error');
      return;
    }

    const tabId = tabs[0].id;
    
    // Check if URL is a browser restricted page (like about:config or chrome://)
    if (tabs[0].url && (tabs[0].url.startsWith('about:') || tabs[0].url.startsWith('chrome://') || tabs[0].url.startsWith('moz-extension://'))) {
      showFeedback('Cannot capture in browser page', 'error');
      return;
    }

    showFeedback('Capturing...', 'info');

    browserAPI.tabs.sendMessage(tabId, { action: 'takeTabScreenshot' }, (response) => {
      // Handle response or error
      if (browserAPI.runtime.lastError) {
        console.error(browserAPI.runtime.lastError);
        showFeedback('No video detected on page', 'error');
      } else if (response && response.success) {
        showFeedback('Preview shown in tab!', 'success');
        window.close(); // Close popup to let user interact with modal
      } else {
        showFeedback(response?.error || 'No active video found', 'error');
      }
    });
  });
});

// Show status feedback
let feedbackTimeout;
function showFeedback(message, type = 'info') {
  clearTimeout(feedbackTimeout);
  feedbackText.textContent = message;
  feedbackText.className = 'feedback-text';
  
  if (type === 'success') feedbackText.classList.add('success');
  if (type === 'error') feedbackText.classList.add('error');

  feedbackTimeout = setTimeout(() => {
    feedbackText.textContent = '';
    feedbackText.className = 'feedback-text';
  }, 3000);
}

// Initialize popup
document.addEventListener('DOMContentLoaded', loadSettings);
