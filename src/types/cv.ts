// src/types/cv.ts

/**
 * Represents the structured data of a CV.
 * The AI's primary goal is to populate this JSON object.
 */
export interface StructuredCv {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    website?: string;
  };
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  skills: string[];
  // Optional sections that the AI can add if relevant data is found.
  certifications?: CvCertification[];
  publications?: CvPublication[];
}

export interface CvExperience {
  role: string;
  company: string;
  dates: string;
  location: string;
  achievements: string[];
}

export interface CvEducation {
  degree: string;
  institution: string;
  dates: string;
  location: string;
}

export interface CvCertification {
  name: string;
  issuer: string;
  date: string;
}

export interface CvPublication {
  title: string;
  journal: string;
  date: string;
  url?: string;
}

