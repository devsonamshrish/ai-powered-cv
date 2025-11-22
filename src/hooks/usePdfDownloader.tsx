'use client';

import { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { createRoot } from 'react-dom/client';

import { StructuredCv } from '@/types/cv';
import { ClassicTemplate } from '@/components/templates/ClassicTemplate';
import { ModernTemplate } from '@/components/templates/ModernTemplate';
import { CreativeTemplate } from '@/components/templates/CreativeTemplate';

interface DownloadParams {
    cvData: StructuredCv;
    templateId: 'classic' | 'modern' | 'creative';
    profilePictureUrl: string | null;
}

export const usePdfDownloader = () => {
    const [isGenerating, setIsGenerating] = useState(false);

    const generateAndDownloadPdf = async ({ cvData, templateId, profilePictureUrl }: DownloadParams) => {
        setIsGenerating(true);

        // 1. Create a temporary container for off-screen rendering
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        document.body.appendChild(container);

        // 2. Select the correct template component
        let TemplateComponent;
        switch (templateId) {
            case 'modern':
                TemplateComponent = ModernTemplate;
                break;
            case 'creative':
                TemplateComponent = CreativeTemplate;
                break;
            default:
                TemplateComponent = ClassicTemplate;
        }

        // 3. Render the component into the off-screen container
        const root = createRoot(container);
        root.render(<TemplateComponent cvData={ cvData } profilePictureUrl = { profilePictureUrl } />);

        // Give the component a moment to render completely
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
            // 4. Use html2canvas to capture the rendered component
            const canvas = await html2canvas(container.children[0] as HTMLElement, {
                scale: 2, // Higher scale for better quality
                useCORS: true,
            });

            const imgData = canvas.toDataURL('image/png');

            // 5. Use jsPDF to create and download the PDF
            // A4 dimensions in mm: 210 x 297
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${cvData.personalInfo.name.replace(' ', '_')}_CV.pdf`);

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Sorry, there was an error generating the PDF. Please try again.');
        } finally {
            // 6. Clean up the temporary container
            root.unmount();
            document.body.removeChild(container);
            setIsGenerating(false);
        }
    };

    return { isGenerating, generateAndDownloadPdf };
};
