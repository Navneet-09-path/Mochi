// Options page functionality
import { encrypt, decrypt, generateKey } from './utils/crypto.js';

const ENCRYPTION_KEY_STORAGE = 'mochi_encryption_key';
const API_KEY_STORAGE = 'mochi_api_key_encrypted';

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  setupEventListeners();
});

// Load saved settings
async function loadSettings() {
  try {
    // Load API key (if exists)
    const apiKeyData = await chrome.storage.local.get([API_KEY_STORAGE, ENCRYPTION_KEY_STORAGE]);
    if (apiKeyData[API_KEY_STORAGE] && apiKeyData[ENCRYPTION_KEY_STORAGE]) {
      try {
        const decryptedKey = await decrypt(apiKeyData[API_KEY_STORAGE], apiKeyData[ENCRYPTION_KEY_STORAGE]);
        document.getElementById('apiKey').value = decryptedKey;
      } catch (error) {
        console.error('Error decrypting API key:', error);
        // If decryption fails, clear the stored key
        await chrome.storage.local.remove([API_KEY_STORAGE, ENCRYPTION_KEY_STORAGE]);
      }
    }
    
    // Load default settings
    const settings = await chrome.storage.sync.get([
      'defaultLevel',
      'defaultMode',
      'defaultTheme',
      'simplificationLevel',
      'readingMode',
      'theme'
    ]);
    
    // Set default level
    if (settings.defaultLevel) {
      document.getElementById('defaultLevel').value = settings.defaultLevel;
    } else if (settings.simplificationLevel) {
      // Fallback to old setting name
      document.getElementById('defaultLevel').value = settings.simplificationLevel;
    }
    
    // Set default mode
    if (settings.defaultMode) {
      document.getElementById('defaultMode').value = settings.defaultMode;
    } else if (settings.readingMode) {
      // Fallback to old setting name
      document.getElementById('defaultMode').value = settings.readingMode;
    }
    
    // Set default theme
    if (settings.defaultTheme) {
      document.getElementById('defaultTheme').value = settings.defaultTheme;
    } else if (settings.theme) {
      // Fallback to old setting name
      document.getElementById('defaultTheme').value = settings.theme;
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Save API Key button
  document.getElementById('saveApiKey').addEventListener('click', saveApiKey);
  
  // Test API Key button
  document.getElementById('testApiKey').addEventListener('click', testApiKey);
  
  // Save All Settings button
  document.getElementById('saveSettings').addEventListener('click', saveAllSettings);
  
  // Clear All Settings button
  document.getElementById('clearData').addEventListener('click', clearAllData);
}

// Save API Key (encrypted)
async function saveApiKey() {
  const apiKeyInput = document.getElementById('apiKey');
  const apiKey = apiKeyInput.value.trim();
  
  if (!apiKey) {
    showStatus('Please enter an API key', 'error');
    return;
  }
  
  if (!apiKey.startsWith('gsk_')) {
    showStatus('Invalid API key format. Groq API keys start with "gsk_"', 'error');
    return;
  }
  
  try {
    // Generate or retrieve encryption key
    let encryptionKey = await chrome.storage.local.get(ENCRYPTION_KEY_STORAGE);
    if (!encryptionKey[ENCRYPTION_KEY_STORAGE]) {
      encryptionKey[ENCRYPTION_KEY_STORAGE] = generateKey();
      await chrome.storage.local.set(encryptionKey);
    }
    
    // Encrypt and save API key
    const encryptedKey = await encrypt(apiKey, encryptionKey[ENCRYPTION_KEY_STORAGE]);
    await chrome.storage.local.set({ [API_KEY_STORAGE]: encryptedKey });
    
    showStatus('API key saved successfully!', 'success');
    apiKeyInput.value = ''; // Clear input for security
  } catch (error) {
    console.error('Error saving API key:', error);
    showStatus('Error saving API key: ' + error.message, 'error');
  }
}

// Test API Key
async function testApiKey() {
  const apiKeyInput = document.getElementById('apiKey');
  const apiKey = apiKeyInput.value.trim();
  
  if (!apiKey) {
    // Try to load from storage
    const apiKeyData = await chrome.storage.local.get([API_KEY_STORAGE, ENCRYPTION_KEY_STORAGE]);
    if (!apiKeyData[API_KEY_STORAGE] || !apiKeyData[ENCRYPTION_KEY_STORAGE]) {
      showTestResult('No API key found. Please enter and save an API key first.', 'error');
      return;
    }
    
    try {
      const decryptedKey = await decrypt(apiKeyData[API_KEY_STORAGE], apiKeyData[ENCRYPTION_KEY_STORAGE]);
      await testConnection(decryptedKey);
    } catch (error) {
      showTestResult('Error decrypting API key: ' + error.message, 'error');
    }
  } else {
    await testConnection(apiKey);
  }
}

// Test API connection
async function testConnection(apiKey) {
  showTestResult('Testing connection...', 'info');
  
  try {
    const response = await fetch('https://api.groq.com/openai/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    
    if (response.ok) {
      showTestResult('✓ Connection successful! API key is valid.', 'success');
    } else {
      const error = await response.json();
      showTestResult('✗ Connection failed: ' + (error.error?.message || 'Invalid API key'), 'error');
    }
  } catch (error) {
    showTestResult('✗ Connection error: ' + error.message, 'error');
  }
}

// Save all default settings
async function saveAllSettings() {
  try {
    const defaultLevel = document.getElementById('defaultLevel').value;
    const defaultMode = document.getElementById('defaultMode').value;
    const defaultTheme = document.getElementById('defaultTheme').value;
    
    await chrome.storage.sync.set({
      defaultLevel,
      defaultMode,
      defaultTheme,
      // Also set as current settings for backward compatibility
      simplificationLevel: defaultLevel,
      readingMode: defaultMode,
      theme: defaultTheme
    });
    
    showStatus('All settings saved successfully!', 'success');
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Error saving settings: ' + error.message, 'error');
  }
}

// Clear all data
async function clearAllData() {
  if (!confirm('Are you sure you want to clear all settings and data? This cannot be undone.')) {
    return;
  }
  
  try {
    // Clear sync storage (settings)
    await chrome.storage.sync.clear();
    
    // Clear local storage (API key)
    await chrome.storage.local.clear();
    
    // Reset form
    document.getElementById('apiKey').value = '';
    document.getElementById('defaultLevel').value = 'MID';
    document.getElementById('defaultMode').value = 'General';
    document.getElementById('defaultTheme').value = 'default';
    
    showStatus('All data cleared successfully!', 'success');
    showTestResult('', '');
  } catch (error) {
    console.error('Error clearing data:', error);
    showStatus('Error clearing data: ' + error.message, 'error');
  }
}

// Show status message
function showStatus(message, type) {
  const statusEl = document.getElementById('saveStatus');
  statusEl.textContent = message;
  statusEl.className = `save-status ${type}`;
  
  setTimeout(() => {
    statusEl.textContent = '';
    statusEl.className = 'save-status';
  }, 5000);
}

// Show test result
function showTestResult(message, type) {
  const resultEl = document.getElementById('testResult');
  resultEl.textContent = message;
  resultEl.className = `test-result ${type}`;
}
