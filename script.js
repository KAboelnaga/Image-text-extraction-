class AIImageTextChat {
    constructor() {
        this.providerSelect = document.getElementById('providerSelect');
        this.promptInput = document.getElementById('promptInput');
        this.generateBtn = document.getElementById('generateBtn');

        this.messages = document.getElementById('messages');
        this.loading = document.getElementById('loading');
        this.imageInput = document.getElementById('imageInput');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusText = document.getElementById('statusText');
        this.apiStatus = document.getElementById('apiStatus');

        this.initializeEventListeners();
        this.syncProviderFromConfig();
        this.checkApiConfiguration();
    }

    initializeEventListeners() {
        this.uploadBtn.addEventListener('click', () => {
            const provider = this.getProvider();
            if (!CONFIG.isConfigured(provider)) {
                this.addMessage('system', `Please configure your ${provider.toUpperCase()} API key in the config.js file first.`);
                return;
            }
            this.imageInput.click();
        });

        this.imageInput.addEventListener('change', (e) => {
            if (e.target.files[0]) {
                this.handleImageUpload(e.target.files[0]);
            }
        });

        this.generateBtn.addEventListener('click', () => {
            const provider = this.getProvider();
            if (!CONFIG.isConfigured(provider)) {
                this.addMessage('system', `Please configure your ${provider.toUpperCase()} API key in the config.js file first.`);
                return;
            }
            const prompt = (this.promptInput.value || '').trim();
            if (!prompt) {
                this.addMessage('system', 'Please enter a prompt to generate an image.');
                return;
            }
            this.generateImage(prompt);
        });

        this.providerSelect.addEventListener('change', () => {
            CONFIG.PROVIDER = this.getProvider();
            this.checkApiConfiguration();
        });
    }

    syncProviderFromConfig() {
        if (this.providerSelect && CONFIG.PROVIDER) {
            this.providerSelect.value = CONFIG.PROVIDER;
        }
    }

    getProvider() {
        return (this.providerSelect && this.providerSelect.value) || CONFIG.PROVIDER || 'gemini';
    }

    checkApiConfiguration() {
        const provider = this.getProvider();
        if (CONFIG.isConfigured(provider)) {
            this.statusIndicator.textContent = '✅';
            this.statusText.textContent = `${provider === 'gemini' ? 'Gemini' : 'OpenAI'} ready!`;
            this.apiStatus.className = 'api-status ready';
        } else {
            this.statusIndicator.textContent = '⚠️';
            this.statusText.textContent = `Please configure ${provider === 'gemini' ? 'Gemini' : 'OpenAI'} API key in config.js`;
            this.apiStatus.className = 'api-status warning';
            if (provider === 'gemini') {
                this.addMessage('system', 'To get started: 1) Get a FREE API key from https://aistudio.google.com/ 2) Replace the placeholder in config.js with your key');
            } else {
                this.addMessage('system', 'Add your OpenAI API key in config.js to enable OpenAI features.');
            }
        }
    }

    async handleImageUpload(file) {
        const provider = this.getProvider();
        if (!CONFIG.isConfigured(provider)) {
            this.addMessage('system', `Please configure your ${provider.toUpperCase()} API key in config.js first.`);
            return;
        }

        if (!CONFIG.SUPPORTED_FORMATS.includes(file.type)) {
            this.addMessage('system', 'Please upload a valid image file (PNG, JPG, GIF, WebP, BMP).');
            return;
        }

        if (file.size > CONFIG.MAX_FILE_SIZE) {
            this.addMessage('system', 'Image file is too large. Please upload an image smaller than 20MB.');
            return;
        }

        try {
            this.showLoading(true);

            const base64Image = await this.fileToBase64(file);

            if (!base64Image || !base64Image.startsWith('data:image/')) {
                throw new Error('Failed to process image file');
            }

            this.addImageMessage(base64Image, file.name);

            let response;
            if (provider === 'gemini') {
                response = await this.sendToGemini(base64Image);
            } else {
                response = await this.sendToOpenAIWithImage(base64Image);
            }

            this.addMessage('ai', response);

        } catch (error) {
            console.error('Error processing image:', error);
            let errorMessage = 'An unexpected error occurred while processing the image.';

            const provider = this.getProvider();
            if (provider === 'gemini') {
                if (error.message.includes('API_KEY_INVALID')) {
                    errorMessage = 'Invalid API key. Please check your Gemini API key in config.js.';
                }
            }

            if (error.message.includes('quota') || error.message.includes('QUOTA_EXCEEDED')) {
                errorMessage = 'API quota exceeded. Please try again later.';
            } else if (error.message.includes('network') || error.message.includes('fetch')) {
                errorMessage = 'Network error. Please check your internet connection.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            this.addMessage('system', `Error: ${errorMessage}`);
        } finally {
            this.showLoading(false);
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
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT);

        try {
            const base64Data = base64Image.split(',')[1];
            const mimeType = base64Image.split(';')[0].split(':')[1];

            const requestBody = {
                contents: [{
                    parts: [
                        { text: CONFIG.SYSTEM_PROMPT },
                        { inline_data: { mime_type: mimeType, data: base64Data } }
                    ]
                }],
                generationConfig: { maxOutputTokens: CONFIG.MAX_TOKENS, temperature: 0.7 }
            };

            const response = await fetch(`${CONFIG.GEMINI_API_BASE_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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

    async sendToOpenAIWithImage(base64Image) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT);
        try {
            const response = await fetch(CONFIG.OPENAI_CHAT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: CONFIG.OPENAI_CHAT_MODEL,
                    messages: [
                        {
                            role: 'user',
                            content: [
                                { type: 'text', text: 'Please analyze this image.' },
                                { type: 'image_url', image_url: { url: base64Image } }
                            ]
                        }
                    ]
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);
            if (!response.ok) {
                let errorMessage = 'Failed to analyze image with OpenAI';
                try {
                    const err = await response.json();
                    errorMessage = err.error?.message || errorMessage;
                } catch (e) {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`;
                }
                throw new Error(errorMessage);
            }
            const data = await response.json();
            const text = data.choices?.[0]?.message?.content || 'No response from OpenAI.';
            return text;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('Request timed out. Please try again.');
            }
            throw error;
        }
    }

    async generateImage(prompt) {
        const provider = this.getProvider();
        try {
            this.showLoading(true);
            this.addMessage('user', prompt);
            let imageUrl;
            if (provider === 'openai') {
                const tryGenerate = async (model) => {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT);
                    try {
                        const resp = await fetch(CONFIG.OPENAI_IMAGE_URL, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
                            },
                            body: JSON.stringify({ model, prompt, size: '1024x1024' }),
                            signal: controller.signal
                        });
                        clearTimeout(timeoutId);
                        if (!resp.ok) {
                            const err = await resp.json().catch(() => ({}));
                            return { ok: false, error: err.error?.message || `HTTP ${resp.status}: ${resp.statusText}` };
                        }
                        const data = await resp.json();
                        return { ok: true, data };
                    } catch (e) {
                        clearTimeout(timeoutId);
                        if (e.name === 'AbortError') {
                            return { ok: false, error: 'Request timed out. Please try again.' };
                        }
                        return { ok: false, error: e.message };
                    }
                };

                let model = CONFIG.OPENAI_IMAGE_MODEL;
                let result = await tryGenerate(model);
                if (!result.ok && (result.error || '').toLowerCase().includes('must be verified')) {
                    this.addMessage('system', 'gpt-image-1 is restricted for unverified orgs. Falling back to dall-e-3...');
                    model = 'dall-e-3';
                    result = await tryGenerate(model);
                }
                if (!result.ok) {
                    throw new Error(result.error || 'Failed to generate image with OpenAI');
                }
                const data = result.data;
                imageUrl = data.data?.[0]?.url || (data.data?.[0]?.b64_json ? `data:image/png;base64,${data.data[0].b64_json}` : undefined);
            } else {
                throw new Error('Image generation is only available with OpenAI in this demo. Switch provider to OpenAI.');
            }

            if (imageUrl) {
                const messageDiv = document.createElement('div');
                messageDiv.className = 'message ai';
                messageDiv.innerHTML = `
                    <div class="message-content">
                        <img src="${imageUrl}" alt="Generated image" class="uploaded-image">
                        <p>Generated by ${provider === 'openai' ? 'OpenAI' : 'Gemini'}</p>
                    </div>
                `;
                this.messages.appendChild(messageDiv);
                this.scrollToBottom();
            } else {
                this.addMessage('system', 'Failed to generate image.');
            }
        } catch (error) {
            this.addMessage('system', `Error: ${error.message}`);
        } finally {
            this.showLoading(false);
            this.promptInput.value = '';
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
