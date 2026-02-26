export type UserRole = "seeker" | "provider";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  title?: string;
  company?: string;
  bio?: string;
  skills?: string[];
  experience?: string;
  location?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  skills: string[];
  description: string;
  postedAt: string;
  salary?: string;
}

export interface JobPosting extends Job {
  providerId: string;
  applicants: number;
  status: "active" | "closed" | "draft";
  screeningQuestions?: string[];
}

export interface TrackedJob {
  id: string;
  jobId: string;
  title: string;
  company: string;
  status: "wishlist" | "applied" | "interview" | "offer" | "rejected";
  appliedAt?: string;
  notes?: string;
}

export interface Applicant {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  title: string;
  matchScore: number;
  resumeText: string;
  appliedAt: string;
  skills: string[];
}

export interface AnalysisResult {
  matchScore: number;
  strengths: string[];
  gaps: string[];
  actionableAdvice: string[];
  resumeSuggestions: string[];
}

export interface LearningTopic {
  topic: string;
  reasoning: string;
  resources: { title: string; url: string; type: string }[];
}

export interface LearningPlan {
  learningTopics: LearningTopic[];
}

export interface ResumeDetails {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  experience: string;
  education: string;
  skills: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export interface Post {
  id: string;
  author: string;
  authorTitle: string;
  authorAvatar?: string;
  content: string;
  likes: number;
  comments: number;
  shares: number;
  postedAt: string;
  liked?: boolean;
  tags?: string[];
  image?: string;
  bookmarked?: boolean;
}
