# 🌐 Browser Session Manager

**Export and Import Browser Sessions Between Computers**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- 📤 **Export Sessions**: Save browser cookies, local storage, history, and more
- 📥 **Import Sessions**: Restore sessions to any compatible browser
- 🌐 **Multi-Browser Support**: Chrome, Edge, Firefox, Brave, Opera
- 👤 **Multiple Profiles**: Support for all browser profiles
- 🛡️ **Safe Backups**: Automatic backup before import
- 🎨 **Modern UI**: Beautiful dark-themed interface
- ⚡ **Fast & Easy**: Simple 3-step process

## 🚀 Quick Start

### Installation

1. **Clone or download** this repository
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the application**:
   ```bash
   npm start
   ```

### Building Executable

To create a portable executable:

```bash
npm run build
```

The executable will be in the `dist` folder.

## 📋 How to Use

### Export Sessions

1. Open **Browser Session Manager**
2. Go to **📤 Export Sessions** tab
3. Select your **browser** and **profile**
4. Click **📤 Export Session**
5. Save the `.bsm` file

### Import Sessions

1. Go to **📥 Import Sessions** tab
2. Click **📂 Browse** and select your `.bsm` file
3. **Close the target browser** (important!)
4. Select target **browser** and **profile**
5. Click **Import Here**

## 🌟 Supported Browsers

| Browser | Profiles | Session Data |
|---------|----------|--------------|
| Google Chrome | ✅ Multiple | Cookies, Storage, History |
| Microsoft Edge | ✅ Multiple | Cookies, Storage, History |
| Mozilla Firefox | ✅ Multiple | Cookies, Sessions, Places |
| Brave Browser | ✅ Multiple | Cookies, Storage, History |
| Opera | ✅ Multiple | Cookies, Storage, History |

## 🛡️ Security Notice

⚠️ **Important Security Information**:

- Browser session files contain **sensitive data** including:
  - Login cookies
  - Browsing history
  - Local storage data
  - Saved passwords (if exported)

- **Keep `.bsm` files secure**
- Only import sessions you trust
- Use encryption for file transfer if needed

## 📁 File Format

Exported sessions are saved as `.bsm` (Browser Session Manager) files:

- **Format**: JSON with base64-encoded data
- **Contains**: Cookies, storage, history, preferences
- **Metadata**: Source browser, profile, export date
- **Portable**: Can be transferred between computers

## ⚙️ Technical Details

### Session Data Exported

#### Chrome-based Browsers (Chrome, Edge, Brave, Opera)
- `Cookies` - Browser cookies
- `Local Storage` - Website local storage
- `Session Storage` - Session data
- `Preferences` - Browser settings
- `History` - Browsing history
- `Favicons` - Website icons
- `Web Data` - Form data and more

#### Firefox
- `cookies.sqlite` - Cookie database
- `sessionstore.jsonlz4` - Session data
- `places.sqlite` - History and bookmarks
- `favicons.sqlite` - Website icons

### Browser Data Locations

**Windows Paths**:
- Chrome: `%LOCALAPPDATA%\Google\Chrome\User Data`
- Edge: `%LOCALAPPDATA%\Microsoft\Edge\User Data`
- Firefox: `%APPDATA%\Mozilla\Firefox\Profiles`
- Brave: `%LOCALAPPDATA%\BraveSoftware\Brave-Browser\User Data`
- Opera: `%APPDATA%\Opera Software\Opera Stable`

## 🔧 Requirements

- **OS**: Windows 10/11
- **Node.js**: 16+ (for development)
- **RAM**: 2GB minimum
- **Disk Space**: 100MB for app + space for session files

## 💡 Tips & Tricks

1. **Always close browsers before importing** - Prevents data corruption
2. **Export regularly** - Keep backups of important sessions
3. **Organize exports** - Use descriptive filenames like `work-chrome-profile-2024.bsm`
4. **Test first** - Try importing to a test profile first
5. **Check file size** - Large files mean more data (normal for active profiles)

## 🐛 Troubleshooting

### Export Issues

**"Browser not detected"**
- Ensure browser is installed in default location
- Try running as administrator

**"Export failed"**
- Close the browser completely
- Check if you have read permissions
- Disable antivirus temporarily

### Import Issues

**"Import failed"**
- **Always close the target browser first!**
- Run as administrator if needed
- Check disk space
- Verify `.bsm` file is not corrupted

**"Some files failed to import"**
- This is usually OK - critical files likely imported
- Check if browser works normally
- Try re-importing if needed

## 🎯 Use Cases

- 🖥️ **Computer Migration**: Move sessions to a new computer
- 💼 **Work Setup**: Share team browser configurations
- 🔄 **Browser Switching**: Move from Chrome to Edge (or vice versa)
- 💾 **Backup**: Save important browser states
- 🧪 **Testing**: Replicate user environments for debugging

## 📝 Version History

### v1.0.0 (Current)
- Initial release
- Multi-browser support
- Export/Import functionality
- Modern UI
- Safe backup system

## 📄 License

MIT License - Free to use and modify

## 👨‍💻 Author

**Umut Can Mahanoglu**

Made with ❤️ for seamless browser session management

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## ⚖️ Legal Disclaimer

This tool is for **legitimate personal use only**. Users are responsible for:
- Complying with browser terms of service
- Protecting sensitive data
- Respecting privacy laws
- Using only on systems they own or have permission to access

---

**⭐ If you find this useful, consider starring the repository!**
