// src/types/api.ts
import { StructuredCv } from './cv';

/**
 * Defines the shape of the request body for the main AI document generation API.
 */
export interface GenerateDocumentsRequest {
    templateId: 'classic' | 'modern' | 'creative';
    userProfile: {
        parsedCvData: StructuredCv | null;
        manualInput: string;
    };
    jobDetails: {
        jobDescription: string;
        companyUrl: string;
    };
}

/**
 * Defines the shape of the successful response from the document generation API.
 */
export interface GenerateDocumentsResponse {
    cvContent: StructuredCv;
    coverLetterContent: string;
    matchScore: number;
    suggestedAdditions: string[];
}

/**
 * Defines the shape of the request for the lightweight refinement chat API.
 */
export interface RefineContentRequest {
    currentCvContent: StructuredCv;
    currentCoverLetterContent: string;
    userInstruction: string;
}

/**
 * Defines the shape of the successful response from the refinement chat API.
 */
export interface RefineContentResponse {
    updatedCvContent: StructuredCv;
    updatedCoverLetterContent: string;
}

