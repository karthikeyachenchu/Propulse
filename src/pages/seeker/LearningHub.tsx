import React, { useState } from "react";
import { generateLearningPlan } from "@/services/aiService";
import type { LearningPlan } from "@/types";
import { BookOpen, ExternalLink, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function LearningHub() {
  const { user } = useAuth();
  const [jobTitle, setJobTitle] = useState(user?.title || "");
  const [skills, setSkills] = useState(user?.skills?.join(", ") || "");
  const [plan, setPlan] = useState<LearningPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!jobTitle.trim() || !skills.trim()) return;
    setLoading(true);
    try {
      const data = await generateLearningPlan(jobTitle, skills);
      setPlan(data);
    } catch {
      toast({ title: "Error", description: "Failed to generate learning plan.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-6">Learning Hub</h1>

      <div className="bg-card border border-border rounded-2xl p-5 mb-6">
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Target Job Title</label>
            <input
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Your Current Skills</label>
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. React, TypeScript, CSS"
              className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-primary text-primary-foreground rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
          Generate Learning Plan
        </button>
      </div>

      {plan && (
        <div className="space-y-4 animate-slide-up">
          {plan.learningTopics.map((topic, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-5">
              <h3 className="text-base font-semibold text-foreground mb-1">{topic.topic}</h3>
              <p className="text-sm text-muted-foreground mb-3">{topic.reasoning}</p>
              <div className="space-y-2">
                {topic.resources.map((r, j) => (
                  <a
                    key={j}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {r.title}
                    <span className="text-xs text-muted-foreground">({r.type})</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
