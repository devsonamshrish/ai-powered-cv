'use client';

import { useCvBuilderState } from '@/context/CvBuilderContext';
import { Button } from '@/components/ui/button';

interface StepNavigationProps {
    onNext?: () => void;
    disableNext?: boolean;
}

export const StepNavigation = ({ onNext, disableNext = false }: StepNavigationProps) => {
    const { currentStep, goToNextStep, goToPreviousStep } = useCvBuilderState();

    const handleNextClick = () => {
        if (onNext) {
            onNext();
        } else {
            goToNextStep();
        }
    };

    return (
        <div className="flex justify-between mt-8 pt-6 border-t">
            {currentStep > 1 ? (
                <Button variant="outline" onClick={goToPreviousStep}>
                    Back
                </Button>
            ) : (
                // Placeholder to keep the "Next" button on the right
                <div></div>
            )}

            {currentStep < 4 ? (
                <Button onClick={handleNextClick} disabled={disableNext}>
                    Next
                </Button>
            ) : (
                <Button onClick={handleNextClick} disabled={disableNext}>
                    Download PDF
                </Button>
            )}
        </div>
    );
};
