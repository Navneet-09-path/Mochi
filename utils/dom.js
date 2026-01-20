// DOM manipulation utilities
export function simplifyDOM(element, level) {
  // This function prepares DOM for simplification
  // Actual simplification happens in OpenAI API
  return element.innerHTML;
}

export function restoreDOM() {
  // Restore functionality is handled in content.js
}

export function applyDisplaySettings(element, settings) {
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