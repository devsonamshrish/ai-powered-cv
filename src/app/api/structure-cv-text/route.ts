import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { StructuredCv } from '@/types/cv';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * API route to structure raw text from a CV into a JSON object.
 * It receives raw text and uses an LLM to convert it into a structured JSON object.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rawText, fileName } = body;

    if (!rawText || rawText.trim().length < 50) {
      return NextResponse.json({ error: 'Insufficient text provided for structuring.' }, { status: 400 });
    }

    // Use Gemini to convert raw text to structured JSON
    const prompt = buildParsingPrompt(rawText);
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Clean and parse the JSON response from the LLM
    // This is a robust method to find and extract the JSON block
    const firstBracket = responseText.indexOf('{');
    const lastBracket = responseText.lastIndexOf('}');
    if (firstBracket === -1 || lastBracket === -1) {
      throw new Error('Could not find a valid JSON object in the AI response.');
    }
    const jsonString = responseText.substring(firstBracket, lastBracket + 1);
    const parsedCv: StructuredCv = JSON.parse(jsonString);

    return NextResponse.json({ success: true, fileName, parsedData: parsedCv });

  } catch (error) {
    console.error('CV structuring error:', error);
    return NextResponse.json({ error: 'Failed to structure CV text' }, { status: 500 });
  }
}

/**
 * Builds the prompt for the Gemini model to parse raw CV text.
 */
const buildParsingPrompt = (rawText: string): string => {
  return `
    You are an expert CV parsing assistant. Your task is to analyze the raw text extracted from a user's CV and convert it into a structured JSON object that strictly follows the provided TypeScript interface.

    **TypeScript Interface for the JSON output:**
    \`\`\`typescript
    export interface StructuredCv {
      personalInfo: {
        name: string;
        email: string;
        phone: string;
        location: string;
        linkedin?: string;
        website?: string;
      };
      summary: string;
      experience: CvExperience[];
      education: CvEducation[];
      skills: string[];
      certifications?: CvCertification[];
    }
    \`\`\`

    **Instructions:**
    1.  Analyze the entire text to understand the user's profile.
    2.  Fill every field of the \`StructuredCv\` JSON object as accurately as possible.
    3.  If a specific piece of information (e.g., LinkedIn profile) is not found, omit the key or set its value to an empty string/array. Do NOT invent data.
    4.  For experience and education, extract the role/degree, company/institution, dates, and key achievements/details.
    5.  Clean the data, removing any strange formatting or artifacts from the raw text.
    6.  Your entire response MUST be a single, valid JSON object. Do not include any explanatory text, markdown formatting like \`\`\`json, or anything else outside of the main JSON object. Your response must start with \`{\` and end with \`}\`.

    **Raw CV Text to Parse:**
    ---
    ${rawText}
    ---

    **Your JSON Output:**
  `;
};
