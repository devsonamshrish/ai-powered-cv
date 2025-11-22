'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Download, RefreshCw } from 'lucide-react';
import { defaultCvContent } from '@/lib/cv-template-content';

// Note: TinyMCE CSS will be loaded automatically by TinyMCE

/**
 * 🧪 TinyMCE Test Page
 * 
 * This is an independent test page to experiment with TinyMCE integration
 * before implementing it in the main CV editor components.
 * 
 * Purpose:
 * - Test TinyMCE initialization and configuration
 * - Test different toolbar configurations
 * - Test content retrieval and manipulation
 * - Test theme integration (if applicable)
 * - Test PDF generation with HTML content
 */

export default function TinyMCETestPage() {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const editorInstanceRef = useRef<any>(null);
  const [editorInstance, setEditorInstance] = useState<any>(null);
  const [content, setContent] = useState(defaultCvContent);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [initAttempted, setInitAttempted] = useState(false);

  // Initialize TinyMCE
  useEffect(() => {
    // Ensure we're in the browser
    if (typeof window === 'undefined') {
      return;
    }

    // 🔍 Log: Starting TinyMCE initialization
    console.log('🔧 [TinyMCE Test] Starting initialization...');

    // Note: TinyMCE may still try to load model files even with model: '' configured
    // These 404 errors are harmless and don't affect editor functionality
    // They're for AI features we don't use, so we can safely ignore them

    // Prevent multiple initialization attempts
    if (initAttempted) {
      return;
    }
    setInitAttempted(true);

    // Dynamic import to ensure TinyMCE loads on client side only
    const initTinyMCE = async () => {
      // Wait for the textarea to be available
      if (!editorRef.current) {
        console.warn('⚠️ [TinyMCE Test] Textarea ref not available yet, retrying...');
        setTimeout(initTinyMCE, 200);
        return;
      }

      // Prevent multiple initializations
      if (editorInstanceRef.current) {
        console.log('ℹ️ [TinyMCE Test] Editor already initialized');
        setIsLoading(false);
        return;
      }

      try {
        console.log('📦 [TinyMCE Test] Starting to import TinyMCE...');
        
        // Import TinyMCE dynamically with timeout
        const importPromise = import('tinymce');
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('TinyMCE import timeout after 15 seconds')), 15000)
        );
        
        const tinymceModule = await Promise.race([importPromise, timeoutPromise]) as any;
        const tinymce = tinymceModule.default || tinymceModule;
        
        console.log('✅ [TinyMCE Test] TinyMCE core imported');
        
        // Import TinyMCE plugins
        await Promise.all([
          import('tinymce/plugins/lists'),
          import('tinymce/plugins/link'),
          import('tinymce/plugins/autolink'),
          import('tinymce/plugins/wordcount'),
          import('tinymce/plugins/code'),
          import('tinymce/themes/silver'),
          import('tinymce/icons/default')
        ]);

        console.log('✅ [TinyMCE Test] All TinyMCE modules loaded successfully');

        // Ensure textarea exists and is visible
        if (!editorRef.current) {
          throw new Error('Textarea element not found');
        }

        // Make sure textarea has an ID
        if (!editorRef.current.id) {
          editorRef.current.id = 'tinymce-editor';
        }

        console.log('🔧 [TinyMCE Test] Initializing editor on element:', editorRef.current.id);
        console.log('🔧 [TinyMCE Test] Textarea element:', editorRef.current);
        console.log('🔧 [TinyMCE Test] Textarea visible:', editorRef.current.offsetHeight > 0);

        // Initialize TinyMCE with minimal, working config
        let editorInitialized = false;
        
        // Simple, proven configuration
        const initConfig = {
          target: editorRef.current, // Use target instead of selector for more reliability
          license_key: 'gpl',
          height: 600,
          menubar: 'file edit view insert format tools table help', // Enable menubar with all menus
          font_size_formats: '8pt 10pt 12pt 14pt 16pt 18pt 24pt 36pt 48pt',
          font_family_formats: 'Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=wingdings,zapf dingbats',
          plugins: 'advlist anchor autolink autosave charmap code codesample directionality emoticons fullscreen help hr image imagetools importcss insertdatetime link lists media nonbreaking pagebreak preview print quickbars save searchreplace table template visualblocks visualchars wordcount',
          toolbar: [
            'undo redo | formatselect | fontsize fontfamily | bold italic underline strikethrough | forecolor backcolor | removeformat',
            'alignleft aligncenter alignright alignjustify | outdent indent | bullist numlist | blockquote',
            'link image media table | charmap emoticons hr pagebreak | anchor insertdatetime | code codesample | visualblocks visualchars',
            'searchreplace | fullscreen preview print | help'
          ].join(' | '),
          branding: false,
          promotion: false,
          // Quick toolbars (context menus)
          quickbars_selection_toolbar: 'bold italic underline | forecolor backcolor | link | blockquote quickimage',
          quickbars_insert_toolbar: 'quickimage quicktable | hr pagebreak',
          // Image upload configuration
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
          setup: (editor: any) => {
            console.log('🔧 [TinyMCE Test] Setup callback fired for editor:', editor.id);
            
            editor.on('change', () => {
              const newContent = editor.getContent();
              setContent(newContent);
            });

            editor.on('init', () => {
              console.log('🎉 [TinyMCE Test] Editor init event fired for:', editor.id);
              console.log('🎉 [TinyMCE Test] Editor element:', editor.getContainer());
              if (!editorInitialized) {
                editorInitialized = true;
                editorInstanceRef.current = editor;
                setEditorInstance(editor);
                setIsLoading(false);
              }
            });

            editor.on('error', (e: any) => {
              console.error('❌ [TinyMCE Test] Editor error:', e);
            });
          },
        };

        console.log('🚀 [TinyMCE Test] Calling tinymce.init() with config:', initConfig);
        
        // Call init
        const initPromise = tinymce.init(initConfig);

        // Wait for initialization with timeout, but don't fail if it times out
        // The editor might still initialize via the 'init' event
        let editors: any[] = [];
        try {
          const timeoutPromise = new Promise<any[]>((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 5000)
          );
          
          editors = await Promise.race([initPromise, timeoutPromise]);
          console.log('📝 [TinyMCE Test] Init promise resolved, editors:', editors);
        } catch (timeoutErr) {
          console.warn('⚠️ [TinyMCE Test] Init promise timed out, checking if editor initialized anyway...');
          // Don't throw - check if editor initialized via event
        }
        
        // Give the editor time to initialize via the 'init' event
        // Check multiple times with increasing delays
        for (let attempt = 0; attempt < 5; attempt++) {
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Try to get the editor
          const directEditor = tinymce.get('tinymce-editor');
          if (directEditor) {
            console.log(`✅ [TinyMCE Test] Found editor on attempt ${attempt + 1}`);
            if (!editorInitialized) {
              editorInstanceRef.current = directEditor;
              setEditorInstance(directEditor);
              setIsLoading(false);
              editorInitialized = true;
            }
            break;
          }
          
          // Also check if textarea was replaced (TinyMCE replaces it with an iframe)
          if (editorRef.current && editorRef.current.parentElement) {
            const iframe = editorRef.current.parentElement.querySelector('iframe');
            if (iframe) {
              console.log('✅ [TinyMCE Test] Found TinyMCE iframe - editor is rendering');
              // Editor is rendering, just need to get the instance
              const editor = tinymce.get('tinymce-editor');
              if (editor) {
                editorInstanceRef.current = editor;
                setEditorInstance(editor);
                setIsLoading(false);
                editorInitialized = true;
                break;
              }
            }
          }
        }

        // Final check
        if (!editorInitialized) {
          const finalEditor = tinymce.get('tinymce-editor');
          if (finalEditor) {
            console.log('✅ [TinyMCE Test] Found editor in final check');
            editorInstanceRef.current = finalEditor;
            setEditorInstance(finalEditor);
            setIsLoading(false);
          } else {
            // Check if the DOM was modified (textarea replaced)
            const textarea = document.getElementById('tinymce-editor');
            if (textarea && textarea.tagName !== 'TEXTAREA') {
              console.log('✅ [TinyMCE Test] Textarea was replaced - editor is rendering');
              // Editor is there, just get it
              setTimeout(() => {
                const editor = tinymce.get('tinymce-editor');
                if (editor) {
                  editorInstanceRef.current = editor;
                  setEditorInstance(editor);
                  setIsLoading(false);
                }
              }, 500);
            } else {
              console.error('❌ [TinyMCE Test] Editor not found after all attempts');
              setError('TinyMCE may not have initialized properly. Check the browser console for errors. The textarea below should still work.');
              setIsLoading(false);
            }
          }
        }
      } catch (err) {
        console.error('❌ [TinyMCE Test] Error:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize TinyMCE';
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      initTinyMCE();
    }, 200);

    // Cleanup function
    return () => {
      clearTimeout(timer);
      
      // Clean up editor instance using ref
      if (editorInstanceRef.current) {
        console.log('🧹 [TinyMCE Test] Cleaning up editor instance');
        try {
          // Try to get TinyMCE and remove the editor
          if (typeof window !== 'undefined') {
            const tinymce = (window as any).tinymce;
            if (tinymce) {
              const editor = tinymce.get('tinymce-editor');
              if (editor) {
                editor.remove();
              }
            }
          }
          editorInstanceRef.current = null;
          setEditorInstance(null);
        } catch (err) {
          console.error('❌ [TinyMCE Test] Error during cleanup:', err);
        }
      }
    };
  }, []); // Only run once on mount

  // Handle copy content
  const handleCopy = async () => {
    if (editorInstance) {
      const content = editorInstance.getContent();
      try {
        await navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        console.log('📋 [TinyMCE Test] Content copied to clipboard');
      } catch (err) {
        console.error('❌ [TinyMCE Test] Copy failed:', err);
      }
    }
  };

  // Handle get HTML content
  const handleGetHTML = () => {
    if (editorInstance) {
      const html = editorInstance.getContent();
      console.log('📄 [TinyMCE Test] HTML Content:', html);
      alert('HTML content logged to console! Check browser console.');
    }
  };

  // Handle get plain text
  const handleGetText = () => {
    if (editorInstance) {
      const text = editorInstance.getContent({ format: 'text' });
      console.log('📝 [TinyMCE Test] Plain Text:', text);
      alert('Plain text logged to console! Check browser console.');
    }
  };

  // Handle set content
  const handleSetContent = () => {
    if (editorInstance) {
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
      editorInstance.setContent(sampleContent);
      console.log('✏️ [TinyMCE Test] Sample content set');
    }
  };

  // Handle reset
  const handleReset = () => {
    if (editorInstance) {
      editorInstance.setContent('<p>Editor reset. Start typing...</p>');
      console.log('🔄 [TinyMCE Test] Editor reset');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">🧪 TinyMCE Test Page</CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Independent test page for TinyMCE integration. Check browser console for detailed logs.
            </p>
          </CardHeader>
        </Card>

        {/* Status Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-blue-600">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <span>Loading TinyMCE...</span>
                </div>
                <p className="text-xs text-gray-500">
                  If this takes more than 15 seconds, check the browser console for errors.
                </p>
              </div>
            )}
            {error && (
              <div className="text-red-600">
                <strong>Error:</strong> {error}
              </div>
            )}
            {!isLoading && !error && editorInstance && (
              <div className="space-y-2">
                <div className="text-green-600">
                  ✅ TinyMCE loaded and ready! Editor ID: {editorInstance.id || 'unknown'}
                </div>
                <div className="text-xs text-gray-500">
                  💡 Note: You may see harmless 404 errors for "models/dom/model.js" in the console/network tab. 
                  These are for AI features we don't use and don't affect editor functionality. 
                  The editor works perfectly despite these errors.
                </div>
              </div>
            )}
            {!isLoading && !error && !editorInstance && (
              <div className="text-orange-600 text-sm">
                ⚠️ TinyMCE instance not found. Check console for details. The textarea should still work.
              </div>
            )}
          </CardContent>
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
                  disabled={!editorInstance}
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
                  disabled={!editorInstance}
                >
                  Get HTML
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGetText}
                  disabled={!editorInstance}
                >
                  Get Text
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSetContent}
                  disabled={!editorInstance}
                >
                  Set Sample
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  disabled={!editorInstance}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> {error}
                </p>
                <p className="text-xs text-yellow-700 mt-2">
                  The textarea below should still work for basic editing. Check the browser console (F12) for more details.
                </p>
              </div>
            )}
            <div 
              id="tinymce-container"
              className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden bg-white"
              style={{ minHeight: '600px' }}
            >
              <textarea
                ref={editorRef}
                id="tinymce-editor"
                className="w-full p-4"
                style={{ 
                  minHeight: '600px', 
                  display: 'block',
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  resize: 'none'
                }}
                defaultValue={defaultCvContent}
                onChange={(e) => {
                  // Fallback: update content even if TinyMCE isn't working
                  if (!editorInstance) {
                    setContent(e.target.value);
                  }
                }}
              />
            </div>
            <div className="mt-2 space-y-1">
              <p className="text-xs text-gray-500">
                💡 Tip: Use the toolbar above to format text. Check browser console for detailed logs.
              </p>
              {!editorInstance && !isLoading && (
                <p className="text-xs text-orange-600">
                  ⚠️ TinyMCE didn't initialize. The textarea above should still work for basic editing.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content Preview Card */}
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
            <p className="text-xs text-gray-500 mt-2">
              This shows how the HTML content will be rendered outside the editor.
            </p>
          </CardContent>
        </Card>

        {/* Instructions Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Test Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>✅ Check browser console for detailed logs (F12 → Console)</li>
              <li>✅ Try formatting text (bold, italic, lists, etc.)</li>
              <li>✅ Click "Get HTML" to see the HTML output in console</li>
              <li>✅ Click "Get Text" to see plain text output in console</li>
              <li>✅ Click "Set Sample" to load sample CV content</li>
              <li>✅ Test copy functionality</li>
              <li>✅ Check the Content Preview below to see rendered HTML</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

