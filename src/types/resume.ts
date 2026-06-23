// This file defines the TypeScript Interfaces (shapes of our data) that we'll use in the application.
// In TypeScript, interfaces help ensure that different parts of our app agree on what fields
// and types are present in our objects, preventing bugs (like typos in property names).

export interface ExperienceItem {
  role: string;       // Job title (e.g., "Software Engineer")
  company: string;    // Company name (e.g., "Tech Corp")
  duration: string;   // Dates worked (e.g., "2023 - Present")
  description: string;// Short description of what they did
}

export interface ResumeData {
  candidateName: string; // The candidate's name parsed from the resume
  email: string;         // Contact email
  phone: string;         // Contact phone number
  summary: string;       // A professional summary of the candidate
  skills: string[];      // List of skills found on the resume (e.g., ["React", "TypeScript"])
  atsScore: number;      // An overall score out of 100 representing ATS match
  
  // These fields help show detailed analysis
  matchedSkills: string[];  // Skills that matched the target job profile
  missingSkills: string[];  // Skills that are missing but highly recommended
  feedback: string[];       // General structural and styling advice (bullet points)
  recommendations: string[];// Specific actionable items to improve the score
  
  experience: ExperienceItem[]; // An array of past experiences
  
  // Dynamic sub-scores for recruiter widgets
  skillsScore: number;
  keywordScore: number;
  formattingScore: number;
}
