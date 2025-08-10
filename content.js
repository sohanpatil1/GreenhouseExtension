class GreenhouseAutoFiller {
    constructor() {
        this.settings = null;
        this.isInitialized = false;
        this.mistralClient = null;
        this.init();
    }

    async init() {
        try {
            console.log('Initializing Greenhouse Auto-Filler...');
            await this.loadSettings();
            console.log('Settings loaded:', this.settings);
            
            this.setupMessageListener();
            this.setupMutationObserver();
            
            // Check if we should auto-fill
            if (this.settings.autoFill) {
                console.log('Auto-fill enabled, detecting applications...');
                this.detectAndFillApplication();
            }
            
            this.isInitialized = true;
            console.log('Greenhouse Auto-Filler initialized successfully');
        } catch (error) {
            console.error('Error initializing Greenhouse Auto-Filler:', error);
        }
    }

    async loadSettings() {
        try {
            console.log('Loading settings from storage...');
            const result = await chrome.storage.sync.get([
                'firstName', 'lastName', 'email', 'phone', 'location',
                'linkedin', 'github', 'portfolio', 'experience', 'resume', 'coverLetter',
                'mistralApiKey', 'mistralModel', 'autoFill', 'confirmBeforeSubmit'
            ]);
            console.log('Settings loaded from storage:', result);
            
            this.settings = result;
            
            if (result.mistralApiKey && result.mistralModel) {
                console.log('Creating Mistral client with API key length:', result.mistralApiKey.length);
                this.mistralClient = new MistralClient(result.mistralApiKey, result.mistralModel);
            } else {
                console.log('No Mistral API key or model found');
                this.mistralClient = null;
            }
        } catch (error) {
            console.error('Error loading settings:', error);
            throw error;
        }
    }

    setupMessageListener() {
        console.log('Setting up message listener...');
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            console.log('Message received in content script:', message);
            
            if (message.action === 'fillApplication') {
                console.log('Fill application action received');
                this.fillApplication(message.settings || this.settings)
                    .then(result => {
                        console.log('Fill application result:', result);
                        sendResponse(result);
                    })
                    .catch(error => {
                        console.error('Fill application error:', error);
                        sendResponse({ success: false, error: error.message });
                    });
                return true; // Keep message channel open for async response
            } else if (message.action === 'settingsUpdated') {
                console.log('Settings updated action received');
                this.settings = message.data;
                this.mistralClient = new MistralClient(this.settings.mistralApiKey, this.settings.mistralModel);
                sendResponse({ success: true });
            }
        });
        console.log('Message listener setup complete');
    }

    setupMutationObserver() {
        // Watch for dynamic content changes (common in SPAs)
        const observer = new MutationObserver((mutations) => {
            if (this.settings.autoFill && this.isInitialized) {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                        // Check if new forms were added
                        mutation.addedNodes.forEach((node) => {
                            if (node.nodeType === Node.ELEMENT_NODE) {
                                if (this.isGreenhouseForm(node) || node.querySelector && node.querySelector('form')) {
                                    setTimeout(() => this.detectAndFillApplication(), 1000);
                                }
                            }
                        });
                    }
                });
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    async detectAndFillApplication() {
        try {
            const forms = this.findGreenhouseForms();
            if (forms.length === 0) {
                console.log('No Greenhouse forms detected');
                return;
            }

            console.log(`Found ${forms.length} Greenhouse form(s)`);
            
            for (const form of forms) {
                await this.fillForm(form);
            }
        } catch (error) {
            console.error('Error detecting and filling application:', error);
        }
    }

    findGreenhouseForms() {
        // Look for common Greenhouse form selectors
        const selectors = [
            'form[action*="greenhouse"]',
            'form[data-ats="greenhouse"]',
            '.application-form',
            '#application-form',
            'form[class*="application"]',
            'form[class*="job"]',
            'form[class*="candidate"]'
        ];

        const forms = [];
        selectors.forEach(selector => {
            const found = document.querySelectorAll(selector);
            forms.push(...Array.from(found));
        });

        // Also look for forms with common field names
        const allForms = document.querySelectorAll('form');
        allForms.forEach(form => {
            const hasGreenhouseFields = form.querySelector('input[name*="first"], input[name*="last"], input[name*="email"]');
            if (hasGreenhouseFields && !forms.includes(form)) {
                forms.push(form);
            }
        });

        return forms;
    }

    isGreenhouseForm(element) {
        if (element.tagName === 'FORM') {
            return this.findGreenhouseForms().includes(element);
        }
        return element.querySelector && element.querySelector('form');
    }

    async fillForm(form) {
        try {
            console.log('Filling form:', form);
            
            // Analyze the form structure using Ollama
            const formAnalysis = await this.analyzeFormWithAI(form);
            
            // Fill the form based on AI analysis
            await this.fillFormFields(form, formAnalysis);
            
            // Handle file uploads if needed
            await this.handleFileUploads(form);
            
            console.log('Form filled successfully');
        } catch (error) {
            console.error('Error filling form:', error);
        }
    }

    async analyzeFormWithAI(form) {
        try {
            const formHTML = form.outerHTML;
            const prompt = this.buildAnalysisPrompt(formHTML);
            
            const response = await this.mistralClient.generate(prompt);
            return this.parseAIResponse(response);
        } catch (error) {
            console.error('Error analyzing form with AI:', error);
            // Fallback to basic field mapping
            return this.basicFieldMapping(form);
        }
    }

    buildAnalysisPrompt(formHTML) {
        return `Analyze this HTML form and identify the field mappings for a job application. 
        Return a JSON object with field mappings where each key is the field name/ID and value is the data type to fill.
        
        Available data types: firstName, lastName, email, phone, location, linkedin, github, portfolio, experience, resume, coverLetter
        
        Form HTML:
        ${formHTML}
        
        Return only valid JSON with this structure:
        {
          "fieldMappings": {
            "field_name_or_id": "dataType"
          },
          "fileUploads": ["resume", "coverLetter"],
          "submitButton": "selector_or_text"
        }`;
    }

    parseAIResponse(response) {
        try {
            // Extract JSON from AI response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            throw new Error('No valid JSON found in AI response');
        } catch (error) {
            console.error('Error parsing AI response:', error);
            return null;
        }
    }

    basicFieldMapping(form) {
        // Fallback field mapping based on common patterns
        const mappings = {};
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            const name = input.name || input.id || '';
            const type = input.type || '';
            const placeholder = input.placeholder || '';
            
            if (name.toLowerCase().includes('first') || placeholder.toLowerCase().includes('first')) {
                mappings[name] = 'firstName';
            } else if (name.toLowerCase().includes('last') || placeholder.toLowerCase().includes('last')) {
                mappings[name] = 'lastName';
            } else if (name.toLowerCase().includes('email') || type === 'email') {
                mappings[name] = 'email';
            } else if (name.toLowerCase().includes('phone') || type === 'tel') {
                mappings[name] = 'phone';
            } else if (name.toLowerCase().includes('location') || name.toLowerCase().includes('city')) {
                mappings[name] = 'location';
            } else if (name.toLowerCase().includes('linkedin')) {
                mappings[name] = 'linkedin';
            } else if (name.toLowerCase().includes('github')) {
                mappings[name] = 'github';
            } else if (name.toLowerCase().includes('portfolio') || name.toLowerCase().includes('website')) {
                mappings[name] = 'portfolio';
            } else if (name.toLowerCase().includes('experience') || name.toLowerCase().includes('years')) {
                mappings[name] = 'experience';
            }
        });
        
        return {
            fieldMappings: mappings,
            fileUploads: ['resume'],
            submitButton: 'input[type="submit"], button[type="submit"]'
        };
    }

    async fillFormFields(form, analysis) {
        if (!analysis || !analysis.fieldMappings) return;
        
        const { fieldMappings } = analysis;
        
        for (const [fieldName, dataType] of Object.entries(fieldMappings)) {
            const field = form.querySelector(`[name="${fieldName}"], [id="${fieldName}"]`);
            if (field && this.settings[dataType]) {
                await this.fillField(field, this.settings[dataType]);
            }
        }
    }

    async fillField(field, value) {
        try {
            if (field.tagName === 'SELECT') {
                // Handle dropdown selection
                const options = Array.from(field.options);
                const matchingOption = options.find(option => 
                    option.text.toLowerCase().includes(value.toLowerCase()) ||
                    option.value.toLowerCase().includes(value.toLowerCase())
                );
                if (matchingOption) {
                    field.value = matchingOption.value;
                    field.dispatchEvent(new Event('change', { bubbles: true }));
                }
            } else if (field.type === 'checkbox') {
                // Handle checkboxes
                field.checked = true;
                field.dispatchEvent(new Event('change', { bubbles: true }));
            } else if (field.type === 'radio') {
                // Handle radio buttons
                field.checked = true;
                field.dispatchEvent(new Event('change', { bubbles: true }));
            } else {
                // Handle text inputs
                field.value = value;
                field.dispatchEvent(new Event('input', { bubbles: true }));
                field.dispatchEvent(new Event('change', { bubbles: true }));
            }
            
            // Add visual feedback
            field.style.borderColor = '#28a745';
            setTimeout(() => {
                field.style.borderColor = '';
            }, 2000);
            
        } catch (error) {
            console.error(`Error filling field ${field.name}:`, error);
        }
    }

    async handleFileUploads(form) {
        // Note: File uploads require user interaction due to security restrictions
        // We can only provide guidance or prepare the form
        const fileInputs = form.querySelectorAll('input[type="file"]');
        
        fileInputs.forEach(input => {
            if (input.name.toLowerCase().includes('resume')) {
                // Add a note about resume upload
                const note = document.createElement('div');
                note.style.cssText = 'color: #28a745; font-size: 12px; margin-top: 5px;';
                note.textContent = '📎 Resume upload required - please select your resume file';
                input.parentNode.appendChild(note);
            }
        });
    }

    async fillApplication(settings = null) {
        if (settings) {
            this.settings = settings;
            this.mistralClient = new MistralClient(settings.mistralApiKey, settings.mistralModel);
        }
        
        try {
            await this.detectAndFillApplication();
            return { success: true };
        } catch (error) {
            console.error('Error filling application:', error);
            return { success: false, error: error.message };
        }
    }
}

// Mistral AI client for AI-powered form analysis
class MistralClient {
    constructor(apiKey, modelName) {
        this.apiKey = apiKey;
        this.modelName = modelName;
    }

    async generate(prompt) {
        try {
            const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: this.modelName,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 1000,
                    temperature: 0.1,
                    top_p: 0.9
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Mistral AI API error: ${errorData.error?.message || response.statusText}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('Error calling Mistral AI:', error);
            throw error;
        }
    }
}

// Initialize the auto-filler when the page loads
let autoFiller;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        autoFiller = new GreenhouseAutoFiller();
    });
} else {
    autoFiller = new GreenhouseAutoFiller();
}
