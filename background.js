import { processWithOpenAI } from './utils/api.js';

// Hardcoded Groq API key
const GROQ_API_KEY = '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';

// Simple request queue
const requestQueue = [];
let isProcessing = false;

// Process queue
async function processQueue() {
  if (isProcessing || requestQueue.length === 0) return;
  
  isProcessing = true;
  
  while (requestQueue.length > 0) {
    const request = requestQueue.shift();
    try {
      const result = await processWithOpenAI(request.text, request.settings, GROQ_API_KEY);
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
    // Always return configured since we have hardcoded key
    sendResponse({ configured: true });
    return true;
  }
});
