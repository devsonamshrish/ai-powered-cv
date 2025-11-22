'use client';

import { useCvBuilderState } from '@/context/CvBuilderContext';
import { StepNavigation } from '../stepper/StepNavigation';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const JobDetailsStep = () => {
    const { jobDetails, updateJobDetails, goToNextStep } = useCvBuilderState();

    const handleNext = () => {
        // This is where we will trigger the main AI generation in Task 3.1.
        // For now, it just navigates to the next step.
        console.log('Triggering AI Generation with:', jobDetails);
        goToNextStep();
    };

    const isNextDisabled = !jobDetails.jobDescription.trim() || !jobDetails.companyUrl.trim();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Define Your Target</CardTitle>
                <p className="text-gray-600 mt-2">
                    Provide the job description and company information so our AI can tailor your documents perfectly.
                </p>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <label htmlFor="jobDescription" className="block text-lg font-medium text-gray-800 mb-2">
                        Job Description
                    </label>
                    <Textarea
                        id="jobDescription"
                        value={jobDetails.jobDescription}
                        onChange={(e) => updateJobDetails({ jobDescription: e.target.value })}
                        placeholder="Paste the full job description here..."
                        className="min-h-[200px]"
                    />
                </div>
                <div>
                    <label htmlFor="companyUrl" className="block text-lg font-medium text-gray-800 mb-2">
                        Company URL
                    </label>
                    <Input
                        id="companyUrl"
                        type="url"
                        value={jobDetails.companyUrl}
                        onChange={(e) => updateJobDetails({ companyUrl: e.target.value })}
                        placeholder="e.g., https://www.google.com or https://www.linkedin.com/company/google"
                    />
                </div>

                <StepNavigation onNext={handleNext} disableNext={isNextDisabled} />
            </CardContent>
        </Card>
    );
};

export default JobDetailsStep;
