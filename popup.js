class PopupManager {
    constructor() {
        console.log('PopupManager constructor called');
        this.initializeElements();
        this.loadSettings();
        this.bindEvents();
        console.log('PopupManager initialization complete');
    }

    initializeElements() {
        console.log('Initializing elements...');
        
        // Form elements
        this.firstName = document.getElementById('firstName');
        this.lastName = document.getElementById('lastName');
        this.email = document.getElementById('email');
        this.phone = document.getElementById('phone');
        this.location = document.getElementById('location');
        this.linkedin = document.getElementById('linkedin');
        this.github = document.getElementById('github');
        this.portfolio = document.getElementById('portfolio');
        this.experience = document.getElementById('experience');
        this.resume = document.getElementById('resume');
        this.coverLetter = document.getElementById('coverLetter');
        
        // Settings elements
        this.mistralApiKey = document.getElementById('mistralApiKey');
        this.mistralModel = document.getElementById('mistralModel');
        this.autoFill = document.getElementById('autoFill');
        this.confirmBeforeSubmit = document.getElementById('confirmBeforeSubmit');
        
        // Buttons
        this.saveBtn = document.getElementById('saveBtn');
        this.testBtn = document.getElementById('testBtn');
        this.fillCurrentBtn = document.getElementById('fillCurrentBtn');
        
        // Status
        this.statusIndicator = document.getElementById('statusIndicator');
        
        // Verify all elements were found
        const elements = [
            this.firstName, this.lastName, this.email, this.phone, this.location,
            this.linkedin, this.github, this.portfolio, this.experience, this.resume, this.coverLetter,
            this.mistralApiKey, this.mistralModel, this.autoFill, this.confirmBeforeSubmit,
            this.saveBtn, this.testBtn, this.fillCurrentBtn, this.statusIndicator
        ];
        
        const missingElements = elements.filter(el => !el);
        if (missingElements.length > 0) {
            console.error('Missing elements:', missingElements);
        } else {
            console.log('All elements found successfully');
        }
    }

    bindEvents() {
        console.log('Binding events...');
        this.saveBtn.addEventListener('click', () => {
            console.log('Save button clicked');
            this.saveSettings();
        });
        this.testBtn.addEventListener('click', () => {
            console.log('Test button clicked');
            this.testMistralAIConnection();
        });
        this.fillCurrentBtn.addEventListener('click', () => {
            console.log('Fill current button clicked');
            this.fillCurrentApplication();
        });
        console.log('Events bound successfully');
    }

    async loadSettings() {
        try {
            const result = await chrome.storage.sync.get([
                'firstName', 'lastName', 'email', 'phone', 'location',
                'linkedin', 'github', 'portfolio', 'experience', 'resume', 'coverLetter',
                'mistralApiKey', 'mistralModel', 'autoFill', 'confirmBeforeSubmit'
            ]);

            // Populate form fields
            Object.keys(result).forEach(key => {
                if (this[key] && result[key] !== undefined) {
                    if (this[key].type === 'checkbox') {
                        this[key].checked = result[key];
                    } else {
                        this[key].value = result[key];
                    }
                }
            });

            this.updateStatus('Settings loaded', 'success');
        } catch (error) {
            console.error('Error loading settings:', error);
            this.updateStatus('Error loading settings', 'error');
        }
    }

    async saveSettings() {
        try {
            const settings = {
                firstName: this.firstName.value,
                lastName: this.lastName.value,
                email: this.email.value,
                phone: this.phone.value,
                location: this.location.value,
                linkedin: this.linkedin.value,
                github: this.github.value,
                portfolio: this.portfolio.value,
                experience: this.experience.value,
                resume: this.resume.value,
                coverLetter: this.coverLetter.value,
                mistralApiKey: this.mistralApiKey.value,
                mistralModel: this.mistralModel.value,
                autoFill: this.autoFill.checked,
                confirmBeforeSubmit: this.confirmBeforeSubmit.checked
            };

            await chrome.storage.sync.set(settings);
            this.updateStatus('Settings saved successfully!', 'success');
            
            // Notify content script about settings update
            this.notifyContentScript('settingsUpdated', settings);
        } catch (error) {
            console.error('Error saving settings:', error);
            this.updateStatus('Error saving settings', 'error');
        }
    }

    async testMistralAIConnection() {
        try {
            console.log('Testing Mistral AI connection...');
            this.updateStatus('Testing Mistral AI connection...', 'loading');
            
            if (!this.mistralApiKey.value) {
                console.log('No API key provided');
                this.updateStatus('Please enter your Mistral AI API key', 'error');
                return;
            }
            
            console.log('API Key length:', this.mistralApiKey.value.length);
            console.log('Selected model:', this.mistralModel.value);
            
            const requestBody = {
                model: this.mistralModel.value,
                messages: [
                    {
                        role: 'user',
                        content: 'Hello! This is a test message to verify the API connection.'
                    }
                ],
                max_tokens: 10
            };
            
            console.log('Request body:', requestBody);
            
            const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.mistralApiKey.value}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);
            
            if (response.ok) {
                const data = await response.json();
                console.log('Success response:', data);
                this.updateStatus('Mistral AI connection successful!', 'success');
            } else {
                const errorData = await response.json();
                console.log('Error response:', errorData);
                this.updateStatus(`Connection failed: ${errorData.error?.message || 'Unknown error'}`, 'error');
            }
        } catch (error) {
            console.error('Mistral AI connection test failed:', error);
            this.updateStatus(`Connection failed: ${error.message}`, 'error');
        }
    }

    async fillCurrentApplication() {
        try {
            console.log('Filling current application...');
            this.updateStatus('Checking current page...', 'loading');
            
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            console.log('Current tab:', tab);
            
            if (!tab.url.includes('greenhouse.io') && !tab.url.includes('greenhouse.com')) {
                console.log('Not on Greenhouse page:', tab.url);
                this.updateStatus('Not on a Greenhouse application page', 'error');
                return;
            }

            this.updateStatus('Filling application...', 'loading');
            
            // Get current settings
            const settings = await this.getCurrentSettings();
            console.log('Current settings:', settings);
            
            // Send message to content script to fill the application
            const response = await chrome.tabs.sendMessage(tab.id, {
                action: 'fillApplication',
                settings: settings
            });

            console.log('Content script response:', response);

            if (response && response.success) {
                this.updateStatus('Application filled successfully!', 'success');
            } else {
                this.updateStatus(`Error filling application: ${response?.error || 'Unknown error'}`, 'error');
            }
        } catch (error) {
            console.error('Error filling application:', error);
            this.updateStatus(`Error filling application: ${error.message}`, 'error');
        }
    }

    async getCurrentSettings() {
        const result = await chrome.storage.sync.get([
            'firstName', 'lastName', 'email', 'phone', 'location',
            'linkedin', 'github', 'portfolio', 'experience', 'resume', 'coverLetter',
            'mistralApiKey', 'mistralModel', 'autoFill', 'confirmBeforeSubmit'
        ]);
        return result;
    }

    async notifyContentScript(action, data) {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab.url.includes('greenhouse.io') || tab.url.includes('greenhouse.com')) {
                await chrome.tabs.sendMessage(tab.id, { action, data });
            }
        } catch (error) {
            console.error('Error notifying content script:', error);
        }
    }

    updateStatus(message, type = 'info') {
        const statusText = this.statusIndicator.querySelector('.status-text');
        const statusDot = this.statusIndicator.querySelector('.status-dot');
        
        statusText.textContent = message;
        
        // Update status dot color based on type
        statusDot.className = 'status-dot';
        switch (type) {
            case 'success':
                statusDot.style.background = '#28a745';
                break;
            case 'error':
                statusDot.style.background = '#dc3545';
                break;
            case 'loading':
                statusDot.style.background = '#ffc107';
                break;
            default:
                statusDot.style.background = '#6c757d';
        }
    }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Popup DOM loaded, initializing PopupManager...');
    new PopupManager();
});
