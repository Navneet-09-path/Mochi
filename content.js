// Inline applyDisplaySettings to avoid ES6 import issues
function applyDisplaySettings(element, settings) {
  const {
    font = 'system',
    theme = 'default',
    spacing = {}
  } = settings;
  
  // Apply font
  if (font === 'opendyslexic') {
    element.classList.add('opendyslexic-font');
  } else {
    element.classList.remove('opendyslexic-font');
  }
  
  // Apply theme
  element.className = element.className.replace(/mochi-theme-\w+/g, '');
  element.classList.add(`mochi-theme-${theme}`);
  
  // Apply spacing
  if (spacing.lineHeight) {
    element.style.lineHeight = spacing.lineHeight;
  }
  if (spacing.letterSpacing) {
    element.style.letterSpacing = spacing.letterSpacing;
  }
  if (spacing.wordSpacing) {
    element.style.wordSpacing = spacing.wordSpacing;
  }
}

let originalContent = null;
let isProcessing = false;
let currentRequestId = null;
const processingOverlayId = 'mochi-processing-overlay';

// Create processing overlay
function createProcessingOverlay() {
  const overlay = document.createElement('div');
  overlay.id = processingOverlayId;
  overlay.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 10px 15px;
    border-radius: 5px;
    z-index: 999999;
    font-family: Arial, sans-serif;
    font-size: 14px;
    display: none;
  `;
  overlay.textContent = 'Processing with Groq API...';
  document.body.appendChild(overlay);
}

// Show/hide processing overlay
function showProcessingOverlay() {
  const overlay = document.getElementById(processingOverlayId);
  if (overlay) overlay.style.display = 'block';
}

function hideProcessingOverlay() {
  const overlay = document.getElementById(processingOverlayId);
  if (overlay) overlay.style.display = 'none';
}

// Extract main content from page
function extractMainContent() {
  const clone = document.body.cloneNode(true);
  
  // Remove unwanted elements
  const selectors = [
    'script', 'style', 'nav', 'header', 'footer', 
    '.nav', '.header', '.footer', '.sidebar', '.ad',
    'iframe', '[role="navigation"]', '[role="banner"]'
  ];
  
  selectors.forEach(selector => {
    clone.querySelectorAll(selector).forEach(el => el.remove());
  });
  
  // Get text content
  return clone.textContent.trim().substring(0, 10000); // Limit to 10k chars
}

// Main simplification function
async function simplifyPage(settings) {
  if (isProcessing) {
    console.log('Already processing...');
    return;
  }
  
  isProcessing = true;
  showProcessingOverlay();
  
  try {
    // Save original content (excluding the processing overlay)
    if (!originalContent) {
      const overlay = document.getElementById(processingOverlayId);
      const overlayHTML = overlay ? overlay.outerHTML : '';
      originalContent = document.body.innerHTML.replace(overlayHTML, '');
    }
    
    // Extract and clean text
    const text = extractMainContent();
    
    if (!text || text.length === 0) {
      throw new Error('No text content found on this page');
    }
    
    console.log('Sending text to background for processing...');
    
    // Send to background for processing
    const response = await chrome.runtime.sendMessage({
      type: 'SIMPLIFY_TEXT',
      text,
      settings
    });
    
    if (response && response.requestId) {
      currentRequestId = response.requestId;
      console.log('Request queued with ID:', currentRequestId);
    } else {
      throw new Error('No response from background script');
    }
    
  } catch (error) {
    console.error('Simplification error:', error);
    showError(error.message || 'Failed to start simplification');
    hideProcessingOverlay();
    isProcessing = false;
  }
}

// Apply simplified content
function applySimplifiedContent(simplifiedText) {
  try {
    // Create new content structure
    const container = document.createElement('div');
    container.id = 'mochi-simplified-content';
    container.innerHTML = simplifiedText;
    
    // Apply display settings
    getCurrentSettings().then(settings => {
      applyDisplaySettings(container, settings);
    });
    
    // Replace body content
    document.body.innerHTML = '';
    document.body.appendChild(container);
    
    console.log('Simplified content applied successfully');
  } catch (error) {
    console.error('Error applying simplified content:', error);
    showError('Failed to apply simplified content');
  }
}

// Get current settings from storage
async function getCurrentSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get([
      'simplificationLevel',
      'readingMode',
      'font',
      'theme',
      'spacing'
    ], (settings) => {
      resolve(settings || {});
    });
  });
}

function restorePage() {
  if (originalContent) {
    // Restore original HTML content
    document.body.innerHTML = originalContent;
    
    // Remove all extension-added CSS classes from body
    document.body.classList.remove('opendyslexic-font');
    document.body.className = document.body.className.replace(/mochi-theme-\w+/g, '');
    
    // Remove all extension-added inline styles from body
    document.body.style.lineHeight = '';
    document.body.style.letterSpacing = '';
    document.body.style.wordSpacing = '';
    
    // Remove simplified content container if it exists
    const simplifiedContainer = document.getElementById('mochi-simplified-content');
    if (simplifiedContainer) {
      simplifiedContainer.remove();
    }
    
    // Remove processing overlay if it exists
    const overlay = document.getElementById(processingOverlayId);
    if (overlay) {
      overlay.remove();
    }
    
    // Recreate the processing overlay for future use
    createProcessingOverlay();
    
    // Reset state variables
    originalContent = null;
    isProcessing = false;
    currentRequestId = null;
    
    console.log('Page restored to original state');
  } else {
    // Even if originalContent is null, clean up any modifications
    // Remove extension-added CSS classes
    document.body.classList.remove('opendyslexic-font');
    document.body.className = document.body.className.replace(/mochi-theme-\w+/g, '');
    
    // Remove extension-added inline styles
    document.body.style.lineHeight = '';
    document.body.style.letterSpacing = '';
    document.body.style.wordSpacing = '';
    
    // Remove simplified content container if it exists
    const simplifiedContainer = document.getElementById('mochi-simplified-content');
    if (simplifiedContainer) {
      simplifiedContainer.remove();
    }
    
    // Remove processing overlay if it exists
    const overlay = document.getElementById(processingOverlayId);
    if (overlay) {
      overlay.remove();
    }
    
    // Recreate the processing overlay for future use
    createProcessingOverlay();
    
    // Reset state variables
    isProcessing = false;
    currentRequestId = null;
    
    console.log('Page cleaned up (no original content saved)');
  }
}

function updateDisplaySettings(settings) {
  applyDisplaySettings(document.body, settings);
}

function showError(errorMessage) {
  const overlay = document.getElementById(processingOverlayId);
  if (overlay) {
    overlay.textContent = `Error: ${errorMessage}`;
    overlay.style.background = 'rgba(255, 0, 0, 0.8)';
    setTimeout(() => {
      overlay.style.display = 'none';
      overlay.textContent = 'Processing with Groq API...';
      overlay.style.background = 'rgba(0, 0, 0, 0.8)';
    }, 5000);
  }
}

// Initialize
createProcessingOverlay();

// Single message listener for all message types
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Content script received message:', message.type);
  
  // Handle ping to check if content script is loaded
  if (message.type === 'PING') {
    sendResponse({ success: true });
    return true;
  }
  
  if (message.type === 'SIMPLIFY_PAGE') {
    simplifyPage(message.settings);
    sendResponse({ success: true });
    return true;
  }
  
  if (message.type === 'RESTORE_PAGE') {
    restorePage();
    sendResponse({ success: true });
    return true;
  }
  
  if (message.type === 'UPDATE_DISPLAY') {
    updateDisplaySettings(message.settings);
    sendResponse({ success: true });
    return true;
  }
  
  if (message.type === 'SIMPLIFICATION_COMPLETE') {
    console.log('Received simplification result, requestId:', message.requestId, 'current:', currentRequestId);
    if (message.requestId === currentRequestId || !currentRequestId) {
      applySimplifiedContent(message.data);
      hideProcessingOverlay();
      isProcessing = false;
      currentRequestId = null;
    }
    return true;
  }
  
  if (message.type === 'SIMPLIFICATION_ERROR') {
    console.error('Simplification error received:', message.error);
    if (message.requestId === currentRequestId || !currentRequestId) {
      showError(message.error);
      hideProcessingOverlay();
      isProcessing = false;
      currentRequestId = null;
    }
    return true;
  }
  
  return true;
});
