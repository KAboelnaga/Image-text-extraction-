class AIImageTextChat {
    constructor() {
        this.apiKey = CONFIG.GEMINI_API_KEY;
        this.messages = document.getElementById('messages');
        this.loading = document.getElementById('loading');
        this.imageInput = document.getElementById('imageInput');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusText = document.getElementById('statusText');
        this.apiStatus = document.getElementById('apiStatus');

        this.initializeEventListeners();
        this.checkApiConfiguration();
    }

    initializeEventListeners() {
        this.uploadBtn.addEventListener('click', () => {
            if (!CONFIG.isConfigured()) {
                this.addMessage('system', 'Please configure your API key in the config.js file first.');
                return;
            }
            this.imageInput.click();
        });

        this.imageInput.addEventListener('change', (e) => {
            if (e.target.files[0]) {
                this.handleImageUpload(e.target.files[0]);
            }
        });
    }

    checkApiConfiguration() {
        if (CONFIG.isConfigured()) {
            this.statusIndicator.textContent = '✅';
            this.statusText.textContent = 'Ready to process images!';
            this.apiStatus.className = 'api-status ready';
        } else {
            this.statusIndicator.textContent = '⚠️';
            this.statusText.textContent = 'Please configure API key in config.js';
            this.apiStatus.className = 'api-status warning';
            this.addMessage('system', 'To get started: 1) Get a FREE API key from https://aistudio.google.com/ 2) Replace "your-api-key-here" in config.js with your key');
        }
    }

    async handleImageUpload(file) {
        // Validate API key
        if (!CONFIG.isConfigured()) {
            this.addMessage('system', 'Please configure your API key in config.js first.');
            return;
        }

        // Validate file type
        if (!CONFIG.SUPPORTED_FORMATS.includes(file.type)) {
            this.addMessage('system', 'Please upload a valid image file (PNG, JPG, GIF, WebP, BMP).');
            return;
        }

        // Validate file size
        if (file.size > CONFIG.MAX_FILE_SIZE) {
            this.addMessage('system', 'Image file is too large. Please upload an image smaller than 20MB.');
            return;
        }

        try {
            this.showLoading(true);

            // Convert image to base64
            const base64Image = await this.fileToBase64(file);

            // Validate base64 conversion
            if (!base64Image || !base64Image.startsWith('data:image/')) {
                throw new Error('Failed to process image file');
            }

            // Add user message with image
            this.addImageMessage(base64Image, file.name);

            // Send to Gemini Vision API
            const response = await this.sendToGemini(base64Image);

            // Add AI response
            this.addMessage('ai', response);

        } catch (error) {
            console.error('Error processing image:', error);
            let errorMessage = 'An unexpected error occurred while processing the image.';

            if (error.message.includes('API_KEY_INVALID')) {
                errorMessage = 'Invalid API key. Please check your Gemini API key in config.js.';
            } else if (error.message.includes('quota') || error.message.includes('QUOTA_EXCEEDED')) {
                errorMessage = 'API quota exceeded. Please try again later.';
            } else if (error.message.includes('network') || error.message.includes('fetch')) {
                errorMessage = 'Network error. Please check your internet connection.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            this.addMessage('system', `Error: ${errorMessage}`);
        } finally {
            this.showLoading(false);
            // Clear the file input
            this.imageInput.value = '';
        }
    }

    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const result = reader.result;
                    if (!result) {
                        reject(new Error('Failed to read file'));
                        return;
                    }
                    resolve(result);
                } catch (error) {
                    reject(new Error('Error processing file: ' + error.message));
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.onabort = () => reject(new Error('File reading was aborted'));

            try {
                reader.readAsDataURL(file);
            } catch (error) {
                reject(new Error('Cannot read file: ' + error.message));
            }
        });
    }

    async sendToGemini(base64Image) {
        // Add timeout to prevent hanging requests
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT);

        try {
            // Extract the base64 data without the data URL prefix
            const base64Data = base64Image.split(',')[1];
            const mimeType = base64Image.split(';')[0].split(':')[1];

            const requestBody = {
                contents: [{
                    parts: [
                        {
                            text: CONFIG.SYSTEM_PROMPT
                        },
                        {
                            inline_data: {
                                mime_type: mimeType,
                                data: base64Data
                            }
                        }
                    ]
                }],
                generationConfig: {
                    maxOutputTokens: CONFIG.MAX_TOKENS,
                    temperature: 0.7
                }
            };

            const response = await fetch(`${CONFIG.API_BASE_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                let errorMessage = 'Failed to process image';
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error?.message || errorMessage;
                } catch (e) {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();

            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error('Invalid response from Gemini API');
            }

            return data.candidates[0].content.parts[0].text;

        } catch (error) {
            clearTimeout(timeoutId);

            if (error.name === 'AbortError') {
                throw new Error('Request timed out. Please try again.');
            }

            throw error;
        }
    }

    addImageMessage(base64Image, fileName) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <img src="${base64Image}" alt="${fileName}" class="uploaded-image">
                <p>Uploaded: ${fileName}</p>
            </div>
        `;
        
        this.messages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addMessage(type, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${content}</p>
            </div>
        `;
        
        this.messages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showLoading(show) {
        this.loading.style.display = show ? 'flex' : 'none';
    }

    scrollToBottom() {
        this.messages.scrollTop = this.messages.scrollHeight;
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new AIImageTextChat();
});
