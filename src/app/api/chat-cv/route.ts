import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { message, currentCv, chatHistory } = await request.json();

    if (!message || !currentCv) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    // Build context from chat history
    const chatContext = chatHistory?.map((msg: { type: string; content: string }) => 
      `${msg.type === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
    ).join('\n') || '';

    const prompt = `
You are a helpful CV editing assistant. The user wants to make changes to their CV through natural language commands.

CURRENT CV:
${currentCv}

CHAT HISTORY:
${chatContext}

USER REQUEST: ${message}

Instructions:
1. ALWAYS analyze the user's request and make the requested changes to the CV
2. If the request is about editing the CV content, you MUST provide the updated CV
3. If the request is a question or clarification, answer it AND still provide an updated CV if applicable
4. Always maintain the professional format and structure of the CV
5. Be helpful and specific in your responses
6. Make actual changes - don't just describe what you would do

IMPORTANT: You MUST provide an updated CV for almost every request. Only skip UPDATED_CV if the user is asking a pure question with no editing intent.

Respond in this format:
RESPONSE: [Your response to the user explaining what you did]
UPDATED_CV: [The updated CV content with the requested changes applied]

Examples of requests and what to do:
- "Make the summary more professional" → Update the summary section to be more professional
- "Add more technical skills" → Add relevant technical skills to the skills section
- "Change the job title to Senior Developer" → Update job titles in experience section
- "Make the experience section more detailed" → Expand experience descriptions
- "Add a projects section" → Add a new projects section with sample projects
- "Remove the education section" → Remove the education section entirely
- "Make the CV more concise" → Shorten and condense the CV content
- "Add React and Node.js to skills" → Add these specific skills to the skills section

Remember: You MUST provide UPDATED_CV for almost every request. Make the actual changes, don't just describe them.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the response
    const responseMatch = text.match(/RESPONSE:\s*([\s\S]*?)(?=UPDATED_CV:|$)/);
    const updatedCvMatch = text.match(/UPDATED_CV:\s*([\s\S]*)/);

    const responseText = responseMatch?.[1]?.trim() || 'I understand your request.';
    const updatedCv = updatedCvMatch?.[1]?.trim();

    return NextResponse.json({
      message: responseText,
      updatedCv: updatedCv || null
    });

  } catch (error) {
    console.error('Error processing chat request:', error);
    return NextResponse.json({ 
      error: 'Failed to process request',
      message: 'Sorry, I encountered an error. Please try again.'
    }, { status: 500 });
  }
}
