'use client';

import { useState, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, RefreshCw, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { defaultCvContent } from '@/lib/cv-template-content';

/**
 * 🧪 Simple TinyMCE Test Page using Official React Wrapper
 * 
 * This uses the @tinymce/tinymce-react package which handles all the
 * initialization complexity for us.
 */

export default function SimpleTinyMCETestPage() {
  const [content, setContent] = useState(defaultCvContent);
  const [copied, setCopied] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const editorRef = useRef<any>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const handleGetHTML = () => {
    console.log('HTML Content:', content);
    alert('HTML content logged to console! Check browser console.');
  };

  const handleGetText = () => {
    // Strip HTML tags for plain text
    const text = content.replace(/<[^>]*>/g, '');
    console.log('Plain Text:', text);
    alert('Plain text logged to console! Check browser console.');
  };

  const handleSetContent = () => {
    const sampleContent = `
      <h1>Sample CV Content</h1>
      <h2>John Doe</h2>
      <p><strong>Software Engineer</strong></p>
      <h3>Experience</h3>
      <ul>
        <li>5+ years of experience in web development</li>
        <li>Expert in React, TypeScript, and Next.js</li>
        <li>Led multiple successful projects</li>
      </ul>
      <h3>Skills</h3>
      <ul>
        <li>JavaScript, TypeScript</li>
        <li>React, Next.js</li>
        <li>Node.js, Express</li>
      </ul>
    `;
    setContent(sampleContent);
  };

  const handleReset = () => {
    setContent(defaultCvContent);
  };

  const handleExportPDF = async () => {
    if (!editorRef.current) {
      alert('Editor not ready. Please wait a moment and try again.');
      return;
    }

    setIsGeneratingPdf(true);
    
    try {
      // Get the HTML content from TinyMCE - use raw format to preserve all inline styles
      const htmlContent = editorRef.current.getContent({ format: 'raw' });
      
      if (!htmlContent || htmlContent.trim() === '') {
        alert('No content to export. Please add some content first.');
        setIsGeneratingPdf(false);
        return;
      }

      // Create a temporary container for rendering
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.width = '210mm'; // A4 width
      tempContainer.style.backgroundColor = '#ffffff';
      tempContainer.style.color = '#000000';
      tempContainer.style.fontFamily = 'Times New Roman, serif';
      tempContainer.style.fontSize = '12px';
      tempContainer.style.lineHeight = '1.4';
      tempContainer.style.padding = '20px';
      tempContainer.style.whiteSpace = 'normal';
      tempContainer.style.margin = '0';
      tempContainer.style.top = '0';
      
      // Create a wrapper div that preserves all inline styles from TinyMCE
      const contentDiv = document.createElement('div');
      contentDiv.innerHTML = htmlContent;
      contentDiv.style.width = '100%';
      contentDiv.style.color = '#000000';
      contentDiv.style.margin = '0';
      contentDiv.style.padding = '0';
      
      // Add CSS to ensure proper rendering while preserving layout
      // Important: Don't override flexbox or alignment styles
      const style = document.createElement('style');
      style.textContent = `
        /* Base styles - only override what's necessary for PDF */
        body, html {
          margin: 0 !important;
          padding: 0 !important;
        }
        /* Preserve all flexbox layouts */
        div[style*="display: flex"] {
          display: flex !important;
        }
        /* Preserve alignment */
        div[style*="align-items"] {
          align-items: flex-start !important;
        }
        /* Ensure profile picture container has no top spacing */
        div[style*="flex: 0 0 120px"] {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* Ensure text container has no top spacing */
        div[style*="flex: 1"] {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* Ensure h1 has no top spacing */
        h1 {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        /* Text colors for PDF */
        * {
          color: #000000 !important;
        }
        /* Backgrounds */
        * {
          background-color: transparent !important;
        }
        div[style*="background-color: #f0f0f0"] {
          background-color: #f0f0f0 !important;
        }
        /* Images */
        img {
          max-width: 100% !important;
          height: auto !important;
          display: block !important;
        }
        /* Lists */
        ul, ol {
          margin: 5px 0 !important;
          padding-left: 20px !important;
        }
        /* Links */
        a {
          color: #0066cc !important;
        }
      `;
      
      tempContainer.appendChild(style);
      tempContainer.appendChild(contentDiv);
      document.body.appendChild(tempContainer);
      
      // Wait for DOM to be ready, then fix alignment issues
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Directly fix alignment by finding and updating the header flex container
      const headerContainers = contentDiv.querySelectorAll('div[style*="display: flex"]');
      headerContainers.forEach((container: any) => {
        if (container.style.display === 'flex' || container.getAttribute('style')?.includes('display: flex')) {
          // Ensure proper alignment
          container.style.display = 'flex';
          container.style.alignItems = 'flex-start';
          container.style.marginTop = '0';
          container.style.paddingTop = '0';
          
          // Fix profile picture container
          const picContainer = container.querySelector('div[style*="flex: 0 0 120px"]') || 
                              container.querySelector('div[style*="120px"]');
          if (picContainer) {
            (picContainer as HTMLElement).style.marginTop = '0';
            (picContainer as HTMLElement).style.paddingTop = '0';
          }
          
          // Fix text container
          const textContainer = container.querySelector('div[style*="flex: 1"]');
          if (textContainer) {
            (textContainer as HTMLElement).style.marginTop = '0';
            (textContainer as HTMLElement).style.paddingTop = '0';
            
            // Fix h1 inside text container
            const h1 = textContainer.querySelector('h1');
            if (h1) {
              h1.style.marginTop = '0';
              h1.style.paddingTop = '0';
            }
          }
        }
      });
      
      // Wait a bit more for layout to settle
      await new Promise(resolve => setTimeout(resolve, 400));
      
      // Capture as canvas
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
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Handle multi-page PDF
      const totalPages = Math.ceil(imgHeight / pageHeight);
      
      if (totalPages === 1) {
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      } else {
        // Multiple pages
        let currentPage = 1;
        let sourceY = 0;
        
        while (currentPage <= totalPages) {
          if (currentPage > 1) {
            pdf.addPage();
          }
          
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
              0, sourceY * canvas.height / imgHeight,
              canvas.width, pageCanvas.height,
              0, 0,
              pageCanvas.width, pageCanvas.height
            );
            
            const pageImgData = pageCanvas.toDataURL('image/png');
            pdf.addImage(pageImgData, 'PNG', 0, 0, imgWidth, pageContentHeight);
          }
          
          sourceY += pageHeight;
          currentPage++;
        }
      }
      
      // Save PDF
      pdf.save('tinymce-content.pdf');
      
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">🧪 Simple TinyMCE Test (React Wrapper)</CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Using the official @tinymce/tinymce-react wrapper for easier integration.
            </p>
          </CardHeader>
        </Card>

        {/* Editor Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Editor</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy HTML
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGetHTML}
                >
                  Get HTML
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGetText}
                >
                  Get Text
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSetContent}
                >
                  Set Sample
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                  disabled={isGeneratingPdf}
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isGeneratingPdf ? 'Generating...' : 'Export PDF'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden bg-white">
              <Editor
                onInit={(evt, editor) => {
                  editorRef.current = editor;
                }}
                apiKey={process.env.NEXT_PUBLIC_TINYMCE_API_KEY || 'no-api-key'}
                value={content}
                onEditorChange={(newContent) => {
                  console.log('Content changed:', newContent.substring(0, 100));
                  setContent(newContent);
                }}
                init={{
                  // Use API key if provided, otherwise use GPL license for self-hosted
                  ...(process.env.NEXT_PUBLIC_TINYMCE_API_KEY 
                    ? {} 
                    : { license_key: 'gpl' }
                  ),
                  height: 600,
                  menubar: 'file edit view insert format tools table help', // Enable menubar with all menus
                  font_size_formats: '8pt 10pt 12pt 14pt 16pt 18pt 24pt 36pt 48pt',
                  font_family_formats: 'Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=wingdings,zapf dingbats',
                  plugins: [
                    'advlist',        // Advanced list options
                    'anchor',        // Anchor/bookmark links
                    'autolink',      // Auto-convert URLs to links
                    'autosave',      // Auto-save functionality
                    'charmap',       // Special characters
                    'code',          // Source code view
                    'codesample',    // Code samples with syntax highlighting
                    'directionality', // Text direction (LTR/RTL)
                    'emoticons',     // Emoji/emoticons
                    'fullscreen',    // Fullscreen mode
                    'help',          // Help dialog
                    'hr',            // Horizontal rule
                    'image',         // Image insertion
                    'imagetools',    // Image editing tools
                    'importcss',     // Import CSS classes
                    'insertdatetime', // Insert date/time
                    'link',          // Link insertion
                    'lists',         // Lists (bulleted/numbered)
                    'media',         // Media embedding (video/audio)
                    'nonbreaking',   // Non-breaking space
                    'pagebreak',     // Page break
                    'preview',       // Preview content
                    'print',         // Print
                    'quickbars',     // Quick toolbars
                    'save',          // Save button
                    'searchreplace', // Find and replace
                    'table',         // Table insertion/editing
                    'template',      // Content templates
                    'visualblocks',  // Show block boundaries
                    'visualchars',   // Show invisible characters
                    'wordcount'      // Word count
                  ],
                  toolbar: [
                    'undo redo | formatselect | fontsize | fontfamily | bold italic underline strikethrough | forecolor backcolor | removeformat',
                    'alignleft aligncenter alignright alignjustify | outdent indent | bullist numlist | blockquote',
                    'link image media table | charmap emoticons hr pagebreak | anchor insertdatetime | code codesample | visualblocks visualchars',
                    'searchreplace | fullscreen preview print | help'
                  ].join(' | '),
                  content_style: `
                    body {
                      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                      font-size: 14px;
                      line-height: 1.6;
                      color: #333;
                      padding: 20px;
                    }
                  `,
                  branding: false,
                  promotion: false,
                  // Quick toolbars (context menus)
                  quickbars_selection_toolbar: 'bold italic underline | forecolor backcolor | link | blockquote quickimage',
                  quickbars_insert_toolbar: 'quickimage quicktable | hr pagebreak',
                  // Image upload configuration
                  images_upload_handler: async (blobInfo: any, progress: (percent: number) => void) => {
                    // Convert blob to base64 for demo purposes
                    // In production, you'd upload to a server
                    return new Promise((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onload = () => {
                        const base64 = reader.result as string;
                        resolve(base64);
                      };
                      reader.onerror = () => {
                        reject('Image upload failed');
                      };
                      reader.readAsDataURL(blobInfo.blob());
                    });
                  },
                  // Alternative: file picker for selecting images
                  file_picker_types: 'image',
                  file_picker_callback: (callback: any, value: any, meta: any) => {
                    if (meta.filetype === 'image') {
                      const input = document.createElement('input');
                      input.setAttribute('type', 'file');
                      input.setAttribute('accept', 'image/*');
                      input.onchange = (e: any) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            callback(reader.result as string, {
                              alt: file.name,
                              title: file.name
                            });
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }
                  },
                }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              💡 This uses the official React wrapper which handles initialization automatically.
            </p>
          </CardContent>
        </Card>

        {/* Content Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Content Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg max-h-96 overflow-y-auto">
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

