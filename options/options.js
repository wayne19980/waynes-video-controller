// options.js - Wayne's Video Controller settings controller
const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

const DEFAULT_SETTINGS = {
  speedStep: 0.25,
  rewindStep: 5,
  advanceStep: 5,
  rewindStepLong: 30,
  advanceStepLong: 30,
  snapshotFormat: 'png',
  autoShowOverlay: true,
  rememberSpeed: false,
  lastSpeed: 1.0,
  hotkeys: {
    decreaseSpeed: '-',
    increaseSpeed: '+',
    resetSpeed: '0',
    rewind5s: '4',
    advance5s: '6',
    rewind30s: '7',
    advance30s: '9',
    prevFrame: '/',
    nextFrame: '*',
    copySnapshot: '5',
    downloadSnapshot: '',
    toggleOverlay: '1',
    toggleWebFullscreen: '3'
  }
};

let currentHotkeys = { ...DEFAULT_SETTINGS.hotkeys };

// DOM Elements
const speedStepInput = document.getElementById('speedStep');
const rewindStepInput = document.getElementById('rewindStep');
const advanceStepInput = document.getElementById('advanceStep');
const rewindStepLongInput = document.getElementById('rewindStepLong');
const advanceStepLongInput = document.getElementById('advanceStepLong');
const autoShowOverlayCheckbox = document.getElementById('autoShowOverlay');
const rememberSpeedCheckbox = document.getElementById('rememberSpeed');
const statusMessage = document.getElementById('statusMessage');
const btnSave = document.getElementById('btnSave');
const btnRestore = document.getElementById('btnRestore');

// Load saved settings
function loadSettings() {
  browserAPI.storage.sync.get(['settings'], (result) => {
    const settings = result.settings || DEFAULT_SETTINGS;
    
    // Playback settings
    speedStepInput.value = settings.speedStep ?? DEFAULT_SETTINGS.speedStep;
    rewindStepInput.value = settings.rewindStep ?? DEFAULT_SETTINGS.rewindStep;
    advanceStepInput.value = settings.advanceStep ?? DEFAULT_SETTINGS.advanceStep;
    rewindStepLongInput.value = settings.rewindStepLong ?? DEFAULT_SETTINGS.rewindStepLong;
    advanceStepLongInput.value = settings.advanceStepLong ?? DEFAULT_SETTINGS.advanceStepLong;
    
    // Checkboxes
    autoShowOverlayCheckbox.checked = settings.autoShowOverlay ?? DEFAULT_SETTINGS.autoShowOverlay;
    rememberSpeedCheckbox.checked = settings.rememberSpeed ?? DEFAULT_SETTINGS.rememberSpeed;

    // Snapshot format radio
    const format = settings.snapshotFormat || DEFAULT_SETTINGS.snapshotFormat;
    const radioBtn = document.querySelector(`input[name="snapshotFormat"][value="${format}"]`);
    if (radioBtn) radioBtn.checked = true;

    // Hotkeys
    currentHotkeys = { ...DEFAULT_SETTINGS.hotkeys, ...(settings.hotkeys || {}) };
    updateHotkeyInputs();
  });
}

// Update UI hotkey boxes
// Update UI hotkey boxes
function updateHotkeyInputs() {
  for (const [action, key] of Object.entries(DEFAULT_SETTINGS.hotkeys)) {
    const input = document.getElementById(`key-${action}`);
    if (input) {
      const activeKey = currentHotkeys[action] !== undefined ? currentHotkeys[action] : key;
      input.value = activeKey;
      // Update sibling KBD label
      const kbd = input.parentElement.querySelector('.key-preview');
      if (kbd) {
        kbd.textContent = activeKey === '' ? 'None' : (activeKey === ' ' ? 'Space' : activeKey.toUpperCase());
      }
    }
  }
}

// Bind key capture events to hotkey inputs
document.querySelectorAll('.hotkey-input').forEach(input => {
  input.addEventListener('keydown', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const key = e.key;
    const action = input.id.replace('key-', '');

    // Allow clearing the key if Backspace, Delete or Escape is pressed
    if (key === 'Backspace' || key === 'Delete' || key === 'Escape') {
      currentHotkeys[action] = '';
      input.value = '';
      const kbd = input.parentElement.querySelector('.key-preview');
      if (kbd) {
        kbd.textContent = 'None';
      }
      showStatus('Hotkey cleared. Press "Save Changes" to apply.', 'info');
      input.blur();
      return;
    }

    // Ignore modifier keys alone (Shift, Ctrl, Alt, Meta)
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(key)) {
      return;
    }

    // Capture the key
    const normalizedKey = key.toLowerCase();
    
    // Check if key is already bound to another action (only if key is not empty)
    let isDuplicate = false;
    if (normalizedKey !== '') {
      for (const [act, k] of Object.entries(currentHotkeys)) {
        if (act !== action && k === normalizedKey) {
          isDuplicate = true;
          break;
        }
      }
    }

    if (isDuplicate) {
      showStatus(`Key "${key.toUpperCase()}" is already bound to another action!`, 'error');
      return;
    }

    currentHotkeys[action] = normalizedKey;
    input.value = normalizedKey;
    
    const kbd = input.parentElement.querySelector('.key-preview');
    if (kbd) {
      kbd.textContent = normalizedKey === ' ' ? 'Space' : key.toUpperCase();
    }

    showStatus('Press "Save Changes" to apply.', 'info');
    input.blur(); // Blur focus
  });
});

// Save settings to storage
// Save settings to storage
function saveSettings() {
  const selectedFormat = document.querySelector('input[name="snapshotFormat"]:checked').value;

  const newSettings = {
    speedStep: parseFloat(speedStepInput.value),
    rewindStep: parseInt(rewindStepInput.value),
    advanceStep: parseInt(advanceStepInput.value),
    rewindStepLong: parseInt(rewindStepLongInput.value),
    advanceStepLong: parseInt(advanceStepLongInput.value),
    autoShowOverlay: autoShowOverlayCheckbox.checked,
    rememberSpeed: rememberSpeedCheckbox.checked,
    snapshotFormat: selectedFormat,
    hotkeys: { ...currentHotkeys }
  };

  browserAPI.storage.sync.set({ settings: newSettings }, () => {
    showStatus('Settings saved successfully!', 'success');
  });
}

// Restore default settings
function restoreDefaults() {
  if (confirm('Are you sure you want to restore all settings to defaults?')) {
    speedStepInput.value = DEFAULT_SETTINGS.speedStep;
    rewindStepInput.value = DEFAULT_SETTINGS.rewindStep;
    advanceStepInput.value = DEFAULT_SETTINGS.advanceStep;
    rewindStepLongInput.value = DEFAULT_SETTINGS.rewindStepLong;
    advanceStepLongInput.value = DEFAULT_SETTINGS.advanceStepLong;
    autoShowOverlayCheckbox.checked = DEFAULT_SETTINGS.autoShowOverlay;
    rememberSpeedCheckbox.checked = DEFAULT_SETTINGS.rememberSpeed;
    
    const radioBtn = document.querySelector(`input[name="snapshotFormat"][value="${DEFAULT_SETTINGS.snapshotFormat}"]`);
    if (radioBtn) radioBtn.checked = true;

    currentHotkeys = { ...DEFAULT_SETTINGS.hotkeys };
    updateHotkeyInputs();

    showStatus('Restored to defaults. Press "Save Changes" to confirm.', 'info');
  }
}

// Display feedback messages
let statusTimeout;
function showStatus(message, type = 'info') {
  clearTimeout(statusTimeout);
  statusMessage.textContent = message;
  statusMessage.className = 'status-message';
  
  if (type === 'success') {
    statusMessage.classList.add('success');
  } else if (type === 'error') {
    statusMessage.style.color = '#ef4444';
  } else {
    statusMessage.style.color = '#a5b4fc';
  }

  statusTimeout = setTimeout(() => {
    statusMessage.textContent = '';
    statusMessage.className = 'status-message';
    statusMessage.style.color = '';
  }, 4000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', loadSettings);
btnSave.addEventListener('click', saveSettings);
btnRestore.addEventListener('click', restoreDefaults);
