import { processWithOpenAI } from './utils/api.js';
import { decrypt } from './utils/crypto.js';

const ENCRYPTION_KEY_STORAGE = 'mochi_encryption_key';
const API_KEY_STORAGE = 'mochi_api_key_encrypted';

// Fallback hardcoded Groq API key (for backward compatibility)
const FALLBACK_API_KEY = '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';

// Simple request queue
const requestQueue = [];
let isProcessing = false;

// Get API key from storage or use fallback
async function getApiKey() {
  try {
    const data = await chrome.storage.local.get([API_KEY_STORAGE, ENCRYPTION_KEY_STORAGE]);
    if (data[API_KEY_STORAGE] && data[ENCRYPTION_KEY_STORAGE]) {
      const decryptedKey = await decrypt(data[API_KEY_STORAGE], data[ENCRYPTION_KEY_STORAGE]);
      return decryptedKey;
    }
  } catch (error) {
    console.error('Error retrieving API key from storage:', error);
  }
  // Fallback to hardcoded key
  return FALLBACK_API_KEY;
}

// Process queue
async function processQueue() {
  if (isProcessing || requestQueue.length === 0) return;
  
  isProcessing = true;
  
  while (requestQueue.length > 0) {
    const request = requestQueue.shift();
    try {
      const apiKey = await getApiKey();
      const result = await processWithOpenAI(request.text, request.settings, apiKey);
      chrome.tabs.sendMessage(request.tabId, {
        type: 'SIMPLIFICATION_COMPLETE',
        data: result,
        requestId: request.requestId
      });
    } catch (error) {
      console.error('Simplification error:', error);
      chrome.tabs.sendMessage(request.tabId, {
        type: 'SIMPLIFICATION_ERROR',
        error: error.message,
        requestId: request.requestId
      });
    }
  }
  
  isProcessing = false;
}

// Listen for simplification requests from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SIMPLIFY_TEXT') {
    const requestId = Date.now() + Math.random();
    const request = {
      tabId: sender.tab.id,
      text: message.text,
      settings: message.settings,
      requestId
    };
    
    requestQueue.push(request);
    processQueue();
    
    sendResponse({ requestId, status: 'queued' });
    return true;
  }
  
  if (message.type === 'CHECK_API_STATUS') {
    // Check if API key is stored (always return true since we have fallback)
    (async () => {
      try {
        const data = await chrome.storage.local.get([API_KEY_STORAGE, ENCRYPTION_KEY_STORAGE]);
        const configured = !!(data[API_KEY_STORAGE] && data[ENCRYPTION_KEY_STORAGE]);
        sendResponse({ configured: configured || true }); // Always true since we have fallback
      } catch (error) {
        sendResponse({ configured: true }); // Fallback to true on error
      }
    })();
    return true; // Keep message channel open for async response
  }
});
