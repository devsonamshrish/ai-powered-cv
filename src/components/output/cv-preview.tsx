'use client';

import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Copy, Check, MessageCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CVChat } from '@/components/chat/cv-chat';

interface CVPreviewProps {
  cvTemplate: string;
  isLoading?: boolean;
  onCvUpdate?: (updatedCv: string) => void;
}

export function CVPreview({ cvTemplate, isLoading = false, onCvUpdate }: CVPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [editedCv, setEditedCv] = useState(cvTemplate);
  const [estimatedPages, setEstimatedPages] = useState(1);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cvContentRef = useRef<HTMLDivElement>(null);

  // Sync edited CV with template when it changes
  useEffect(() => {
    setEditedCv(cvTemplate);
  }, [cvTemplate]);

  // Estimate number of pages based on content length
  useEffect(() => {
    const estimatePages = () => {
      const content = editedCv;
      if (!content) {
        setEstimatedPages(1);
        return;
      }
      
      // Rough estimation: ~50 lines per page, ~60 characters per line
      const lines = content.split('\n').length;
      const estimatedLinesPerPage = 50;
      const pages = Math.max(1, Math.ceil(lines / estimatedLinesPerPage));
      setEstimatedPages(pages);
    };
    
    estimatePages();
  }, [editedCv]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editedCv);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownloadPDF = async () => {
    if (!cvContentRef.current) return;
    
    try {
      // Create a temporary container with simplified styles for PDF generation
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '210mm'; // A4 width
      tempContainer.style.backgroundColor = '#ffffff';
      tempContainer.style.color = '#000000';
      tempContainer.style.fontFamily = 'Arial, sans-serif';
      tempContainer.style.fontSize = '12px';
      tempContainer.style.lineHeight = '1.4';
      tempContainer.style.padding = '20px';
      tempContainer.style.whiteSpace = 'pre-wrap';
      
      // Copy the content and apply simplified styles
      tempContainer.innerHTML = cvContentRef.current.innerHTML;
      
      // Override any problematic CSS
      const style = document.createElement('style');
      style.textContent = `
        * {
          color: #000000 !important;
          background-color: transparent !important;
          background: none !important;
        }
        .bg-white, .bg-gray-50, .bg-gray-100 {
          background-color: #ffffff !important;
        }
        .text-gray-800, .text-gray-900 {
          color: #000000 !important;
        }
        .text-gray-600 {
          color: #333333 !important;
        }
        .text-gray-500 {
          color: #666666 !important;
        }
        .border, .border-gray-200 {
          border: 1px solid #cccccc !important;
        }
        .rounded-lg {
          border-radius: 4px !important;
        }
        .p-8 {
          padding: 20px !important;
        }
        .min-h-\\[700px\\] {
          min-height: auto !important;
        }
        .max-h-\\[1200px\\] {
          max-height: none !important;
        }
        .overflow-y-auto {
          overflow: visible !important;
        }
      `;
      
      document.head.appendChild(style);
      document.body.appendChild(tempContainer);
      
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: tempContainer.offsetWidth,
        height: tempContainer.offsetHeight,
        logging: false
      });
      
      // Clean up
      document.body.removeChild(tempContainer);
      document.head.removeChild(style);
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm (297 - 2mm margin)
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Calculate how many pages we need
      const totalPages = Math.ceil(imgHeight / pageHeight);
      
      if (totalPages === 1) {
        // Single page - center the content
        const yOffset = (pageHeight - imgHeight) / 2;
        pdf.addImage(imgData, 'PNG', 0, Math.max(0, yOffset), imgWidth, imgHeight);
      } else {
        // Multiple pages - split the content
        let currentPage = 1;
        let sourceY = 0;
        
        while (currentPage <= totalPages) {
          if (currentPage > 1) {
            pdf.addPage();
          }
          
          // Calculate the portion of the image to show on this page
          const remainingHeight = imgHeight - sourceY;
          const pageContentHeight = Math.min(pageHeight, remainingHeight);
          
          // Create a canvas for this page
          const pageCanvas = document.createElement('canvas');
          const pageCtx = pageCanvas.getContext('2d');
          pageCanvas.width = canvas.width;
          pageCanvas.height = (pageContentHeight * canvas.height) / imgHeight;
          
          if (pageCtx) {
            pageCtx.drawImage(
              canvas,
              0, sourceY * canvas.height / imgHeight, // source x, y
              canvas.width, pageCanvas.height, // source width, height
              0, 0, // destination x, y
              pageCanvas.width, pageCanvas.height // destination width, height
            );
            
            const pageImgData = pageCanvas.toDataURL('image/png');
            pdf.addImage(pageImgData, 'PNG', 0, 0, imgWidth, pageContentHeight);
          }
          
          sourceY += pageHeight;
          currentPage++;
        }
      }
      
      pdf.save('cv-template.pdf');
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      // Fallback: create a simple text-based PDF with multi-page support
      try {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const text = editedCv;
        const lines = pdf.splitTextToSize(text, 180);
        pdf.setFontSize(10);
        
        let yPosition = 20;
        const pageHeight = 280; // A4 height minus margins
        const lineHeight = 5;
        
        for (let i = 0; i < lines.length; i++) {
          if (yPosition + lineHeight > pageHeight) {
            pdf.addPage();
            yPosition = 20;
          }
          pdf.text(lines[i], 15, yPosition);
          yPosition += lineHeight;
        }
        
        pdf.save('cv-template.pdf');
      } catch (fallbackError) {
        console.error('Fallback PDF generation also failed:', fallbackError);
      }
    }
  };

  const handleTextChange = (value: string) => {
    setEditedCv(value);
    if (onCvUpdate) {
      onCvUpdate(value);
    }
  };

  if (isLoading) {
    return (
      <Card className="min-h-[800px] w-full">
        <CardHeader>
          <CardTitle className="text-xl">CV Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-96"
          >
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
              <p className="text-lg text-gray-600">Generating your CV...</p>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  if (!cvTemplate) {
    return (
      <Card className="min-h-[800px] w-full">
        <CardHeader>
          <CardTitle className="text-xl">CV Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-96"
          >
            <div className="text-center text-gray-500">
              <p className="text-lg">Your personalized CV will appear here</p>
              <p className="text-sm mt-2">Fill in the form above and click &quot;Generate CV&quot; to get started</p>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">CV Preview</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDF}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download PDF
                {estimatedPages > 1 && (
                  <span className="ml-1 text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                    {estimatedPages} pages
                  </span>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsChatVisible(!isChatVisible)}
                className="flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                {isChatVisible ? 'Hide Chat' : 'AI Chat'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg p-8 min-h-[700px] max-h-[1200px] overflow-y-auto border border-gray-200"
          >
            <textarea
              ref={textareaRef}
              value={editedCv}
              onChange={(e) => handleTextChange(e.target.value)}
              className="w-full h-full min-h-[600px] text-sm text-gray-800 leading-relaxed font-sans resize-none border-none outline-none bg-transparent cv-pdf-content cv-preview-content focus:outline-none"
              placeholder="Edit your CV here... You can edit directly or use the AI chat for assistance."
            />
            {/* Hidden div for PDF generation */}
            <div 
              ref={cvContentRef}
              className="hidden whitespace-pre-wrap text-sm text-gray-800 leading-relaxed font-sans cv-pdf-content cv-preview-content"
            >
              {editedCv}
            </div>
          </motion.div>
        </CardContent>
      </Card>
      
      {/* Chat Interface */}
      <CVChat
        currentCv={editedCv}
        onCvUpdate={(updatedCv) => {
          setEditedCv(updatedCv);
          if (onCvUpdate) {
            onCvUpdate(updatedCv);
          }
        }}
        isVisible={isChatVisible}
        onToggle={() => setIsChatVisible(!isChatVisible)}
      />
    </motion.div>
  );
}
