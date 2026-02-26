import React, { useState } from "react";
import { generateCoverLetter } from "@/services/aiService";
import { Mail, Copy, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CoverLetter() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) return;
    setLoading(true);
    try {
      const text = await generateCoverLetter(resumeText, jobDescription);
      setResult(text);
    } catch {
      toast({ title: "Error", description: "Failed to generate cover letter.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-6">Cover Letter AI</h1>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div className="bg-card border border-border rounded-2xl p-5">
          <label className="block text-sm font-semibold text-foreground mb-2">Your Resume</label>
          <textarea
            placeholder="Paste your resume..."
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
        onClick={handleGenerate}
        disabled={loading || !resumeText.trim() || !jobDescription.trim()}
        className="w-full bg-primary text-primary-foreground rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
        Generate Cover Letter
      </button>

      {result && (
        <div className="mt-6 bg-card border border-border rounded-2xl p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">Your Cover Letter</h3>
            <button
              onClick={() => { navigator.clipboard.writeText(result); toast({ title: "Copied!" }); }}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
          </div>
          <pre className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{result}</pre>
        </div>
      )}
    </div>
  );
}
