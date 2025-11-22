import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    if (!file.type.includes('pdf')) {
      return NextResponse.json({ error: 'File must be a PDF' }, { status: 400 });
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
    }
    
    const arrayBuffer = await file.arrayBuffer();
    
    // Use a simpler approach - try to extract text using basic parsing
    // This is a fallback for when PDF.js fails
    const text = await extractTextFromPDF(arrayBuffer);
    
    if (!text || text.trim().length === 0) {
      return NextResponse.json({ 
        error: 'Could not extract text from PDF',
        fallback: true 
      }, { status: 200 });
    }
    
    return NextResponse.json({ 
      success: true, 
      text,
      template: extractTemplateStructure(text)
    });
    
  } catch (error) {
    console.error('PDF parsing error:', error);
    return NextResponse.json({ 
      error: 'Failed to parse PDF',
      fallback: true 
    }, { status: 200 });
  }
}

async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    // Try using pdfjs-dist on the server side
    const pdfjsLib = await import('pdfjs-dist');
    
    // Configure worker for server-side use
    pdfjsLib.GlobalWorkerOptions.workerSrc = '';
    
    const pdf = await pdfjsLib.getDocument({
      data: arrayBuffer,
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
      disableFontFace: true,
      disableRange: true,
      disableStream: true
    }).promise;
    
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => 'str' in item ? (item as { str: string }).str : '')
        .join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText;
  } catch (error) {
    console.error('PDF.js extraction failed:', error);
    return '';
  }
}

function extractTemplateStructure(text: string): string {
  // Clean up the text and identify key sections
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  // Identify common CV sections
  const sections: Record<string, string[]> = {
    personalInfo: [],
    summary: [],
    experience: [],
    education: [],
    skills: [],
    other: []
  };

  let currentSection = 'other';
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    
    if (lowerLine.includes('name') || lowerLine.includes('contact') || lowerLine.includes('email') || lowerLine.includes('phone')) {
      currentSection = 'personalInfo';
    } else if (lowerLine.includes('summary') || lowerLine.includes('objective') || lowerLine.includes('profile')) {
      currentSection = 'summary';
    } else if (lowerLine.includes('experience') || lowerLine.includes('employment') || lowerLine.includes('work')) {
      currentSection = 'experience';
    } else if (lowerLine.includes('education') || lowerLine.includes('qualification') || lowerLine.includes('degree')) {
      currentSection = 'education';
    } else if (lowerLine.includes('skill') || lowerLine.includes('competenc') || lowerLine.includes('expertise')) {
      currentSection = 'skills';
    }
    
    sections[currentSection].push(line);
  }

  // Create a template structure
  let template = '';
  
  if (sections.personalInfo.length > 0) {
    template += 'PERSONAL INFORMATION:\n';
    template += sections.personalInfo.join('\n') + '\n\n';
  }
  
  if (sections.summary.length > 0) {
    template += 'PROFESSIONAL SUMMARY:\n';
    template += sections.summary.join('\n') + '\n\n';
  }
  
  if (sections.experience.length > 0) {
    template += 'PROFESSIONAL EXPERIENCE:\n';
    template += sections.experience.join('\n') + '\n\n';
  }
  
  if (sections.education.length > 0) {
    template += 'EDUCATION:\n';
    template += sections.education.join('\n') + '\n\n';
  }
  
  if (sections.skills.length > 0) {
    template += 'SKILLS:\n';
    template += sections.skills.join('\n') + '\n\n';
  }

  return template;
}
