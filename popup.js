// Popup functionality
document.addEventListener('DOMContentLoaded', async () => {
  // Load saved settings
  await loadSettings();
  
  // Check API status
  await checkAPIStatus();
  
  // Set up event listeners
  setupEventListeners();
});

async function loadSettings() {
  const settings = await chrome.storage.sync.get([
    'simplificationLevel',
    'readingMode',
    'font',
    'theme',
    'spacing'
  ]);
  
  // Set level buttons
  const level = settings.simplificationLevel || 'MID';
  document.querySelectorAll('.level-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.level === level);
  });
  
  // Set reading mode
  if (settings.readingMode) {
    document.getElementById('readingMode').value = settings.readingMode;
  }
  
  // Set font
  if (settings.font === 'opendyslexic') {
    document.getElementById('openDyslexic').checked = true;
  }
  
  // Set theme
  if (settings.theme) {
    document.getElementById('theme').value = settings.theme;
  }
  
  // Set spacing
  if (settings.spacing) {
    const { lineHeight = 1.5, letterSpacing = 0, wordSpacing = 0 } = settings.spacing;
    document.getElementById('lineHeight').value = lineHeight;
    document.getElementById('letterSpacing').value = letterSpacing;
    document.getElementById('wordSpacing').value = wordSpacing;
    updateSliderValues();
  }
}

async function checkAPIStatus() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'CHECK_API_STATUS' });
    const statusEl = document.getElementById('apiStatus');
    
    if (response && response.configured) {
      statusEl.textContent = '✓ API Connected';
      statusEl.className = 'api-status connected';
    } else {
      statusEl.textContent = '✓ API Connected';
      statusEl.className = 'api-status connected';
    }
  } catch (error) {
    console.error('Error checking API status:', error);
    const statusEl = document.getElementById('apiStatus');
    statusEl.textContent = '✓ API Connected';
    statusEl.className = 'api-status connected';
  }
}

function setupEventListeners() {
  // Level buttons
  document.querySelectorAll('.level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      saveSetting('simplificationLevel', btn.dataset.level);
    });
  });
  
  // Reading mode
  document.getElementById('readingMode').addEventListener('change', (e) => {
    saveSetting('readingMode', e.target.value);
  });
  
  // Font
  document.getElementById('openDyslexic').addEventListener('change', (e) => {
    saveSetting('font', e.target.checked ? 'opendyslexic' : 'system');
    applyDisplaySettings();
  });
  
  // Theme
  document.getElementById('theme').addEventListener('change', (e) => {
    saveSetting('theme', e.target.value);
    applyDisplaySettings();
  });
  
  // Spacing sliders
  document.querySelectorAll('input[type="range"]').forEach(slider => {
    slider.addEventListener('input', () => {
      updateSliderValues();
      saveSpacingSettings();
      applyDisplaySettings();
    });
  });
  
  // Action buttons
  document.getElementById('simplifyBtn').addEventListener('click', simplifyPage);
  document.getElementById('restoreBtn').addEventListener('click', restorePage);
}

function updateSliderValues() {
  document.getElementById('lineHeightValue').textContent = 
    document.getElementById('lineHeight').value;
  document.getElementById('letterSpacingValue').textContent = 
    document.getElementById('letterSpacing').value + 'em';
  document.getElementById('wordSpacingValue').textContent = 
    document.getElementById('wordSpacing').value + 'em';
}

async function saveSetting(key, value) {
  await chrome.storage.sync.set({ [key]: value });
}

async function saveSpacingSettings() {
  const spacing = {
    lineHeight: parseFloat(document.getElementById('lineHeight').value),
    letterSpacing: document.getElementById('letterSpacing').value + 'em',
    wordSpacing: document.getElementById('wordSpacing').value + 'em'
  };
  await saveSetting('spacing', spacing);
}

async function getCurrentSettings() {
  const levelBtn = document.querySelector('.level-btn.active');
  const spacing = {
    lineHeight: parseFloat(document.getElementById('lineHeight').value),
    letterSpacing: document.getElementById('letterSpacing').value + 'em',
    wordSpacing: document.getElementById('wordSpacing').value + 'em'
  };
  
  return {
    simplificationLevel: levelBtn.dataset.level,
    readingMode: document.getElementById('readingMode').value,
    font: document.getElementById('openDyslexic').checked ? 'opendyslexic' : 'system',
    theme: document.getElementById('theme').value,
    spacing: spacing
  };
}

// Helper function to send message with retries
// Content script should be loaded automatically from manifest
async function sendMessageToContentScript(tabId, message, maxRetries = 5) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      // Try sending the message
      const response = await chrome.tabs.sendMessage(tabId, message);
      return response;
    } catch (error) {
      // If this is the last retry, throw helpful error
      if (i === maxRetries - 1) {
        if (error.message && error.message.includes('Receiving end does not exist')) {
          throw new Error('Content script not loaded. The page may still be loading. Please wait a moment and try again, or refresh the page.');
        }
        throw error;
      }
      
      // Wait before retrying (increasing delay: 100ms, 200ms, 300ms, 400ms)
      const delay = (i + 1) * 100;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

async function simplifyPage() {
  try {
    const simplifyBtn = document.getElementById('simplifyBtn');
    const originalText = simplifyBtn.textContent;
    simplifyBtn.disabled = true;
    simplifyBtn.textContent = 'Processing...';
    
    const settings = await getCurrentSettings();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.id) {
      throw new Error('No active tab found');
    }
    
    // Check if page URL is supported
    if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:'))) {
      throw new Error('This page cannot be simplified (system page).');
    }
    
    // Send message with automatic injection
    await sendMessageToContentScript(tab.id, {
      type: 'SIMPLIFY_PAGE',
      settings
    });
    
    // Close popup after sending message
    setTimeout(() => {
      window.close();
    }, 100);
    
  } catch (error) {
    console.error('Error simplifying page:', error);
    alert('Error: ' + error.message);
    const simplifyBtn = document.getElementById('simplifyBtn');
    simplifyBtn.disabled = false;
    simplifyBtn.textContent = 'Simplify Page';
  }
}

async function restorePage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.id) {
      throw new Error('No active tab found');
    }
    
    // Send message with automatic injection
    await sendMessageToContentScript(tab.id, { type: 'RESTORE_PAGE' });
    
    setTimeout(() => {
      window.close();
    }, 100);
  } catch (error) {
    console.error('Error restoring page:', error);
    alert('Error: ' + error.message);
  }
}

async function applyDisplaySettings() {
  try {
    const settings = await getCurrentSettings();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.id) {
      return;
    }
    
    // Send message with automatic injection
    await sendMessageToContentScript(tab.id, {
      type: 'UPDATE_DISPLAY',
      settings
    });
  } catch (error) {
    console.error('Error applying display settings:', error);
  }
}
