import React, { useState } from "react";
import { mockJobPostings, mockApplicants } from "@/data/mockData";
import { Users, X, CheckCircle } from "lucide-react";

export default function Requests() {
  const [selectedJob, setSelectedJob] = useState(mockJobPostings[0]?.id || "");
  const [viewingResume, setViewingResume] = useState<string | null>(null);

  const selectedApplicant = mockApplicants.find((a) => a.id === viewingResume);

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-6">Requests</h1>

      {/* Job selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-muted-foreground mb-1.5">Select Job Posting</label>
        <select
          value={selectedJob}
          onChange={(e) => setSelectedJob(e.target.value)}
          className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        >
          {mockJobPostings.map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>
      </div>

      {/* Applicants */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="flex items-center gap-2 text-base font-semibold text-foreground mb-4">
          <Users className="w-4 h-4" />
          Applied Candidates
        </h3>
        <div className="space-y-3">
          {mockApplicants.map((applicant) => (
            <div
              key={applicant.id}
              onClick={() => setViewingResume(applicant.id)}
              className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-accent transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-foreground text-sm font-semibold">
                  {applicant.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{applicant.name}</p>
                  <p className="text-xs text-muted-foreground">{applicant.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex flex-wrap gap-1">
                  {applicant.skills.slice(0, 2).map((s) => (
                    <span key={s} className="px-2 py-0.5 text-xs bg-accent text-accent-foreground rounded-md">{s}</span>
                  ))}
                </div>
                <span className="text-sm font-semibold text-primary">{applicant.matchScore}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resume Modal */}
      {selectedApplicant && (
        <div className="fixed inset-0 bg-foreground/20 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">{selectedApplicant.name}</h2>
              <button onClick={() => setViewingResume(null)} className="p-1 rounded hover:bg-accent">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-success" />
                <span className="text-sm text-muted-foreground">Verified Profile</span>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Title</p>
                <p className="text-sm text-muted-foreground">{selectedApplicant.title}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Match Score</p>
                <p className="text-2xl font-bold text-primary">{selectedApplicant.matchScore}%</p>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedApplicant.skills.map((s) => (
                    <span key={s} className="px-2.5 py-1 text-xs bg-accent text-accent-foreground rounded-lg">{s}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Resume</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedApplicant.resumeText}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
