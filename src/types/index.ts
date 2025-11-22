export interface CVData {
  skills: string;
  jobDescription: string;
  companyGoals: string;
  companyMode: 'manual' | 'link';
  companyLink?: string;
  template?: string;
}

export interface SkillSuggestions {
  quickLearning: string[];
  intermediate: string[];
  extreme: string[];
}

export interface CVResponse {
  cvTemplate: string;
  skillConfirmationRequired: string[];
  skillSuggestions: SkillSuggestions;
  missingSkills: string[];
  coverLetter: string;
  matchingScore: number;
  matchingReason: string;
}

export interface CompanyInfo {
  name: string;
  mission: string;
  goals: string;
  values: string[];
}

export type Theme = 'light' | 'dark' | 'system';

export interface FormState {
  skills: string;
  jobDescription: string;
  companyGoals: string;
  companyMode: 'manual' | 'link';
  companyLink: string;
  isLoading: boolean;
  error: string | null;
}

export interface JobCompatibilityData {
  userSkills: string;
  jobTitle: string;
  jobDescription: string;
  companyName: string;
  jobTags: string;
}

export interface JobCompatibilityResult {
  score: number;
  matchingSkills: string[];
  missingSkills: string[];
  reason: string;
}

export interface SkillConfirmation {
  skill: string;
  confirmed: boolean | null; // null = not answered, true = confirmed, false = denied
}

export interface SkillConfirmationState {
  confirmations: SkillConfirmation[];
  isComplete: boolean;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string[];
  skills: string[];
  employmentType: string;
  jobType: string;
  remote: boolean;
  salary: string | null;
  postedDate: string;
  applyUrl: string;
  companyLogo: string;
  jobHighlights: Record<string, string | string[]>;
}

export interface JobSearchParams {
  query: string;
  page?: string;
  numPages?: string;
  datePosted?: 'all' | 'today' | '3days' | 'week' | 'month';
  location?: string;
  employmentType?: string;
  jobType?: string;
  remote?: boolean;
}

export interface JobSearchResponse {
  jobs: JobListing[];
  totalJobs: number;
  hasMore: boolean;
  subscriptionRequired?: boolean;
  rateLimitExceeded?: boolean;
  message?: string;
}
