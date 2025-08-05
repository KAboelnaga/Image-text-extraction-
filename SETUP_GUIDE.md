# 🚀 Setup Guide - Get Your FREE Google Gemini API Key

This guide will help you get a completely **FREE** Google Gemini API key that works with this chat app. No payment method required!

## 📋 Step-by-Step Instructions

### Step 1: Get Your Free Gemini API Key

1. **Go to Google AI Studio**: Visit https://aistudio.google.com/
2. **Sign in**: Use your Google account (Gmail, etc.)
3. **Accept Terms**: Accept the terms of service
4. **Get API Key**: 
   - Click on "Get API key" in the left sidebar
   - Click "Create API key"
   - Choose "Create API key in new project" (recommended)
   - Copy the generated API key (starts with "AIza...")

### Step 2: Configure Your Project

1. **Open config.js**: In your project folder, open the `config.js` file
2. **Replace the API key**: Find this line:
   ```javascript
   GEMINI_API_KEY: 'your-api-key-here',
   ```
3. **Paste your key**: Replace `'your-api-key-here'` with your actual API key:
   ```javascript
   GEMINI_API_KEY: 'AIzaSyC-your-actual-api-key-here',
   ```
4. **Save the file**: Save `config.js`

### Step 3: Test Your Setup

1. **Start the app**: Run `npm start` in your terminal
2. **Check status**: You should see "✅ Ready to process images!" 
3. **Upload an image**: Try uploading an image with text
4. **Get response**: The AI should read the text and respond!

## 🎯 What You Get for FREE

- **15 requests per minute**
- **1,500 requests per day**
- **1 million tokens per month**
- **No payment method required**
- **Access to Gemini 1.5 Flash model**
- **Vision capabilities (image + text processing)**

## 🔧 Troubleshooting

### "Please configure API key" message:
- Make sure you replaced `'your-api-key-here'` with your actual API key
- Check that your API key starts with "AIza"
- Ensure you saved the `config.js` file

### "Invalid API key" error:
- Double-check your API key is correct
- Make sure there are no extra spaces
- Try generating a new API key

### "Quota exceeded" error:
- You've hit the free tier limits
- Wait for the quota to reset (daily/monthly)
- Consider upgrading if you need more usage

### Image not processing:
- Make sure the image contains readable text
- Try a different image format (PNG, JPG work best)
- Check that the image file is under 20MB

## 🆚 Why Gemini vs OpenAI?

| Feature | Google Gemini (FREE) | OpenAI GPT-4 Vision |
|---------|---------------------|---------------------|
| **Cost** | ✅ Completely FREE | ❌ Requires payment |
| **Setup** | ✅ No payment method | ❌ Credit card required |
| **Vision Quality** | ✅ Excellent | ✅ Excellent |
| **Speed** | ✅ Very fast | ✅ Fast |
| **Rate Limits** | ✅ Generous free tier | ❌ Pay per request |

## 🔒 Security Notes

- Your API key is stored only in your local `config.js` file
- The `config.js` file is in `.gitignore` so it won't be committed to version control
- Images are sent directly to Google's servers (same as using Google services)
- No data is stored on our servers

## 📞 Need Help?

If you run into any issues:

1. **Check the browser console** (F12) for error messages
2. **Verify your API key** is correctly configured
3. **Try a different image** with clear, readable text
4. **Check your internet connection**

## 🎉 You're All Set!

Once configured, you can:
- Upload images with text
- Get AI responses to the text content
- Have conversations about what's in your images
- Process handwritten notes, screenshots, documents, and more!

Enjoy your free AI-powered image text chat app! 🚀
