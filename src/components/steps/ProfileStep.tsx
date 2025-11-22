'use client';

import { ChangeEvent, useState, useEffect } from 'react';
import { useCvBuilderState } from '@/context/CvBuilderContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { StepNavigation } from '../stepper/StepNavigation';
import { Upload, FileText, User, Loader2, AlertCircle } from 'lucide-react';

export const ProfileStep = () => {
    const { userProfile, updateUserProfile, goToNextStep } = useCvBuilderState();
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [pdfjs, setPdfjs] = useState<any>(null); // Use state to hold the module

    // useEffect to load the library and configure the worker on the client
    useEffect(() => {
        // Dynamically import pdfjs-dist only on the client side
        import('pdfjs-dist').then(pdfjsModule => {
            pdfjsModule.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsModule.version}/build/pdf.worker.mjs`;
            setPdfjs(pdfjsModule); // Store the loaded module in state
        });
    }, []);

    const handlePictureUpload = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const pictureUrl = URL.createObjectURL(file);
            updateUserProfile({ pictureUrl });
        }
    };

    const removeProfilePicture = () => {
        updateUserProfile({ pictureUrl: '' });
    };

    const handleCvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        setIsUploading(true);
        setUploadError(null);

        try {
            if (!pdfjs) {
                throw new Error('PDF processing library not yet loaded. Please try again in a moment.');
            }
            // 1. Parse PDF on the client-side
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjs.getDocument(arrayBuffer);
            const pdf = await loadingTask.promise;

            let rawText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
                rawText += pageText + '\n';
            }

            // 2. Send extracted text to the new API endpoint
            const response = await fetch('/api/structure-cv-text', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rawText, fileName: file.name }),
            });

            if (!response.ok) {
                throw new Error('Failed to structure CV text on the server.');
            }

            const result = await response.json();

            // 3. Update state with the parsed data
            updateUserProfile({
                cvFileName: result.fileName,
                parsedCvData: result.parsedData,
            });

        } catch (error) {
            console.error('Error processing CV:', error);
            setUploadError('Failed to parse CV. Please try another file or enter details manually.');
        } finally {
            setIsUploading(false);
        }
    };

    const removeCv = () => {
        updateUserProfile({ cvFileName: null, parsedCvData: null });
    };

    const handleManualInputChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        updateUserProfile({ manualInput: e.target.value });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-3xl font-bold">Build Your Professional Profile</CardTitle>
                <p className="text-gray-600 pt-2">
                    Upload your existing CV to get started, and add any other details manually.
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <label className="font-medium">Profile Picture (Optional)</label>
                    <div className="flex items-center gap-4">
                        {userProfile.pictureUrl ? (
                            <div className="relative">
                                <img src={userProfile.pictureUrl} alt="Profile" className="w-20 h-20 rounded-full object-cover" />
                                <Button onClick={removeProfilePicture} size="sm" variant="destructive" className="absolute -top-2 -right-2 rounded-full h-7 w-7 p-0">&times;</Button>
                            </div>
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                                <User className="w-10 h-10 text-gray-400" />
                            </div>
                        )}
                        <Button asChild variant="outline" className="cursor-pointer">
                            <label htmlFor="picture-upload">
                                <Upload className="w-4 h-4 mr-2" />
                                Upload Image
                            </label>
                        </Button>
                        <input type="file" id="picture-upload" accept="image/*" className="sr-only" onChange={handlePictureUpload} />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="font-medium">Upload Existing CV</label>
                    <p className="text-sm text-gray-500">
                        We'll parse your CV to pre-fill your information. This is stored privately and never shown publicly.
                    </p>
                    {userProfile.cvFileName ? (
                        <div className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded-md">
                            <div className="flex items-center gap-2">
                                <FileText className="w-5 h-5 text-green-600" />
                                <span className="font-medium text-green-800">{userProfile.cvFileName}</span>
                            </div>
                            <Button onClick={removeCv} size="sm" variant="ghost" className="text-red-600 hover:bg-red-50">Remove</Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Button asChild variant="outline" className="cursor-pointer" disabled={isUploading}>
                                <label htmlFor="cv-upload">
                                    {isUploading ? (
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                        <Upload className="w-4 h-4 mr-2" />
                                    )}
                                    {isUploading ? 'Parsing...' : 'Upload PDF'}
                                </label>
                            </Button>
                            <input type="file" id="cv-upload" accept=".pdf" className="sr-only" onChange={handleCvUpload} disabled={isUploading} />
                        </div>
                    )}
                    {uploadError && (
                        <div className="flex items-center gap-2 text-red-600">
                            <AlertCircle className="w-5 h-5" />
                            <span>{uploadError}</span>
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    <label htmlFor="manual-input" className="font-medium">Add or Correct Information</label>
                    <Textarea
                        value={userProfile.manualInput}
                        onChange={handleManualInputChange}
                        placeholder="Got more to add? New projects, skills, or that summer you worked as a mascot? Drop it all here. Don't worry about grammar or spelling—our AI will make it sound brilliant!"
                        className="min-h-[150px] mt-4"
                    />
                </div>
            </CardContent>
            <StepNavigation onNext={goToNextStep} />
        </Card>
    );
};

export default ProfileStep;
