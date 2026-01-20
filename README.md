# Mochi-Web

**Mochi-Web** is a Chrome extension that simplifies web content for better accessibility using AI-powered text simplification via the Gemini API. It helps users with reading difficulties, dyslexia, or those who prefer simplified content by transforming complex web pages into more accessible formats.

## 🌟 Features

### Text Simplification
- **Three Simplification Levels:**
  - **Low**: Rephrases complex sentences, expands contractions while keeping original structure
  - **Mid**: Simplifies vocabulary and restructures paragraphs for clarity
  - **High**: Converts to elementary reading level with bullet points

### Reading Modes
- **General**: Balanced simplification for everyday reading
- **Focus/Attention**: Short paragraphs, bullet points, and bold key terms
- **Processing**: Very short sentences, numbered lists, and removed idioms

### Display Customization
- **OpenDyslexic Font**: Specialized font designed to increase readability for readers with dyslexia
- **Multiple Themes:**
  - Default
  - Cream (warm background)
  - Dark
  - Sepia
  - High Contrast

### Spacing Controls
- Adjustable line height (1.0 - 3.0)
- Customizable letter spacing
- Adjustable word spacing

### Additional Features
- One-click page simplification
- Restore original content anytime
- Real-time display settings updates
- Processing overlay with status feedback
- API status indicator

## 📦 Installation

### From Source

1. **Clone or download this repository**
   ```bash
   git clone <repository-url>
   cd mochi2
   ```

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or go to Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `mochi2` folder
   - The extension should now appear in your extensions list

5. **Pin the Extension (Optional)**
   - Click the puzzle piece icon in Chrome toolbar
   - Find "Mochi-Web" and click the pin icon

## 🚀 Usage

### Simplifying a Web Page

1. Navigate to any webpage you want to simplify
2. Click the Mochi-Web extension icon in your toolbar
3. Configure your preferences:
   - Select simplification level (Low/Mid/High)
   - Choose reading mode
   - Adjust display settings (font, theme, spacing)
4. Click **"Simplify Page"**
5. Wait for processing (you'll see a "Processing with Groq API..." overlay)
6. The page will be replaced with simplified content

### Restoring Original Content

- Click the extension icon and click **"Restore Original"**
- Or simply refresh the page

### Adjusting Display Settings

- Change font, theme, or spacing settings in the popup
- Changes apply immediately to simplified content
- Settings are saved automatically

## ⚙️ Configuration

### API Configuration

The extension uses the Gemini API for text simplification. The API key is pre-configured in the code.

**Note:** For production use, consider implementing a proper API key management system.

### Default Settings

Default settings can be configured in the options page:
- Access via: Extension popup → "Settings" link
- Or navigate to: `chrome://extensions/` → Find Mochi-Web → Click "Options"

## 🏗️ Project Structure

```
mochi2/
├── manifest.json           # Extension manifest (Chrome Extension config)
├── background.js           # Service worker (API processing)
├── content.js              # Content script (page interaction)
├── popup.js                # Popup UI logic
├── popup.html              # Popup UI
├── popup.css               # Popup styles
├── config.js               # Configuration constants
├── options.html            # Options page
├── options.css             # Options page styles
├── utils/
│   ├── api.js              # Gemini API integration
│   ├── crypto.js           # Encryption utilities (for API keys)
│   └── dom.js              # DOM manipulation utilities
├── styles/
│   ├── themes.css          # Theme styles
│   └── opendyslexic.css    # OpenDyslexic font styles
├── fonts/                  # OpenDyslexic font files
│   └── OpenDyslexic-*.woff2
└── icons/                  # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 🔧 Technical Details

### Architecture

- **Manifest V3**: Uses the latest Chrome Extension API
- **Service Worker**: `background.js` handles API calls asynchronously
- **Content Script**: `content.js` runs on web pages to modify content
- **Popup**: User interface for controls and settings

### API Integration

- **Provider**: Gemini API (https://api.gemini.com)
- **Model**: `llama-3.1-70b-versatile`
- **Endpoints**: OpenAI-compatible chat completions endpoint

### Data Flow

1. User clicks "Simplify Page" in popup
2. Popup sends message to content script
3. Content script extracts page text
4. Content script sends text to background service worker
5. Service worker calls Gemini API
6. Service worker returns simplified HTML
7. Content script replaces page content

### Permissions

- `activeTab`: Access current tab content
- `storage`: Save user preferences
- `scripting`: Inject content scripts dynamically
- `host_permissions`: Access Groq API and all URLs

## 🐛 Troubleshooting

### Extension Not Working

- **Refresh the page** after installing the extension
- Check that you're not on a system page (chrome://, chrome-extension://)
- Check browser console for errors (F12 → Console)

### Content Script Not Loading

- The extension automatically retries with delays
- If issues persist, refresh the page and try again
- Ensure the extension is enabled in `chrome://extensions/`

### API Errors

- Check internet connection
- Verify API key is valid (if using custom key)
- Check Gemini API status

## 🔒 Privacy & Security

- **Local Processing**: Display settings stored locally in Chrome
- **API Calls**: Text content is sent to Gemini API for processing
- **No Data Collection**: The extension does not collect or store user data
- **API Key**: Currently hardcoded in the extension (consider securing for production)

## 📝 License

This project is provided as-is. Please review and comply with:
- Gemini API Terms of Service
- OpenDyslexic Font License
- Chrome Extension policies

## 🙏 Credits

- **Gemini API**: For AI-powered text simplification
- **OpenDyslexic Font**: Created by Abbie Gonzalez for improved readability
- **Chrome Extensions API**: For extension framework

## 🔄 Version

**Current Version:** 1.0.0

## 📧 Support

For issues, questions, or contributions, please refer to the project repository.

---

**Made with ❤️ for accessibility and inclusive web browsing**
