# TinyMCE Setup Guide

## 🔑 Adding Your API Key

You have two options for using TinyMCE:

### Option 1: Use Tiny Cloud (Recommended for Testing)
If you have a TinyMCE API key, add it to your environment variables:

1. Create or edit `.env.local` in the project root:
```bash
NEXT_PUBLIC_TINYMCE_API_KEY=your-api-key-here
```

2. Restart your dev server:
```bash
npm run dev
```

### Option 2: Use Self-Hosted (GPL License)
If you want to use the self-hosted version with GPL license (no API key needed):

1. The code will automatically use `license_key: 'gpl'` if no API key is found
2. This is free for open-source projects

## 📝 Current Setup

The test pages are configured to:
- Use your API key if `NEXT_PUBLIC_TINYMCE_API_KEY` is set
- Fall back to GPL license if no API key is provided

## 🧪 Test Pages

1. **Simple Test (Recommended)**: `http://localhost:3000/test-tinymce-simple`
   - Uses official React wrapper
   - Easier to use
   - Better React integration

2. **Advanced Test**: `http://localhost:3000/test-tinymce`
   - Direct TinyMCE initialization
   - More control
   - For debugging

## ✅ Next Steps

1. Add your API key to `.env.local`
2. Restart the dev server
3. Visit `/test-tinymce-simple`
4. The editor should work without the setup modal!


