// Enhanced popup.js with visual feedback
document.addEventListener('DOMContentLoaded', async () => {
  // Add loading state
  document.body.classList.add('loading');
  
  await loadSettings();
  await checkAPIStatus();
  setupEventListeners();
  
  // Remove loading state
  document.body.classList.remove('loading');
  
  // Add animation to sections
  const sections = document.querySelectorAll('.section');
  sections.forEach((section, index) => {
    section.style.animationDelay = `${index * 0.1}s`;
    section.style.animation = 'fadeInUp 0.5s ease-out forwards';
  });
});

// Add fadeInUp animation
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);

async function simplifyPage() {
  const simplifyBtn = document.getElementById('simplifyBtn');
  const originalText = simplifyBtn.textContent;
  
  // Show loading state
  simplifyBtn.innerHTML = '<div class="spinner"></div> Processing...';
  simplifyBtn.disabled = true;
  
  try {
    const settings = await getCurrentSettings();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    await chrome.tabs.sendMessage(tab.id, {
      type: 'SIMPLIFY_PAGE',
      settings
    });
    
    // Show success feedback
    showNotification('Page simplification started!', 'success');
    
    // Close after delay
    setTimeout(() => window.close(), 1000);
    
  } catch (error) {
    // Show error feedback
    showNotification('Error: ' + error.message, 'error');
    
    // Restore button
    simplifyBtn.textContent = originalText;
    simplifyBtn.disabled = false;
  }
}

function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 10000;
    animation: slideInRight 0.3s ease-out;
  `;
  
  if (type === 'success') {
    notification.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
  } else {
    notification.style.background = 'linear-gradient(135deg, #f56565, #e53e3e)';
  }
  
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add notification animations
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(notificationStyle);

// Add spinner style
const spinnerStyle = document.createElement('style');
spinnerStyle.textContent = `
  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 1s ease-in-out infinite;
    display: inline-block;
    vertical-align: middle;
    margin-right: 8px;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(spinnerStyle);