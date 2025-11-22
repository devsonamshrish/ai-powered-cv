# AI CV Creator

A modern, AI-powered CV creation web application built with Next.js, TypeScript, and Tailwind CSS. Create professional CVs tailored to specific job descriptions and company goals using Google's Gemini AI.

## Features

- **AI-Powered CV Generation**: Uses Google Gemini AI to create personalized CV templates
- **Smart Skill Analysis**: Identifies missing skills and suggests skills to learn
- **Company Information Extraction**: Automatically extracts company goals from websites
- **Voice-to-Text Skills Input**: Speak your skills using OpenAI Whisper for automatic transcription
- **Modern UI/UX**: Clean, professional design with dark/light mode support
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Smooth Animations**: Beautiful transitions and micro-interactions using Framer Motion

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI Integration**: Google Gemini AI, OpenAI Whisper
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Theme**: next-themes for dark/light mode

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Google Gemini API key
- OpenAI API key (for voice transcription)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-cv-creator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Add your API keys to `.env.local`:
```
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Getting API Keys

### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key
5. Add it to your `.env.local` file

### OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in with your OpenAI account
3. Click "Create new secret key"
4. Copy the generated API key
5. Add it to your `.env.local` file

**Note**: The OpenAI API key is used for the voice-to-text transcription feature in the skills input section.

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   ├── output/           # Output display components
│   └── ui/               # Reusable UI components
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
├── types/                # TypeScript type definitions
└── utils/                # Helper functions
```

## Usage

1. **Enter Your Skills**: List all your technical and soft skills
2. **Paste Job Description**: Copy the complete job posting
3. **Company Information**: Either manually enter company goals or paste a website link for AI extraction
4. **Generate CV**: Click the button to create your personalized CV
5. **Review Results**: View your CV template and skill suggestions

## Features in Detail

### Skills Input
- Large text area for comprehensive skill listing
- **Voice-to-Text**: Click the microphone icon to speak your skills
- Supports technical skills, frameworks, tools, soft skills, and certifications
- Clear placeholder text with examples
- Automatic transcription using OpenAI Whisper API

### Job Description Analysis
- Paste complete job postings
- AI analyzes requirements and responsibilities
- Identifies key skills and qualifications

### Company Goals Integration
- **Manual Mode**: Enter company mission, values, and goals directly
- **Link Mode**: AI automatically extracts information from company websites
- Helps tailor CV to company culture and objectives

### AI-Powered Output
- **CV Template**: Professional, structured CV format
- **Skill Suggestions**: Skills to learn for the specific role
- **Missing Skills**: Skills mentioned in job description but not in your skill set

## Customization

### Styling
The app uses Tailwind CSS with a custom design system. You can customize:
- Colors in `tailwind.config.js`
- Typography in `globals.css`
- Component styles in individual component files

### AI Prompts
Modify the AI prompts in `src/lib/gemini.ts` to change how the AI generates CVs and suggestions.

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions:
1. Check the GitHub issues
2. Create a new issue with detailed information
3. Include steps to reproduce any bugs

## Roadmap

- [ ] PDF export functionality
- [ ] Multiple CV templates
- [ ] CV history and saving
- [ ] Integration with job boards
- [ ] Advanced AI customization options
- [ ] Multi-language support