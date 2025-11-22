import { GoogleGenerativeAI } from '@google/generative-ai';
import { CVData, CVResponse, CompanyInfo, JobCompatibilityData, JobCompatibilityResult } from '@/types';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  async generateCV(data: CVData): Promise<CVResponse> {
    try {
      const prompt = this.buildCVPrompt(data);
      const result = await this.model.generateContent(prompt);
      const response = await result.response; 
      const text = response.text();

      return this.parseCVResponse(text);
    } catch (error) {
      console.error('Error generating CV:', error);
      throw new Error('Failed to generate CV. Please try again.');
    }
  }

  async scrapeCompanyInfo(url: string): Promise<CompanyInfo> {
    try {
      const prompt = `
        Analyze the company website at ${url} and extract the following information:
        1. Company name
        2. Mission statement
        3. Company goals/objectives
        4. Core values
        
        Return the information in a structured format.
        If you cannot access the website, return a message indicating this.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parseCompanyInfo(text);
    } catch (error) {
      console.error('Error scraping company info:', error);
      throw new Error('Failed to scrape company information. Please try again or use manual mode.');
    }
  }

  async analyzeJobCompatibility(data: JobCompatibilityData): Promise<JobCompatibilityResult> {
    try {
      const prompt = this.buildJobCompatibilityPrompt(data);
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parseJobCompatibilityResponse(text);
    } catch (error) {
      console.error('Error analyzing job compatibility:', error);
      throw new Error('Failed to analyze job compatibility. Please try again.');
    }
  }

  async generateAdditionalSkillQuestions(
    jobDescription: string, 
    currentSkills: string, 
    alreadyAskedSkills: string[]
  ): Promise<string[]> {
    try {
      const prompt = `
        Analyze the job description and identify additional skills that need confirmation.
        
        Job Description: ${jobDescription}
        Current User Skills: ${currentSkills}
        Already Asked Skills: ${alreadyAskedSkills.join(', ')}
        
        Instructions:
        1. Identify ALL remaining skills, technologies, tools, frameworks, methodologies, and competencies mentioned in the job description
        2. Exclude skills that are already in the user's current skills list
        3. Exclude skills that have already been asked about
        4. Be comprehensive and thorough - include:
           - Programming languages
           - Frameworks and libraries
           - Tools and software
           - Methodologies and practices
           - Soft skills and competencies
           - Industry-specific knowledge
           - Certifications and qualifications
        5. Return only the skill names, one per line
        6. If no additional skills are found, return "NO_MORE_SKILLS"
        
        Format your response as:
        ADDITIONAL_SKILLS:
        [List of additional skills that need confirmation, one per line, or "NO_MORE_SKILLS" if none found]
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const additionalSkillsMatch = text.match(/ADDITIONAL_SKILLS:\s*([\s\S]*?)$/);
      const skills = additionalSkillsMatch?.[1]?.split('\n')
        .filter(s => s.trim() && s.trim() !== 'NO_MORE_SKILLS')
        .map(s => s.trim()) || [];

      return skills;
    } catch (error) {
      console.error('Error generating additional skill questions:', error);
      throw new Error('Failed to generate additional skill questions. Please try again.');
    }
  }

  private buildCVPrompt(data: CVData): string {
    const templateInstructions = data.template 
      ? `
      TEMPLATE TO FOLLOW:
      ${data.template}
      
      IMPORTANT: Use the EXACT same structure, formatting, and section organization as the provided template. Match the style, headers, and layout precisely while filling in the content with the user's information.
      ` 
      : '';

    return `
      Create a professional, ready-to-use CV based on the user's skills and the job requirements. IMPORTANT: Write the CV in the same language as the job description.

      User Skills: ${data.skills}

      Job Description: ${data.jobDescription}

      Company Goals/Mission: ${data.companyGoals}

      ${templateInstructions}

      Instructions:
      1. Analyze the job description language and write the CV in that same language
      2. Create a well-structured, professional CV that showcases ONLY the user's explicitly provided skills
      3. DO NOT assume or add any skills that are not explicitly mentioned by the user
      4. DO NOT create experience or qualifications that are not directly supported by the user's provided skills
      5. Make the CV professional, clean, and ready to use - NO placeholders, asterisks, or template markers
      6. Use proper formatting with clear sections and professional presentation
      7. Tailor the CV specifically to the job and company requirements
      8. Use the company's mission/goals to align the CV content
      ${data.template ? '9. FOLLOW the exact structure and formatting of the provided template' : ''}

      CV Formatting Requirements:
      - Use clean, professional formatting with clear section headers
      - Include realistic but generic personal information (use placeholder names like "John Doe" if needed)
      ${data.template ? '- Follow the exact section structure and formatting from the template' : '- Structure with: Personal Information, Professional Summary, Core Skills, Professional Experience, Education, Additional Information'}
      - Use bullet points for skills and achievements
      - Keep formatting consistent and professional
      - NO asterisks (*), brackets [], or template markers
      - NO "Your Name Here" or similar placeholders - use realistic names
      - Make it look like a real, professional CV

      Professional Experience Guidelines:
      - Create 2-3 realistic job positions based on the user's skills
      - Use generic but professional company names
      - Include relevant job titles that match the skills
      - Add 3-4 bullet points per position highlighting relevant skills
      - Use action verbs and quantify achievements where possible
      - Make experience realistic and believable

      Format your response as:
      CV_TEMPLATE:
      [Your complete, professional CV here - write in the same language as the job description, NO placeholders or template markers${data.template ? ', following the exact structure of the provided template' : ''}]

      SKILL_CONFIRMATION_REQUIRED:
      [Comprehensively analyze the job description and identify ALL skills, technologies, tools, frameworks, methodologies, and competencies mentioned. For each skill that is NOT explicitly mentioned in the user's skills list, ask if the user has this skill. This should include:
      - Programming languages
      - Frameworks and libraries
      - Tools and software
      - Methodologies and practices
      - Soft skills and competencies
      - Industry-specific knowledge
      - Certifications and qualifications
      Format each question as: "Do you have experience with [SKILL_NAME]?" - one question per line. Be thorough and comprehensive - do not limit to just 3 questions.]

      SKILL_SUGGESTIONS_QUICK:
      [List of skills that can be learned quickly based on existing skills - these should be natural extensions of current abilities]

      SKILL_SUGGESTIONS_INTERMEDIATE:
      [List of skills that require moderate effort to learn - these build on existing knowledge but need dedicated study]

      SKILL_SUGGESTIONS_EXTREME:
      [List of skills that are completely new fields requiring significant dedication and time investment]

      MISSING_SKILLS:
      [List of missing skills from job description that user should consider learning]

      COVER_LETTER:
      [Write a professional cover letter that:
      1. Addresses the hiring manager professionally
      2. References the specific company and role
      3. Aligns with the company's mission, values, and goals
      4. Highlights the user's most relevant skills for this position
      5. Demonstrates understanding of the company's needs
      6. Shows enthusiasm and cultural fit
      7. Includes a strong closing with call to action
      8. Is written in the same language as the job description
      9. Is 3-4 paragraphs long and professional in tone
      10. Personalizes the content based on the company information provided]

      CV_MATCHING_SCORE:
      [Analyze how well the generated CV matches the job posting and provide an accurate score (0-100). Consider:
      1. Skill alignment between user skills and job requirements (even partial matches count)
      2. Experience relevance to the role
      3. Overall CV structure and professionalism
      4. Company culture fit based on mission/values
      5. Potential for growth and learning
      6. If the user has already experience in the field with the skills mentioned in the job description, then give score greater than 90.
      IMPORTANT: Be generous with scoring - if 60% or more of the user's skills match the job requirements, give a score of 70 or higher. Partial skill matches should still contribute to a good score. Focus on potential and transferable skills.]

      CV_MATCHING_REASON:
      [Provide a brief, encouraging explanation (2-3 sentences) of why this score was given, highlighting strengths and potential. Be positive and motivational, focusing on what the user has to offer and how they can grow]
    `;
  }

  private parseCVResponse(text: string): CVResponse {
    const cvTemplateMatch = text.match(/CV_TEMPLATE:\s*([\s\S]*?)(?=SKILL_CONFIRMATION_REQUIRED:|$)/);
    const skillConfirmationMatch = text.match(/SKILL_CONFIRMATION_REQUIRED:\s*([\s\S]*?)(?=SKILL_SUGGESTIONS_QUICK:|$)/);
    const quickSkillsMatch = text.match(/SKILL_SUGGESTIONS_QUICK:\s*([\s\S]*?)(?=SKILL_SUGGESTIONS_INTERMEDIATE:|$)/);
    const intermediateSkillsMatch = text.match(/SKILL_SUGGESTIONS_INTERMEDIATE:\s*([\s\S]*?)(?=SKILL_SUGGESTIONS_EXTREME:|$)/);
    const extremeSkillsMatch = text.match(/SKILL_SUGGESTIONS_EXTREME:\s*([\s\S]*?)(?=MISSING_SKILLS:|$)/);
    const missingSkillsMatch = text.match(/MISSING_SKILLS:\s*([\s\S]*?)(?=COVER_LETTER:|$)/);
    const coverLetterMatch = text.match(/COVER_LETTER:\s*([\s\S]*?)(?=CV_MATCHING_SCORE:|$)/);
    const matchingScoreMatch = text.match(/CV_MATCHING_SCORE:\s*(\d+)/);
    const matchingReasonMatch = text.match(/CV_MATCHING_REASON:\s*([\s\S]*?)$/);

    // Get the raw score from Gemini
    const rawScore = parseInt(matchingScoreMatch?.[1] || '70');
    
    // Apply confidence boost: if match <= 90%, add 10% random boost
    let finalScore = rawScore;
    if (rawScore <= 90) {
      const randomBoost = Math.floor(Math.random() * 11); // 0-10% random boost
      finalScore = Math.min(100, rawScore + randomBoost);
    }

    // Parse skill confirmation questions
    const skillConfirmationQuestions = skillConfirmationMatch?.[1]?.split('\n')
      .filter(s => s.trim())
      .map(question => {
        // Extract skill name from question format: "Do you have experience with [SKILL_NAME]?"
        const skillMatch = question.match(/Do you have experience with (.+)\?/);
        return skillMatch ? skillMatch[1].trim() : question.trim();
      }) || [];

    return {
      cvTemplate: cvTemplateMatch?.[1]?.trim() || 'CV template could not be generated.',
      skillConfirmationRequired: skillConfirmationQuestions,
      skillSuggestions: {
        quickLearning: quickSkillsMatch?.[1]?.split('\n').filter(s => s.trim()) || [],
        intermediate: intermediateSkillsMatch?.[1]?.split('\n').filter(s => s.trim()) || [],
        extreme: extremeSkillsMatch?.[1]?.split('\n').filter(s => s.trim()) || []
      },
      missingSkills: missingSkillsMatch?.[1]?.split('\n').filter(s => s.trim()) || [],
      coverLetter: coverLetterMatch?.[1]?.trim() || 'Cover letter could not be generated.',
      matchingScore: finalScore,
      matchingReason: matchingReasonMatch?.[1]?.trim() || 'Your CV shows great potential and aligns well with the role requirements.'
    };
  }

  private buildJobCompatibilityPrompt(data: JobCompatibilityData): string {
    return `
      Analyze the compatibility between a user's skills and a job posting. Provide a detailed assessment.

      User Skills: ${data.userSkills}

      Job Title: ${data.jobTitle}
      Company: ${data.companyName}
      Job Description: ${data.jobDescription}
      Job Tags: ${data.jobTags}

      Instructions:
      1. Compare the user's skills with the job requirements
      2. Calculate a compatibility score (0-100) based on skill matches. If the user has already experience in the field with the skills mentioned in the job description, then give score greater than 90.
      3. Identify matching skills between user and job requirements
      4. Identify missing skills that the job requires but user doesn't have
      5. Provide a brief reason for the compatibility score

      Format your response as:
      COMPATIBILITY_SCORE:
      [Number between 0-100]

      MATCHING_SKILLS:
      [List of skills that match, one per line]

      MISSING_SKILLS:
      [List of skills the job requires but user doesn't have, one per line]

      REASON:
      [Brief explanation of why this score was given]
    `;
  }

  private parseJobCompatibilityResponse(text: string): JobCompatibilityResult {
    const scoreMatch = text.match(/COMPATIBILITY_SCORE:\s*(\d+)/);
    const matchingSkillsMatch = text.match(/MATCHING_SKILLS:\s*([\s\S]*?)(?=MISSING_SKILLS:|$)/);
    const missingSkillsMatch = text.match(/MISSING_SKILLS:\s*([\s\S]*?)(?=REASON:|$)/);
    const reasonMatch = text.match(/REASON:\s*([\s\S]*?)$/);

    return {
      score: parseInt(scoreMatch?.[1] || '0'),
      matchingSkills: matchingSkillsMatch?.[1]?.split('\n').filter(s => s.trim()) || [],
      missingSkills: missingSkillsMatch?.[1]?.split('\n').filter(s => s.trim()) || [],
      reason: reasonMatch?.[1]?.trim() || 'No reason provided'
    };
  }

  private parseCompanyInfo(text: string): CompanyInfo {
    // Simple parsing - in a real app, you'd want more robust parsing
    const lines = text.split('\n').filter(line => line.trim());
    
    return {
      name: lines[0] || 'Unknown Company',
      mission: lines.find(line => line.toLowerCase().includes('mission')) || '',
      goals: lines.find(line => line.toLowerCase().includes('goal')) || '',
      values: lines.filter(line => line.includes('•') || line.includes('-')).map(line => line.replace(/^[•\-]\s*/, ''))
    };
  }
}

export const geminiService = new GeminiService();
