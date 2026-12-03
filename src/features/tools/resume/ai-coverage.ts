import type { AiCoverage } from "@/features/tools/ai-kit/coverage";

/** AI coverage for the resume tools (merged into AI_COVERAGE). */
export const resumeAiCoverage: Record<string, AiCoverage> = {
  "resume-maker": {
    ai: [
      "Write or improve your summary from your experience",
      "Rewrite bullet points with impact and numbers (situation, action, result), applied role by role",
      "Tailor the resume to a pasted job description: summary, bullet edits and skills, each applied on click",
      "Find keywords from a job description that your resume is missing",
      "Draft a cover letter from your resume and the job",
      "Translate the resume while keeping names, contact details and dates",
    ],
  },
};
