import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GenerateDocumentsRequest, GenerateDocumentsResponse } from '@/types/api';
import { StructuredCv } from '@/types/cv';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * The main API route for generating all user documents (CV, Cover Letter, etc.).
 */
export async function POST(request: NextRequest) {
    try {
        const body: GenerateDocumentsRequest = await request.json();
        const { userProfile, jobDetails, templateId } = body;

        // --- Step 1: (Simulated) Scrape Company Data ---
        // In a real application, you would use a library like Cheerio or a third-party API
        // to scrape the companyUrl and extract key information.
        const companyData = {
            name: 'Example Tech Inc.',
            mission: 'To build the future of AI-powered career tools.',
            values: ['Innovation', 'User-Centric Design', 'Excellence'],
        };

        // --- Step 2: Build the Comprehensive Prompt for the LLM ---
        const prompt = buildGenerationPrompt(userProfile, jobDetails, companyData, templateId);

        // --- Step 3: Call the LLM and Parse the Response ---
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        const parsedResponse = parseLLMResponse(responseText);

        return NextResponse.json(parsedResponse);

    } catch (error) {
        console.error('Error in generate-documents API:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json({ error: 'Failed to generate documents', details: errorMessage }, { status: 500 });
    }
}

/**
 * Constructs the detailed prompt for the Gemini model.
 */
const buildGenerationPrompt = (
    userProfile: GenerateDocumentsRequest['userProfile'],
    jobDetails: GenerateDocumentsRequest['jobDetails'],
    companyData: any,
    templateId: GenerateDocumentsRequest['templateId']
): string => {
    const profileString = `
    **Parsed CV Data:**
    ${JSON.stringify(userProfile.parsedCvData, null, 2)}

    **Additional Manual Input:**
    ${userProfile.manualInput}
  `;

    return `
    You are a world-class career coach and CV writer. Your task is to generate a complete set of application documents for a user based on their profile, the target job, and company information. You must return your response as a single, valid JSON object.

    **1. User's Professional Profile:**
    Merge the information from the user's parsed CV and their additional manual input. Prioritize the manual input in case of any conflicts.
    ${profileString}

    **2. Target Job Description:**
    ${jobDetails.jobDescription}

    **3. Target Company Information:**
    - Name: ${companyData.name}
    - Mission/Values: ${companyData.mission}, ${companyData.values.join(', ')}

    **4. Instructions:**

    **A. Generate a Structured CV (cvContent):**
    - Analyze the user's profile and the job description.
    - Create a structured CV in JSON format that STRICTLY follows this TypeScript interface:
      \`\`\`typescript
      interface StructuredCv {
        personalInfo: { name: string; email: string; phone: string; location: string; linkedin?: string; website?: string; };
        summary: string;
        experience: { role: string; company: string; dates: string; location: string; achievements: string[]; }[];
        education: { degree: string; institution: string; dates: string; location: string; }[];
        skills: string[];
      }
      \`\`\`
    - The content must be tailored to highlight the skills and experiences most relevant to the job description.
    - Do NOT invent experience. Base the CV entirely on the provided user profile data.

    **B. Generate a Cover Letter (coverLetterContent):**
    - Write a professional, concise, and compelling cover letter (3-4 paragraphs).
    - It must be addressed to the hiring manager at "${companyData.name}".
    - It must align with the company's mission and values.
    - It must highlight the user's most relevant skills from their profile for this specific job.

    **C. Calculate a CV Match Score (matchScore):**
    - Provide an integer score from 0 to 100 representing how well the user's profile matches the job description.
    - Be realistic but optimistic. A 60% skill overlap should result in a score of 70+.

    **D. Suggest Additions (suggestedAdditions):**
    - Analyze the job description for key skills or qualifications the user has NOT mentioned in their profile.
    - Provide a JSON array of strings with 3-5 of the most important missing skills or experiences.

    **5. Final Output Format:**
    Your entire response MUST be a single, minified JSON object with the following structure. Do not include any markdown formatting, comments, or extra text.

    \`\`\`json
    {
      "cvContent": { ... your StructuredCv JSON ... },
      "coverLetterContent": "The full text of the cover letter...",
      "matchScore": 85,
      "suggestedAdditions": ["Skill one", "Experience two", "Qualification three"]
    }
    \`\`\`
  `;
};

/**
 * Parses and validates the text response from the LLM.
 */
const parseLLMResponse = (responseText: string): GenerateDocumentsResponse => {
    try {
        // This is a robust method to find and extract the JSON block
        const firstBracket = responseText.indexOf('{');
        const lastBracket = responseText.lastIndexOf('}');
        if (firstBracket === -1 || lastBracket === -1) {
            throw new Error('Could not find a valid JSON object in the AI response.');
        }
        const cleanJsonString = responseText.substring(firstBracket, lastBracket + 1);
        const parsedJson = JSON.parse(cleanJsonString);

        // Basic validation to ensure the structure is correct
        if (
            !parsedJson.cvContent ||
            !parsedJson.coverLetterContent ||
            typeof parsedJson.matchScore !== 'number' ||
            !Array.isArray(parsedJson.suggestedAdditions)
        ) {
            throw new Error('Parsed JSON is missing required fields.');
        }

        return parsedJson as GenerateDocumentsResponse;
    } catch (error) {
        console.error('Failed to parse LLM response:', error);
        throw new Error('The AI returned an invalid response. Please try again.');
    }
};
