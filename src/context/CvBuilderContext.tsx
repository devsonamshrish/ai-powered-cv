'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StructuredCv } from '@/types/cv';

// Define the shape of our global state
export interface CvBuilderState {
    currentStep: number;
    selectedTemplate: 'classic' | 'modern' | 'creative' | null;
    userProfile: {
        profilePictureUrl: string | null;
        parsedCvData: StructuredCv | null;
        manualInput: string;
    };
    jobDetails: {
        jobDescription: string;
        companyUrl: string;
        companyData: any | null; // Data fetched from the URL
    };
    generatedResult: {
        cvContent: StructuredCv | null;
        coverLetterContent: string | null;
        matchScore: number | null;
        suggestedAdditions: string[] | null;
    };
}

// Define the shape of the context value, including state and updater functions
interface ICvBuilderContext extends CvBuilderState {
    setCurrentStep: (step: number) => void;
    goToNextStep: () => void;
    goToPreviousStep: () => void;
    setSelectedTemplate: (template: 'classic' | 'modern' | 'creative') => void;
    updateUserProfile: (updates: Partial<CvBuilderState['userProfile']>) => void;
    updateJobDetails: (updates: Partial<CvBuilderState['jobDetails']>) => void;
    updateGeneratedResult: (updates: Partial<CvBuilderState['generatedResult']>) => void;
    resetState: () => void;
}

const LOCAL_STORAGE_KEY = 'cvBuilderState';

// Create the initial state
const initialState: CvBuilderState = {
    currentStep: 1,
    selectedTemplate: null,
    userProfile: {
        profilePictureUrl: null,
        parsedCvData: null,
        manualInput: '',
    },
    jobDetails: {
        jobDescription: '',
        companyUrl: '',
        companyData: null,
    },
    generatedResult: {
        cvContent: null,
        coverLetterContent: null,
        matchScore: null,
        suggestedAdditions: null,
    },
};

// Create the context
const CvBuilderContext = createContext<ICvBuilderContext | null>(null);

// Create the provider component
export const CvBuilderProvider = ({ children }: { children: ReactNode }) => {
    const [state, setState] = useState<CvBuilderState>(initialState);

    // Subtask 1.1.5: Load state from local storage on initial mount
    useEffect(() => {
        try {
            const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (savedState) {
                setState(JSON.parse(savedState));
            }
        } catch (error) {
            console.error('Failed to load state from local storage', error);
            // If parsing fails, start with a clean slate
            localStorage.removeItem(LOCAL_STORAGE_KEY);
        }
    }, []);

    // Subtask 1.1.6: Save state to local storage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.error('Failed to save state to local storage', error);
        }
    }, [state]);

    // --- Updater Functions ---
    const setCurrentStep = (step: number) => {
        setState(prevState => ({ ...prevState, currentStep: step }));
    };

    const goToNextStep = () => {
        setState(prevState => ({ ...prevState, currentStep: Math.min(prevState.currentStep + 1, 4) }));
    };

    const goToPreviousStep = () => {
        setState(prevState => ({ ...prevState, currentStep: Math.max(prevState.currentStep - 1, 1) }));
    };

    const setSelectedTemplate = (template: 'classic' | 'modern' | 'creative') => {
        setState(prevState => ({ ...prevState, selectedTemplate: template }));
    };

    const updateUserProfile = (updates: Partial<CvBuilderState['userProfile']>) => {
        setState(prevState => ({
            ...prevState,
            userProfile: { ...prevState.userProfile, ...updates },
        }));
    };

    const updateJobDetails = (updates: Partial<CvBuilderState['jobDetails']>) => {
        setState(prevState => ({
            ...prevState,
            jobDetails: { ...prevState.jobDetails, ...updates },
        }));
    };

    const updateGeneratedResult = (updates: Partial<CvBuilderState['generatedResult']>) => {
        setState(prevState => ({
            ...prevState,
            generatedResult: { ...prevState.generatedResult, ...updates },
        }));
    };

    const resetState = () => {
        setState(initialState);
    };

    const contextValue: ICvBuilderContext = {
        ...state,
        setCurrentStep,
        goToNextStep,
        goToPreviousStep,
        setSelectedTemplate,
        updateUserProfile,
        updateJobDetails,
        updateGeneratedResult,
        resetState,
    };

    return (
        <CvBuilderContext.Provider value={contextValue}>
            {children}
        </CvBuilderContext.Provider>
    );
};

// Subtask 1.1.4: Implement the custom hook for easy context consumption
export const useCvBuilderState = () => {
    const context = useContext(CvBuilderContext);
    if (!context) {
        throw new Error('useCvBuilderState must be used within a CvBuilderProvider');
    }
    return context;
};
