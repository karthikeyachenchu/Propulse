import React, { useState } from "react";
import { analyzeResume } from "@/services/aiService";
import type { AnalysisResult } from "@/types";
import { Sparkles, CheckCircle, XCircle, Lightbulb, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ResumeAnalyzer() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) return;
    setLoading(true);
    try {
      const data = await analyzeResume(resumeText, jobDescription);
      setResult(data);
    } catch {
      toast({ title: "Error", description: "Analysis failed. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-6">Resume Analyzer</h1>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="bg-card border border-border rounded-2xl p-5">
          <label className="block text-sm font-semibold text-foreground mb-2">Resume</label>
          <textarea
            placeholder="Paste your resume text..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <label className="block text-sm font-semibold text-foreground mb-2">Job Description</label>
          <textarea
            placeholder="Paste the job description..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading || !resumeText.trim() || !jobDescription.trim()}
        className="w-full bg-primary text-primary-foreground rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Analyze Resume
      </button>

      {result && (
        <div className="mt-6 space-y-4 animate-slide-up">
          {/* Score */}
          <div className="bg-card border border-border rounded-2xl p-5 text-center">
            <p className="text-sm text-muted-foreground mb-1">Match Score</p>
            <p className="text-5xl font-bold text-primary">{result.matchScore}%</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
                <CheckCircle className="w-4 h-4 text-success" />
                Strengths
              </h3>
              <ul className="space-y-2">
                {result.strengths.map((s, i) => (
                  <li key={i} className="text-sm text-muted-foreground">• {s}</li>
                ))}
              </ul>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
                <XCircle className="w-4 h-4 text-destructive" />
                Gaps
              </h3>
              <ul className="space-y-2">
                {result.gaps.map((g, i) => (
                  <li key={i} className="text-sm text-muted-foreground">• {g}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
              <Lightbulb className="w-4 h-4 text-warning" />
              Actionable Advice
            </h3>
            <ul className="space-y-2">
              {result.actionableAdvice.map((a, i) => (
                <li key={i} className="text-sm text-muted-foreground">• {a}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
