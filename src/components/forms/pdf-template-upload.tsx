'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';

interface PDFTemplateUploadProps {
  onTemplateUpload: (template: string) => void;
  isLoading?: boolean;
}

export function PDFTemplateUpload({ onTemplateUpload, isLoading = false }: PDFTemplateUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (!file.type.includes('pdf')) {
      setError('Please upload a PDF file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError('File size must be less than 5MB');
      return;
    }

    setError(null);
    setUploadedFile(file);
    setIsProcessing(true);

    try {
      // First try client-side parsing
      let template = '';
      let success = false;
      
      try {
        const arrayBuffer = await file.arrayBuffer();
        
        // Import pdfjs-dist dynamically to avoid SSR issues
        const pdfjsLib = await import('pdfjs-dist');
        
        // Configure worker with multiple fallback options
        const workerOptions = [
          `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`,
          `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`,
          `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
        ];
        
        // Try to set up worker, fallback to no worker if all fail
        let workerSet = false;
        for (const workerSrc of workerOptions) {
          try {
            pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
            workerSet = true;
            break;
          } catch {
            continue;
          }
        }
        
        if (!workerSet) {
          // Disable worker completely as last resort
          pdfjsLib.GlobalWorkerOptions.workerSrc = '';
        }
        
        // Load the PDF with minimal configuration
        const loadingTask = pdfjsLib.getDocument({
          data: arrayBuffer,
          useWorkerFetch: false,
          isEvalSupported: false,
          useSystemFonts: true,
          disableFontFace: true,
          disableRange: true,
          disableStream: true
        });
        
        const pdf = await loadingTask.promise;
        
        // Extract text from all pages
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          try {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
              .map((item) => 'str' in item ? (item as { str: string }).str : '')
              .join(' ');
            fullText += pageText + '\n';
          } catch (pageError) {
            console.warn(`Error extracting text from page ${i}:`, pageError);
            // Continue with other pages
          }
        }
        
        if (fullText.trim().length > 0) {
          template = extractTemplateStructure(fullText);
          success = true;
        }
      } catch (clientError) {
        console.warn('Client-side PDF parsing failed, trying server-side:', clientError);
      }
      
      // If client-side parsing failed, try server-side API
      if (!success) {
        try {
          const formData = new FormData();
          formData.append('file', file);
          
          const response = await fetch('/api/parse-pdf', {
            method: 'POST',
            body: formData,
          });
          
          const result = await response.json();
          
          if (result.success && result.template) {
            template = result.template;
            success = true;
          } else if (result.fallback) {
            throw new Error('Server-side parsing also failed');
          }
        } catch (serverError) {
          console.warn('Server-side PDF parsing failed:', serverError);
        }
      }
      
      if (success && template) {
        onTemplateUpload(template);
      } else {
        throw new Error('All parsing methods failed');
      }
      
    } catch (err) {
      console.error('Error parsing PDF:', err);
      
      // Fallback: Create a basic template structure
      try {
        const fallbackTemplate = createFallbackTemplate();
        onTemplateUpload(fallbackTemplate);
        setError('PDF parsing failed, using default template structure. You can still generate a CV.');
      } catch {
        setError('Failed to process PDF. Please try again or generate CV without template.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const createFallbackTemplate = (): string => {
    return `PERSONAL INFORMATION:
[Name]
[Address]
[Phone] | [Email]

PROFESSIONAL SUMMARY:
[2-3 sentences highlighting relevant skills and experience]

PROFESSIONAL EXPERIENCE:
[Job Title] - [Company Name] | [Date Range]
• [Achievement 1]
• [Achievement 2]
• [Achievement 3]

[Job Title] - [Company Name] | [Date Range]
• [Achievement 1]
• [Achievement 2]
• [Achievement 3]

EDUCATION:
[Degree] - [Institution] | [Year]

SKILLS:
[Skill 1] | [Skill 2] | [Skill 3] | [Skill 4]
[Skill 5] | [Skill 6] | [Skill 7] | [Skill 8]

ADDITIONAL INFORMATION:
[Languages, Certifications, etc.]`;
  };

  const extractTemplateStructure = (text: string): string => {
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
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Upload CV Template (Optional)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Upload a PDF template to use the same format and structure for your generated CV.
          </p>
          
          {!uploadedFile ? (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragOver
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                Drop your PDF template here
              </p>
              <p className="text-sm text-gray-500 mb-4">
                or click to browse files
              </p>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isProcessing}
              >
                Choose File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          ) : (
            <div className="border rounded-lg p-4 bg-green-50 border-green-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800">{uploadedFile.name}</p>
                    <p className="text-sm text-green-600">Template uploaded successfully</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={removeFile}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 rounded-lg p-3"
            >
              <p className="text-sm text-red-800">{error}</p>
            </motion.div>
          )}

          {isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-4"
            >
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3" />
              <p className="text-sm text-gray-600">Processing template...</p>
            </motion.div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
