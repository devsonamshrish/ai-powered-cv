'use client';

import { Navbar } from '@/components/layout/navbar';
import { CvBuilderProvider, useCvBuilderState } from '@/context/CvBuilderContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import { StepperHeader } from '@/components/stepper/StepperHeader';
import { motion } from 'framer-motion';

// Import step components
import TemplateSelectionStep from '@/components/steps/TemplateSelectionStep';
import ProfileStep from '@/components/steps/ProfileStep';
import JobDetailsStep from '@/components/steps/JobDetailsStep';
import RefinementStep from '@/components/steps/RefinementStep';

/**
 * The main stepper component that conditionally renders the current step.
 */
const Stepper = () => {
  const { currentStep } = useCvBuilderState();

  return (
        <motion.div
      key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
      <StepperHeader />
      <div className="mt-8">
        {currentStep === 1 && <TemplateSelectionStep />}
        {currentStep === 2 && <ProfileStep />}
        {currentStep === 3 && <JobDetailsStep />}
        {currentStep === 4 && <RefinementStep />}
              </div>
            </motion.div>
  );
};

/**
 * The main page component, wrapping everything in providers.
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="w-full max-w-4xl mx-auto px-6 py-8">
        <ErrorBoundary fallback={<p>Something went wrong. Please refresh and try again.</p>}>
          <CvBuilderProvider>
            <Stepper />
          </CvBuilderProvider>
        </ErrorBoundary>
      </main>
    </div>
  );
}
