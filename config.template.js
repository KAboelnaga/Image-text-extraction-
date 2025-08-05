// Configuration file for API keys and settings
// SETUP INSTRUCTIONS:
// 1. Copy this file and rename it to 'config.js'
// 2. Get your FREE API key from: https://aistudio.google.com/
// 3. Replace 'your-api-key-here' with your actual Gemini API key
// 4. Save the file and start using the app!

const CONFIG = {
    // Replace 'your-api-key-here' with your actual Google Gemini API key
    // Get your FREE API key from: https://aistudio.google.com/
    // No payment method required!
    GEMINI_API_KEY: 'your-api-key-here',
    
    // Google Gemini API settings
    API_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
    
    // Model configuration
    MODEL: 'gemini-1.5-flash', // Stable Gemini 1.5 Flash model with vision capabilities
    
    // Maximum tokens for AI response
    MAX_TOKENS: 500,
    
    // Request timeout in milliseconds
    REQUEST_TIMEOUT: 30000,
    
    // Maximum file size in bytes (20MB)
    MAX_FILE_SIZE: 20 * 1024 * 1024,
    
    // Supported image formats
    SUPPORTED_FORMATS: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'],
    
    // AI prompt for processing images
    SYSTEM_PROMPT: "Please read any text you can see in this image and respond to it as if you're having a conversation with the person who wrote it. If there's no readable text, describe what you see in the image and ask how you can help."
};

// Validation function to check if API key is configured
CONFIG.isConfigured = function() {
    return this.GEMINI_API_KEY && 
           this.GEMINI_API_KEY !== 'your-api-key-here' && 
           this.GEMINI_API_KEY.length > 20;
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
