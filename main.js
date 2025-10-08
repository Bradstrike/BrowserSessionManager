const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

let mainWindow;

// Browser profile paths for Windows
const BROWSER_PATHS = {
  chrome: {
    name: 'Google Chrome',
    paths: [
      path.join(os.homedir(), 'AppData', 'Local', 'Google', 'Chrome', 'User Data'),
    ],
    sessionFiles: ['Cookies', 'Local Storage', 'Session Storage', 'Network']
  },
  edge: {
    name: 'Microsoft Edge',
    paths: [
      path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'Edge', 'User Data'),
    ],
    sessionFiles: ['Cookies', 'Local Storage', 'Session Storage', 'Network']
  },
  firefox: {
    name: 'Mozilla Firefox',
    paths: [
      path.join(os.homedir(), 'AppData', 'Roaming', 'Mozilla', 'Firefox', 'Profiles'),
    ],
    sessionFiles: ['cookies.sqlite', 'sessionstore.jsonlz4', 'sessionstore-backups']
  },
  brave: {
    name: 'Brave Browser',
    paths: [
      path.join(os.homedir(), 'AppData', 'Local', 'BraveSoftware', 'Brave-Browser', 'User Data'),
    ],
    sessionFiles: ['Cookies', 'Local Storage', 'Session Storage']
  },
  opera: {
    name: 'Opera',
    paths: [
      path.join(os.homedir(), 'AppData', 'Roaming', 'Opera Software', 'Opera Stable'),
    ],
    sessionFiles: ['Cookies', 'Local Storage', 'Session Storage']
  }
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    resizable: true,
    backgroundColor: '#1a1a2e'
  });

  mainWindow.loadFile('index.html');
  
  // Open DevTools in development
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Detect installed browsers
ipcMain.handle('detect-browsers', async () => {
  const installedBrowsers = [];

  for (const [key, browser] of Object.entries(BROWSER_PATHS)) {
    for (const browserPath of browser.paths) {
      if (fs.existsSync(browserPath)) {
        try {
          const profiles = detectProfiles(browserPath, key);
          installedBrowsers.push({
            id: key,
            name: browser.name,
            path: browserPath,
            profiles: profiles,
            profileCount: profiles.length
          });
          break; // Found browser, no need to check other paths
        } catch (err) {
          console.error(`Error detecting ${browser.name}:`, err);
        }
      }
    }
  }

  return installedBrowsers;
});

// Detect browser profiles
function detectProfiles(browserPath, browserType) {
  const profiles = [];

  try {
    if (browserType === 'firefox') {
      // Firefox has different profile structure
      const items = fs.readdirSync(browserPath);
      items.forEach(item => {
        const profilePath = path.join(browserPath, item);
        if (fs.statSync(profilePath).isDirectory() && item.includes('.')) {
          profiles.push({
            name: item.split('.')[1] || 'Default',
            path: profilePath
          });
        }
      });
    } else {
      // Chrome-based browsers
      const items = fs.readdirSync(browserPath);
      items.forEach(item => {
        if (item === 'Default' || item.startsWith('Profile ')) {
          const profilePath = path.join(browserPath, item);
          if (fs.statSync(profilePath).isDirectory()) {
            profiles.push({
              name: item,
              path: profilePath
            });
          }
        }
      });
    }
  } catch (err) {
    console.error('Error detecting profiles:', err);
  }

  return profiles;
}

// Export sessions
ipcMain.handle('export-sessions', async (event, browserId, profileName) => {
  try {
    const browser = BROWSER_PATHS[browserId];
    if (!browser) {
      throw new Error('Browser not found');
    }

    // Find the profile path
    const browserPath = browser.paths.find(p => fs.existsSync(p));
    if (!browserPath) {
      throw new Error('Browser path not found');
    }

    const profilePath = path.join(browserPath, profileName);
    if (!fs.existsSync(profilePath)) {
      throw new Error('Profile not found');
    }

    // Collect session data
    const sessionData = {
      browser: browserId,
      browserName: browser.name,
      profile: profileName,
      exportDate: new Date().toISOString(),
      files: {}
    };

    // Copy session files
    const filesToExport = getSessionFiles(profilePath, browserId);
    
    for (const file of filesToExport) {
      try {
        if (fs.existsSync(file.path)) {
          const data = fs.readFileSync(file.path);
          sessionData.files[file.name] = {
            data: data.toString('base64'),
            size: data.length,
            relativePath: file.relativePath
          };
        }
      } catch (err) {
        console.warn(`Could not read file ${file.name}:`, err.message);
      }
    }

    // Show save dialog
    const { filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Save Session Export',
      defaultPath: `${browserId}-${profileName}-${Date.now()}.bsm`,
      filters: [
        { name: 'Browser Session File', extensions: ['bsm'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });

    if (filePath) {
      fs.writeFileSync(filePath, JSON.stringify(sessionData, null, 2));
      return { success: true, path: filePath, fileCount: Object.keys(sessionData.files).length };
    }

    return { success: false, message: 'Export cancelled' };
  } catch (err) {
    console.error('Export error:', err);
    return { success: false, message: err.message };
  }
});

// Get session files to export
function getSessionFiles(profilePath, browserType) {
  const files = [];

  if (browserType === 'firefox') {
    // Firefox files
    const firefoxFiles = ['cookies.sqlite', 'sessionstore.jsonlz4', 'places.sqlite', 'favicons.sqlite'];
    firefoxFiles.forEach(fileName => {
      const filePath = path.join(profilePath, fileName);
      files.push({
        name: fileName,
        path: filePath,
        relativePath: fileName
      });
    });

    // Check sessionstore-backups folder
    const backupsPath = path.join(profilePath, 'sessionstore-backups');
    if (fs.existsSync(backupsPath)) {
      fs.readdirSync(backupsPath).forEach(file => {
        files.push({
          name: `sessionstore-backups/${file}`,
          path: path.join(backupsPath, file),
          relativePath: `sessionstore-backups/${file}`
        });
      });
    }
  } else {
    // Chrome-based browsers
    const chromeFiles = [
      'Cookies', 'Cookies-journal',
      'Local Storage/leveldb',
      'Session Storage',
      'Network/Cookies',
      'Preferences',
      'Secure Preferences',
      'Web Data',
      'History',
      'Favicons',
      'Login Data',
      'Top Sites',
      'Visited Links'
    ];

    chromeFiles.forEach(fileName => {
      const filePath = path.join(profilePath, fileName);
      if (fs.existsSync(filePath)) {
        if (fs.statSync(filePath).isDirectory()) {
          // Read directory contents
          walkDirectory(filePath, profilePath, files);
        } else {
          files.push({
            name: fileName,
            path: filePath,
            relativePath: fileName
          });
        }
      }
    });
  }

  return files;
}

// Walk directory recursively
function walkDirectory(dirPath, basePath, files) {
  const items = fs.readdirSync(dirPath);
  items.forEach(item => {
    const fullPath = path.join(dirPath, item);
    const relativePath = path.relative(basePath, fullPath);
    
    if (fs.statSync(fullPath).isDirectory()) {
      walkDirectory(fullPath, basePath, files);
    } else {
      files.push({
        name: relativePath,
        path: fullPath,
        relativePath: relativePath
      });
    }
  });
}

// Import sessions
ipcMain.handle('import-sessions', async (event, targetBrowser, targetProfile) => {
  try {
    // Show open dialog
    const { filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Session File to Import',
      filters: [
        { name: 'Browser Session File', extensions: ['bsm'] },
        { name: 'All Files', extensions: ['*'] }
      ],
      properties: ['openFile']
    });

    if (!filePaths || filePaths.length === 0) {
      return { success: false, message: 'No file selected' };
    }

    const sessionFile = filePaths[0];
    const sessionData = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'));

    // Get target browser path
    const browser = BROWSER_PATHS[targetBrowser];
    if (!browser) {
      throw new Error('Target browser not found');
    }

    const browserPath = browser.paths.find(p => fs.existsSync(p));
    if (!browserPath) {
      throw new Error('Target browser path not found');
    }

    const targetPath = path.join(browserPath, targetProfile);
    if (!fs.existsSync(targetPath)) {
      throw new Error('Target profile not found');
    }

    // Warning: Browser should be closed
    const warningResponse = await dialog.showMessageBox(mainWindow, {
      type: 'warning',
      title: 'Close Browser',
      message: `Please close ${browser.name} before importing sessions.`,
      detail: 'Importing while browser is running may cause data corruption or import failure.',
      buttons: ['Continue', 'Cancel'],
      defaultId: 1,
      cancelId: 1
    });

    if (warningResponse.response === 1) {
      return { success: false, message: 'Import cancelled by user' };
    }

    // Create backup
    const backupPath = `${targetPath}_backup_${Date.now()}`;
    
    let importedCount = 0;
    const errors = [];

    // Import files
    for (const [fileName, fileData] of Object.entries(sessionData.files)) {
      try {
        const targetFilePath = path.join(targetPath, fileData.relativePath);
        const targetDir = path.dirname(targetFilePath);

        // Create directory if needed
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }

        // Write file
        const buffer = Buffer.from(fileData.data, 'base64');
        fs.writeFileSync(targetFilePath, buffer);
        importedCount++;
      } catch (err) {
        errors.push(`${fileName}: ${err.message}`);
      }
    }

    return {
      success: true,
      importedCount,
      totalFiles: Object.keys(sessionData.files).length,
      errors: errors.length > 0 ? errors : null,
      sourceInfo: {
        browser: sessionData.browserName,
        profile: sessionData.profile,
        exportDate: sessionData.exportDate
      }
    };
  } catch (err) {
    console.error('Import error:', err);
    return { success: false, message: err.message };
  }
});

// Select import file
ipcMain.handle('select-import-file', async () => {
  try {
    const { filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Session File',
      filters: [
        { name: 'Browser Session File', extensions: ['bsm'] },
        { name: 'All Files', extensions: ['*'] }
      ],
      properties: ['openFile']
    });

    if (!filePaths || filePaths.length === 0) {
      return { success: false };
    }

    const sessionFile = filePaths[0];
    const sessionData = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'));

    return {
      success: true,
      filePath: sessionFile,
      info: {
        browser: sessionData.browserName,
        browserId: sessionData.browser,
        profile: sessionData.profile,
        exportDate: sessionData.exportDate,
        fileCount: Object.keys(sessionData.files).length
      }
    };
  } catch (err) {
    return { success: false, message: err.message };
  }
});
