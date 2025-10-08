const { ipcRenderer } = require('electron');

let detectedBrowsers = [];
let selectedBrowser = null;
let selectedProfile = null;
let importFile = null;

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        
        // Update tab buttons
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        // Refresh browser list when switching to import tab
        if (tabName === 'import') {
            loadImportBrowsers();
        }
    });
});

// Initialize - detect browsers
detectBrowsers();

async function detectBrowsers() {
    const browserListEl = document.getElementById('browser-list');
    browserListEl.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Scanning for browsers...</p>
        </div>
    `;

    try {
        detectedBrowsers = await ipcRenderer.invoke('detect-browsers');
        
        if (detectedBrowsers.length === 0) {
            browserListEl.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #8892b0;">
                    <p style="font-size: 3em;">🔍</p>
                    <p style="font-size: 1.2em;">No browsers detected</p>
                    <p style="margin-top: 10px;">Make sure you have Chrome, Edge, Firefox, Brave, or Opera installed.</p>
                </div>
            `;
            return;
        }

        renderBrowserList(detectedBrowsers);
    } catch (err) {
        browserListEl.innerHTML = `
            <div class="result error">
                <h3>❌ Error</h3>
                <p>${err.message}</p>
            </div>
        `;
    }
}

function renderBrowserList(browsers) {
    const browserListEl = document.getElementById('browser-list');
    browserListEl.innerHTML = '';

    browsers.forEach(browser => {
        const card = document.createElement('div');
        card.className = 'browser-card';
        card.innerHTML = `
            <div class="browser-header">
                <div class="browser-icon">${getBrowserIcon(browser.id)}</div>
                <div class="browser-info">
                    <h3>${browser.name}</h3>
                    <div class="path">${browser.path}</div>
                    <div style="color: #667eea; margin-top: 5px;">${browser.profileCount} profile(s) found</div>
                </div>
            </div>
            <div class="profile-list">
                ${browser.profiles.map(profile => `
                    <div class="profile-item" data-browser="${browser.id}" data-profile="${profile.name}">
                        <span class="profile-name">👤 ${profile.name}</span>
                        <span style="color: #667eea; cursor: pointer;">Select →</span>
                    </div>
                `).join('')}
            </div>
        `;
        
        browserListEl.appendChild(card);
    });

    // Add profile selection handlers
    document.querySelectorAll('.profile-item').forEach(item => {
        item.addEventListener('click', () => {
            const browserId = item.dataset.browser;
            const profileName = item.dataset.profile;
            selectProfile(browserId, profileName);
        });
    });
}

function getBrowserIcon(browserId) {
    const icons = {
        chrome: '🔵',
        edge: '🌊',
        firefox: '🦊',
        brave: '🦁',
        opera: '🎭'
    };
    return icons[browserId] || '🌐';
}

function selectProfile(browserId, profileName) {
    selectedBrowser = browserId;
    selectedProfile = profileName;

    // Update UI
    document.querySelectorAll('.profile-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    const selectedItem = document.querySelector(
        `.profile-item[data-browser="${browserId}"][data-profile="${profileName}"]`
    );
    if (selectedItem) {
        selectedItem.classList.add('selected');
    }

    // Show export section
    const exportSection = document.getElementById('export-section');
    exportSection.style.display = 'block';

    const browser = detectedBrowsers.find(b => b.id === browserId);
    document.getElementById('selected-browser-name').textContent = browser.name;
    document.getElementById('selected-profile-name').textContent = profileName;
}

// Export handler
document.getElementById('export-btn').addEventListener('click', async () => {
    if (!selectedBrowser || !selectedProfile) {
        showResult('error', 'Please select a browser profile first', 'export');
        return;
    }

    const btn = document.getElementById('export-btn');
    btn.disabled = true;
    btn.textContent = '⏳ Exporting...';

    try {
        const result = await ipcRenderer.invoke('export-sessions', selectedBrowser, selectedProfile);
        
        if (result.success) {
            showResult('success', `
                <h3>✅ Export Successful!</h3>
                <p><strong>File saved:</strong> ${result.path}</p>
                <p><strong>Files exported:</strong> ${result.fileCount}</p>
                <p style="margin-top: 10px;">You can now transfer this file to another computer.</p>
            `, 'export');
        } else {
            showResult('error', `
                <h3>❌ Export Failed</h3>
                <p>${result.message}</p>
            `, 'export');
        }
    } catch (err) {
        showResult('error', `
            <h3>❌ Error</h3>
            <p>${err.message}</p>
        `, 'export');
    } finally {
        btn.disabled = false;
        btn.textContent = '📤 Export Session';
    }
});

// Import - Select file
document.getElementById('select-file-btn').addEventListener('click', async () => {
    try {
        const result = await ipcRenderer.invoke('select-import-file');
        
        if (result.success) {
            importFile = result;
            
            // Show file info
            document.getElementById('file-info').style.display = 'block';
            document.getElementById('file-browser').textContent = result.info.browser;
            document.getElementById('file-profile').textContent = result.info.profile;
            document.getElementById('file-date').textContent = new Date(result.info.exportDate).toLocaleString();
            document.getElementById('file-count').textContent = result.info.fileCount;
            
            // Show target browser selection
            document.getElementById('import-target-section').style.display = 'block';
            loadImportBrowsers();
        }
    } catch (err) {
        showResult('error', `
            <h3>❌ Error</h3>
            <p>${err.message}</p>
        `, 'import');
    }
});

async function loadImportBrowsers() {
    const browserListEl = document.getElementById('import-browser-list');
    
    if (detectedBrowsers.length === 0) {
        detectedBrowsers = await ipcRenderer.invoke('detect-browsers');
    }

    browserListEl.innerHTML = '';

    detectedBrowsers.forEach(browser => {
        const card = document.createElement('div');
        card.className = 'browser-card';
        card.innerHTML = `
            <div class="browser-header">
                <div class="browser-icon">${getBrowserIcon(browser.id)}</div>
                <div class="browser-info">
                    <h3>${browser.name}</h3>
                    <div style="color: #667eea; margin-top: 5px;">Select profile to import to:</div>
                </div>
            </div>
            <div class="profile-list">
                ${browser.profiles.map(profile => `
                    <div class="profile-item import-target" data-browser="${browser.id}" data-profile="${profile.name}">
                        <span class="profile-name">👤 ${profile.name}</span>
                        <button class="btn btn-success" style="padding: 6px 15px; font-size: 0.9em;">Import Here</button>
                    </div>
                `).join('')}
            </div>
        `;
        
        browserListEl.appendChild(card);
    });

    // Add import handlers
    document.querySelectorAll('.import-target button').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const profileItem = btn.closest('.profile-item');
            const browserId = profileItem.dataset.browser;
            const profileName = profileItem.dataset.profile;
            await importSession(browserId, profileName);
        });
    });
}

async function importSession(targetBrowser, targetProfile) {
    if (!importFile) {
        showResult('error', 'Please select a session file first', 'import');
        return;
    }

    const confirmImport = confirm(
        `Import session to ${targetBrowser} - ${targetProfile}?\n\n` +
        `⚠️ IMPORTANT: Make sure the browser is closed before importing!`
    );

    if (!confirmImport) return;

    showResult('success', `
        <h3>⏳ Importing...</h3>
        <p>Please wait while we import the session data...</p>
    `, 'import');

    try {
        const result = await ipcRenderer.invoke('import-sessions', targetBrowser, targetProfile);
        
        if (result.success) {
            let message = `
                <h3>✅ Import Successful!</h3>
                <p><strong>Imported:</strong> ${result.importedCount} / ${result.totalFiles} files</p>
                <p><strong>Source:</strong> ${result.sourceInfo.browser} (${result.sourceInfo.profile})</p>
                <p style="margin-top: 10px;">You can now open the browser and use the imported session!</p>
            `;
            
            if (result.errors) {
                message += `<p style="color: #f59e0b; margin-top: 10px;"><strong>Note:</strong> ${result.errors.length} file(s) had errors but import completed.</p>`;
            }
            
            showResult('success', message, 'import');
        } else {
            showResult('error', `
                <h3>❌ Import Failed</h3>
                <p>${result.message}</p>
            `, 'import');
        }
    } catch (err) {
        showResult('error', `
            <h3>❌ Error</h3>
            <p>${err.message}</p>
        `, 'import');
    }
}

function showResult(type, message, tab) {
    const resultEl = document.getElementById(`${tab}-result`);
    resultEl.className = `result ${type}`;
    resultEl.innerHTML = message;
    resultEl.style.display = 'block';
    
    // Scroll to result
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
