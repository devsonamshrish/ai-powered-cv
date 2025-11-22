import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { RefineContentRequest, RefineContentResponse } from '@/types/api';
import { StructuredCv } from '@/types/cv';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * API route for making targeted refinements to the generated CV and cover letter.
 */
export async function POST(request: NextRequest) {
    try {
        const body: RefineContentRequest = await request.json();
        const { currentCvContent, currentCoverLetterContent, userInstruction } = body;

        if (!currentCvContent || !userInstruction) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Build the prompt for the LLM
        const prompt = buildRefinementPrompt(currentCvContent, currentCoverLetterContent, userInstruction);

        // Call the LLM
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Parse the response from the LLM
        const parsedResponse = parseLLMRefinementResponse(responseText);

        return NextResponse.json(parsedResponse);

    } catch (error) {
        console.error('Error in refine-content API:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return NextResponse.json({ error: 'Failed to refine content', details: errorMessage }, { status: 500 });
    }
}

/**
 * Constructs the prompt for the Gemini model to make a targeted refinement.
 */
const buildRefinementPrompt = (
    cv: StructuredCv,
    coverLetter: string,
    instruction: string
): string => {
    return `
    You are an expert CV and cover letter editor. Your task is to make a specific, targeted change to the provided documents based on the user's instruction.

    **User's Instruction:**
    "${instruction}"

    **Current Structured CV (JSON):**
    \`\`\`json
    ${JSON.stringify(cv, null, 2)}
    \`\`\`

    **Current Cover Letter (Text):**
    ---
    ${coverLetter}
    ---

    **Your Task:**
    1.  **Analyze the instruction:** Understand exactly what the user wants to change.
    2.  **Apply the change:** Modify the JSON for the CV or the text for the cover letter (or both) to reflect the user's request.
    3.  **Maintain Structure:** For the CV, you MUST return the full, valid JSON object with the change applied. Do not alter the structure of the JSON.
    4.  **Be Precise:** Make only the requested change. Do not rewrite entire sections unless specifically asked. For example, if asked to add a skill, only add that skill to the 'skills' array. If asked to rephrase a summary, only modify the 'summary' field.
    5.  **Return ONLY JSON:** Your entire response must be a single, valid JSON object with the updated content. Do not include any extra text, markdown, or explanations.

    **Final Output Format:**
    \`\`\`json
    {
      "updatedCvContent": { ... the full, updated StructuredCv JSON ... },
      "updatedCoverLetterContent": "The full, updated text of the cover letter..."
    }
    \`\`\`
  `;
};

/**
 * Parses and validates the refinement response from the LLM.
 */
const parseLLMRefinementResponse = (responseText: string): RefineContentResponse => {
    try {
        const cleanJsonString = responseText.replace(/^```json\n|```$/g, '').trim();
        const parsedJson = JSON.parse(cleanJsonString);

        if (!parsedJson.updatedCvContent || !parsedJson.updatedCoverLetterContent) {
            throw new Error('LLM refinement response is missing required fields.');
        }

        return parsedJson as RefineContentResponse;
    } catch (error) {
        console.error('Failed to parse LLM refinement response:', error);
        throw new Error('The AI returned an invalid response during refinement. Please try again.');
    }
};

