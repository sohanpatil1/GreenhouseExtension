// Background service worker for Greenhouse Auto-Filler extension

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Greenhouse Auto-Filler extension installed');
        
        // Set default settings
        chrome.storage.sync.set({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            location: '',
            linkedin: '',
            github: '',
            portfolio: '',
            experience: '',
            resume: '',
            coverLetter: '',
            ollamaUrl: 'http://localhost:11434',
            modelName: 'llama3.2',
            autoFill: true,
            confirmBeforeSubmit: true
        });
        
        // Open welcome page or show notification
        chrome.tabs.create({
            url: chrome.runtime.getURL('popup.html')
        });
    } else if (details.reason === 'update') {
        console.log('Greenhouse Auto-Filler extension updated');
    }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
    console.log('Greenhouse Auto-Filler extension started');
});

// Handle messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'getTabInfo') {
        // Get information about the current tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                sendResponse({
                    url: tabs[0].url,
                    isGreenhouse: tabs[0].url.includes('greenhouse.io') || tabs[0].url.includes('greenhouse.com')
                });
            }
        });
        return true; // Keep message channel open
    }
    
    if (message.action === 'openPopup') {
        // Open the popup programmatically if needed
        chrome.action.openPopup();
        sendResponse({ success: true });
    }
});

// Handle tab updates to detect when user navigates to Greenhouse
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        if (tab.url.includes('greenhouse.io') || tab.url.includes('greenhouse.com')) {
            console.log('Greenhouse page detected:', tab.url);
            
            // Update extension icon to show it's active
            chrome.action.setIcon({
                path: {
                    "16": "icons/icon16-active.png",
                    "48": "icons/icon48-active.png",
                    "128": "icons/icon128-active.png"
                },
                tabId: tabId
            });
            
            // Set badge text to indicate active state
            chrome.action.setBadgeText({
                text: '🌱',
                tabId: tabId
            });
            
            chrome.action.setBadgeBackgroundColor({
                color: '#28a745',
                tabId: tabId
            });
        } else {
            // Reset icon and badge for non-Greenhouse pages
            chrome.action.setIcon({
                path: {
                    "16": "icons/icon16.png",
                    "48": "icons/icon48.png",
                    "128": "icons/icon128.png"
                },
                tabId: tabId
            });
            
            chrome.action.setBadgeText({
                text: '',
                tabId: tabId
            });
        }
    }
});

// Handle tab activation to update icon state
chrome.tabs.onActivated.addListener((activeInfo) => {
    chrome.tabs.get(activeInfo.tabId, (tab) => {
        if (tab.url && (tab.url.includes('greenhouse.io') || tab.url.includes('greenhouse.com'))) {
            chrome.action.setIcon({
                path: {
                    "16": "icons/icon16-active.png",
                    "48": "icons/icon48-active.png",
                    "128": "icons/icon128-active.png"
                },
                tabId: activeInfo.tabId
            });
            
            chrome.action.setBadgeText({
                text: '🌱',
                tabId: activeInfo.tabId
            });
        } else {
            chrome.action.setIcon({
                path: {
                    "16": "icons/icon16.png",
                    "48": "icons/icon48.png",
                    "128": "icons/icon128.png"
                },
                tabId: activeInfo.tabId
            });
            
            chrome.action.setBadgeText({
                text: '',
                tabId: activeInfo.tabId
            });
        }
    });
});

// Context menu for right-click actions
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'fillGreenhouseApp',
        title: 'Fill Greenhouse Application',
        contexts: ['page'],
        documentUrlPatterns: ['*://*.greenhouse.io/*', '*://*.greenhouse.com/*']
    });
    
    chrome.contextMenus.create({
        id: 'openSettings',
        title: 'Open Auto-Filler Settings',
        contexts: ['action']
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'fillGreenhouseApp') {
        // Send message to content script to fill the application
        chrome.tabs.sendMessage(tab.id, {
            action: 'fillApplication'
        });
    } else if (info.menuItemId === 'openSettings') {
        // Open the popup
        chrome.action.openPopup();
    }
});

// Handle storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
        console.log('Settings changed:', changes);
        
        // Notify all tabs about settings changes
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
                if (tab.url && (tab.url.includes('greenhouse.io') || tab.url.includes('greenhouse.com'))) {
                    chrome.tabs.sendMessage(tab.id, {
                        action: 'settingsUpdated',
                        changes: changes
                    }).catch(() => {
                        // Ignore errors for tabs that don't have content scripts
                    });
                }
            });
        });
    }
});

// Keep service worker alive
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'ping') {
        sendResponse({ pong: true });
    }
});

// Periodic ping to keep service worker alive
setInterval(() => {
    chrome.runtime.sendMessage({ action: 'ping' }).catch(() => {
        // Ignore errors
    });
}, 25000); // 25 seconds
