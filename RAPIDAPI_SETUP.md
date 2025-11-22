# RapidAPI Setup Guide

## Quick Fix for 401 Error

The 401 error you're seeing means the RapidAPI key is not configured. Here are your options:

## Option 1: Set Up RapidAPI (Recommended)

1. **Get a RapidAPI Key:**
   - Visit: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
   - Sign up for a free account
   - Subscribe to the JSearch API (free tier available)
   - Copy your API key

2. **Add to Environment Variables:**
   Create a `.env.local` file in your project root:
   ```bash
   NEXT_PUBLIC_RAPIDAPI_KEY=your_rapidapi_key_here
   ```

3. **Restart Your Development Server:**
   ```bash
   npm run dev
   ```

## Option 2: Use Demo Mode (Quick Start)

If you want to test the functionality without setting up RapidAPI:

1. Go to the Jobs page
2. Click "Enable Demo Mode" in the setup component
3. The app will use sample job data instead of real API calls

## Option 3: Test API Key

The app now includes a built-in API key tester. When you visit the Jobs page without a valid API key, you'll see a setup component where you can:

1. Paste your API key
2. Test if it works
3. Get step-by-step setup instructions

## Troubleshooting

### 401 Unauthorized Error
- **Cause**: Missing or invalid API key
- **Solution**: Check your API key and ensure it's correctly set in `.env.local`

### 403 Forbidden Error (Most Common)
- **Cause**: Not subscribed to the JSearch API on RapidAPI
- **Solution**: 
  1. Go to https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
  2. Click "Subscribe" button
  3. Choose "Basic" plan (usually free)
  4. Complete subscription process
  5. Test your API key again
- **Quick Fix**: The app will automatically switch to demo mode if you get this error

### 429 Rate Limit Error
- **Cause**: Too many requests
- **Solution**: Wait a few minutes and try again

## Demo Mode Features

When using demo mode, you'll see:
- 5 sample job listings
- Skill-based matching
- All the same UI features as real API mode
- Perfect for testing and development

## Need Help?

1. Check the browser console for detailed error messages
2. Verify your API key is correct
3. Ensure you're subscribed to the JSearch API
4. Try demo mode to test the functionality

The app will automatically fall back to demo mode if the API fails, so you can always test the job search features!
