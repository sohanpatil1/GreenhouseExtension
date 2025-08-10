# 🌱 Greenhouse Job Application Auto-Filler

A Chrome extension that automatically fills out Greenhouse.io job applications using Mistral AI for intelligent form field detection and population.

## ✨ Features

- **AI-Powered Form Analysis**: Uses Mistral AI to intelligently identify and map form fields
- **Automatic Form Detection**: Automatically detects Greenhouse.io application forms
- **Smart Field Mapping**: Maps common fields like name, email, phone, location, etc.
- **Resume & Cover Letter Support**: Handles text-based resume and cover letter fields
- **Customizable Settings**: Save your personal information once, use it everywhere
- **Real-time Updates**: Automatically fills forms as you navigate to application pages
- **Visual Feedback**: Shows which fields have been filled with green borders
- **Context Menus**: Right-click to fill applications or open settings

## 🚀 Installation

### Prerequisites

1. **Chrome Browser**: This extension works with Chrome and Chromium-based browsers
2. **Mistral AI Account**: You need a Mistral AI account and API key

### Get Mistral AI API Key

1. Visit [Mistral AI Console](https://console.mistral.ai/) and create an account
2. Navigate to the API Keys section
3. Create a new API key
4. Copy the API key for use in the extension

### Install the Extension

1. **Download/Clone** this repository
2. **Open Chrome** and go to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top right)
4. **Click "Load unpacked"** and select the extension folder
5. **Pin the extension** to your toolbar for easy access

## ⚙️ Configuration

### First-Time Setup

1. **Click the extension icon** in your toolbar
2. **Fill in your personal information**:
   - First Name, Last Name, Email (required)
   - Phone, Location, LinkedIn, GitHub, Portfolio (optional)
   - Years of Experience
   - Resume text (paste your resume content)
   - Cover Letter template (use `{company}` and `{position}` as placeholders)

3. **Configure Mistral AI settings**:
   - API Key: Your Mistral AI API key
   - Model: Choose from Mistral Small, Medium, or Large (recommended: Large)

4. **Save your settings** using the "Save Settings" button

### Settings Options

- **Auto-fill applications**: Automatically fill forms when detected
- **Confirm before submit**: Ask for confirmation before submitting applications
- **Test Mistral AI Connection**: Verify your API key is working

## 🎯 Usage

### Automatic Filling

1. Navigate to any Greenhouse.io job application page
2. The extension will automatically detect the form
3. Fields will be filled automatically based on your saved information
4. Green borders indicate successfully filled fields

### Manual Filling

1. **Click the extension icon** while on a Greenhouse page
2. **Click "Fill Current Application"** to manually trigger filling
3. **Use right-click context menu** → "Fill Greenhouse Application"

### File Uploads

- **Resume uploads** require manual selection due to browser security
- The extension will add helpful notes about required file uploads
- Ensure your resume text is pasted in the settings for AI to use

## 🔧 Technical Details

### Architecture

- **Manifest V3**: Modern Chrome extension architecture
- **Content Scripts**: Run on Greenhouse.io pages
- **Background Service Worker**: Manages extension lifecycle
- **Storage API**: Syncs settings across devices
- **Message Passing**: Communication between components

### AI Integration

- **Mistral AI API**: Cloud-based AI model for form analysis
- **Prompt Engineering**: Structured prompts for consistent field mapping
- **Fallback Logic**: Basic field mapping if AI fails
- **Error Handling**: Graceful degradation when AI is unavailable

### Form Detection

The extension detects Greenhouse forms using:
- URL patterns (`*://*.greenhouse.io/*`, `*://*.greenhouse.com/*`)
- Form selectors and attributes
- Field name patterns
- Dynamic content observation

## 🛠️ Development

### Project Structure

```
greenhouse-auto-filler/
├── manifest.json          # Extension configuration
├── popup.html            # Settings popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup logic
├── content.js            # Content script for form filling
├── background.js         # Background service worker
├── icons/                # Extension icons
└── README.md             # This file
```

### Key Components

- **PopupManager**: Handles settings and user interface
- **GreenhouseAutoFiller**: Main form filling logic
- **MistralClient**: AI model communication
- **Background Service Worker**: Extension lifecycle management

### Customization

- **Field Mappings**: Modify `basicFieldMapping()` in `content.js`
- **AI Prompts**: Adjust prompts in `buildAnalysisPrompt()`
- **UI Styling**: Customize `popup.css` for different themes
- **Form Detection**: Add new selectors in `findGreenhouseForms()`

## 🐛 Troubleshooting

### Common Issues

1. **Extension not working**:
   - Check if your Mistral AI API key is valid
   - Verify the model selection in settings
   - Check browser console for errors

2. **Forms not detected**:
   - Ensure you're on a Greenhouse.io page
   - Check if the page has loaded completely
   - Verify extension permissions

3. **Fields not filling**:
   - Check your saved personal information
   - Verify Ollama connection with "Test Connection" button
   - Look for console errors

4. **AI analysis failing**:
   - Ensure your Mistral AI API key is valid
   - Check network connectivity to Mistral AI servers
   - Verify model selection

### Debug Mode

1. **Open Developer Tools** (F12)
2. **Go to Console tab**
3. **Look for extension logs** (prefixed with "Greenhouse Auto-Filler")
4. **Check Network tab** for Mistral AI API calls

## 💰 Cost Information

Mistral AI offers competitive pricing for their API:

- **Small Model**: ~$0.14 per 1M input tokens
- **Medium Model**: ~$2.50 per 1M input tokens  
- **Large Model**: ~$7.00 per 1M input tokens

**Free Tier**: Generous free tier available for testing and light usage.

*Note: Token usage depends on form complexity and AI analysis requirements.*

## 🔒 Privacy & Security

- **Cloud AI**: AI processing happens via Mistral AI's secure API
- **No Data Collection**: Extension doesn't store your data on external servers
- **Browser Storage**: Settings stored locally in Chrome sync storage
- **Permissions**: Only accesses Greenhouse.io domains and Mistral AI API

## 📝 License

This project is open source. Feel free to modify and distribute according to your needs.

## 🤝 Contributing

Contributions are welcome! Areas for improvement:
- Additional form field mappings
- Support for other ATS platforms
- Enhanced AI prompts
- Better error handling
- UI/UX improvements

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Verify Mistral AI API key and configuration
4. Check extension permissions in Chrome

## 🎉 Acknowledgments

- Built for job seekers to streamline their application process
- Powered by Mistral AI for cloud-based AI processing
- Designed with modern Chrome extension best practices

---

**Happy job hunting! 🌱✨**

APIKey = GohL8bTGxibOyEPuu541T8W3qAMjCzTL