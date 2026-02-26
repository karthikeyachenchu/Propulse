import { supabase } from "@/integrations/supabase/client";
import type { AnalysisResult, LearningPlan, ChatMessage } from "@/types";

async function callAI(functionName: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke(functionName, {
    body,
  });
  if (error) throw new Error(error.message || "AI request failed");
  return data;
}

export async function analyzeResume(resumeText: string, jobDescriptionText: string): Promise<AnalysisResult> {
  return callAI("ai-analyze-resume", { resumeText, jobDescriptionText });
}

export async function generateCoverLetter(resumeText: string, jobDescriptionText: string, tone?: string): Promise<string> {
  const data = await callAI("ai-cover-letter", { resumeText, jobDescriptionText, tone });
  return data.text;
}

export async function generateResumeFromDetails(details: Record<string, string>): Promise<string> {
  const data = await callAI("ai-resume-builder", { action: "create", details });
  return data.text;
}

export async function formatResume(resumeText: string): Promise<string> {
  const data = await callAI("ai-resume-builder", { action: "format", resumeText });
  return data.text;
}

export async function generateLearningPlan(jobTitle: string, skills: string): Promise<LearningPlan> {
  return callAI("ai-learning-plan", { jobTitle, skills });
}

export async function chat(messages: ChatMessage[], systemInstruction: string): Promise<string> {
  const data = await callAI("ai-chat", { messages, systemInstruction });
  return data.text;
}

export interface ApplicationResult {
  success: boolean;
  message: string;
  applicationId?: string;
}

export async function applyForJob(jobId: string, userId?: string): Promise<ApplicationResult> {
  // Simulate API call with a delay
  await new Promise((resolve) => setTimeout(resolve, 1500));
  
  // Simulate success/failure (90% success rate for demo)
  const isSuccess = Math.random() > 0.1;
  
  if (isSuccess) {
    return {
      success: true,
      message: "Your application has been submitted successfully!",
      applicationId: `APP-${Date.now()}`,
    };
  } else {
    throw new Error("Unable to submit application. Please try again later.");
  }
}
