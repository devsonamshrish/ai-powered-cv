'use client';

import { useCvBuilderState } from '@/context/CvBuilderContext';
import { CheckCircle } from 'lucide-react';

const steps = [
    { id: 1, name: 'Style' },
    { id: 2, name: 'Profile' },
    { id: 3, name: 'Target' },
    { id: 4, name: 'Refine' },
];

export const StepperHeader = () => {
    const { currentStep } = useCvBuilderState();

    return (
        <nav aria-label="Progress">
            <ol role="list" className="flex items-center">
                {steps.map((step, stepIdx) => (
                    <li key={step.name} className="relative flex-1">
                        {step.id < currentStep ? (
                            // Completed Step
                            <div className="flex items-center">
                                <span className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full">
                                    <CheckCircle className="w-5 h-5 text-white" aria-hidden="true" />
                                </span>
                                <span className="ml-2 text-sm font-medium text-gray-900">{step.name}</span>
                            </div>
                        ) : step.id === currentStep ? (
                            // Current Step
                            <div className="flex items-center" aria-current="step">
                                <span className="flex items-center justify-center w-8 h-8 border-2 border-blue-600 rounded-full">
                                    <span className="text-blue-600">{step.id}</span>
                                </span>
                                <span className="ml-2 text-sm font-medium text-blue-600">{step.name}</span>
                            </div>
                        ) : (
                            // Upcoming Step
                            <div className="flex items-center">
                                <span className="flex items-center justify-center w-8 h-8 border-2 border-gray-300 rounded-full">
                                    <span className="text-gray-500">{step.id}</span>
                                </span>
                                <span className="ml-2 text-sm font-medium text-gray-500">{step.name}</span>
                            </div>
                        )}

                        {/* Connector line */}
                        {stepIdx !== steps.length - 1 ? (
                            <div
                                className={`absolute top-4 left-4 -ml-px mt-0.5 h-0.5 w-full ${step.id < currentStep ? 'bg-blue-600' : 'bg-gray-300'
                                    }`}
                                aria-hidden="true"
                            />
                        ) : null}
                    </li>
                ))}
            </ol>
        </nav>
    );
};
