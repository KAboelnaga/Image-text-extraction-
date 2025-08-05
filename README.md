# AI Image Text Chat

A modern web application that uses AI to read and respond to text found in images. Upload an image containing text, and the AI will extract the text and respond to it conversationally.

## Features

- 🖼️ **Image Upload**: Drag and drop or click to upload images
- 🤖 **AI Vision**: Uses Google's Gemini 1.5 Flash API to read text in images
- 💬 **Conversational AI**: AI responds to the text as if having a conversation
- 🎨 **Modern UI**: Clean, responsive design with smooth animations
- 🆓 **Completely FREE**: No payment method required!
- 🔒 **Secure**: API keys are stored locally in your project
- ⚡ **Fast**: Real-time processing with loading indicators

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A FREE Google Gemini API key (no payment method required!)

### Installation

1. Clone or download this repository
2. Open a terminal in the project directory
3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

1. Start the development server:
   ```bash
   npm start
   ```
   
2. **Get your FREE API key**: Follow the detailed guide in `SETUP_GUIDE.md`

3. **Configure your API key**: Replace the placeholder in `config.js` with your actual key

4. Open your browser and go to `http://localhost:3000`

5. Upload an image containing text and watch the AI respond!

## How to Get a FREE Google Gemini API Key

**📖 See the detailed `SETUP_GUIDE.md` file for step-by-step instructions!**

Quick summary:
1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click "Get API key" → "Create API key"
4. Copy the key and paste it in `config.js`

**✅ No payment method required! Generous free tier included.**

## Usage

1. **Configure API Key**: Add your Gemini API key to `config.js` (one-time setup)
2. **Upload Image**: Click the "Upload Image" button and select an image file
3. **Wait for Processing**: The AI will analyze the image and extract any text
4. **View Response**: The AI will respond conversationally to the text found

## Supported Image Formats

- PNG
- JPEG/JPG
- GIF
- WebP
- BMP

**File Size Limit**: 20MB maximum

## Technical Details

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **AI Model**: Google Gemini 1.5 Flash (with vision capabilities)
- **Storage**: Local configuration file for API keys
- **Styling**: Modern CSS with gradients and animations
- **Cost**: Completely FREE with generous usage limits

## Error Handling

The application includes comprehensive error handling for:
- Invalid API keys
- Network connectivity issues
- File upload problems
- API quota limits
- Unsupported file formats
- Large file sizes

## Privacy & Security

- API keys are stored locally in your project only
- Images are sent directly to Google's Gemini API
- No data is stored on external servers
- All processing happens client-side

## Troubleshooting

**"Please configure API key" warning**:
- Make sure you replaced `'your-api-key-here'` in `config.js`
- Verify your API key starts with "AIza"

**"Invalid API key" error**:
- Double-check your Gemini API key is correct
- Try generating a new API key from Google AI Studio

**"Quota exceeded" error**:
- You've hit the free tier limits (very generous!)
- Wait for the quota to reset or upgrade if needed

**"Network error"**:
- Check your internet connection
- Try refreshing the page

**Image not processing**:
- Ensure the image contains readable text
- Try a different image format
- Check file size (must be under 20MB)

## License

MIT License - feel free to use and modify as needed.
