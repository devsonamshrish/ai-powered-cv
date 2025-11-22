'use client';

import { useEffect, useState } from 'react';
import { useCvBuilderState } from '@/context/CvBuilderContext';
import { StepNavigation } from '../stepper/StepNavigation';
import { GeneratingLoader } from '../stepper/GeneratingLoader';
import { GenerateDocumentsRequest, GenerateDocumentsResponse } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { RefinementChat } from './RefinementChat';
import { Lightbulb, FileJson2 } from 'lucide-react';
import { usePdfDownloader } from '@/hooks/usePdfDownloader';
import { motion } from 'framer-motion';

const RefinementStep = () => {
    const { isGenerating, generateAndDownloadPdf } = usePdfDownloader();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const {
        generatedResult,
        updateGeneratedResult,
        userProfile,
        jobDetails,
        selectedTemplate
    } = useCvBuilderState();

    useEffect(() => {
        const generateDocuments = async () => {
            if (generatedResult.cvContent) {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            setError(null);
            try {
                const requestBody: GenerateDocumentsRequest = {
                    userProfile,
                    jobDetails,
                    templateId: selectedTemplate || 'classic',
                };
                const response = await fetch('/api/generate-documents', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestBody),
                });
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.details || 'Failed to generate documents.');
                }
                const data: GenerateDocumentsResponse = await response.json();
                updateGeneratedResult(data);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
                setError(errorMessage);
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        generateDocuments();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleDownload = () => {
        if (generatedResult.cvContent && selectedTemplate) {
            generateAndDownloadPdf({
                cvData: generatedResult.cvContent,
                profilePictureUrl: userProfile.profilePictureUrl,
                templateId: selectedTemplate,
            });
        } else {
            alert("Something went wrong, CV data or template is missing.");
        }
    };

    if (isLoading) {
        return <GeneratingLoader />;
    }

    if (error) {
        return (
            <div className="text-center p-8">
                <h2 className="text-xl font-semibold text-red-600">Generation Failed</h2>
                <p className="mt-2 text-gray-600">{error}</p>
                <Button onClick={() => window.location.reload()} className="mt-4">
                    Try Again
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold">Your AI-Generated Drafts</h2>
                <p className="text-gray-600 mt-2">Review your documents and use the AI assistant to make refinements.</p>
            </div>

            <motion.div
                className="space-y-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Card>
                    <CardHeader>
                        <CardTitle>CV Match Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-5xl font-bold text-blue-600 text-center p-4">
                            {generatedResult.matchScore}%
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Cover Letter</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Textarea
                                    value={generatedResult.coverLetterContent || ''}
                                    onChange={(e) => updateGeneratedResult({ coverLetterContent: e.target.value })}
                                    className="min-h-[300px]"
                                />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-yellow-500" /> AI-Suggested Additions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-600 mb-3">Consider adding these to your profile via the chat assistant if you have experience with them:</p>
                                <ul className="list-disc list-inside space-y-1">
                                    {generatedResult.suggestedAdditions?.map(item => <li key={item}>{item}</li>)}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="space-y-8">
                        <RefinementChat />
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><FileJson2 className="w-5 h-5" /> Structured CV Data</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-600 mb-3">This is the structured data the AI generated. Use the chat to make changes.</p>
                                <div className="bg-gray-100 p-4 rounded text-sm overflow-auto h-[268px] border">
                                    <pre>{JSON.stringify(generatedResult.cvContent, null, 2)}</pre>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </motion.div>
            <StepNavigation onNext={handleDownload} disableNext={isGenerating} />
        </div>
    );
};

export default RefinementStep;
