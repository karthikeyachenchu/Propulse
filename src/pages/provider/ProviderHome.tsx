import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { mockJobPostings, mockApplicants } from "@/data/mockData";
import { Briefcase, Users, TrendingUp } from "lucide-react";

export default function ProviderHome() {
  const { user } = useAuth();

  const stats = [
    { icon: Briefcase, label: "Active Postings", value: mockJobPostings.filter((j) => j.status === "active").length },
    { icon: Users, label: "Total Applicants", value: mockApplicants.length },
    { icon: TrendingUp, label: "Avg Match Score", value: `${Math.round(mockApplicants.reduce((a, b) => a + b.matchScore, 0) / mockApplicants.length)}%` },
  ];

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Profile ribbon */}
      <div className="bg-card rounded-2xl border border-border p-5 flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xl font-bold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Welcome, {user?.name?.split(" ")[0]}! 👋
          </h2>
          <p className="text-sm text-muted-foreground">Hiring Manager</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-5 text-center">
            <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent applicants */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="text-base font-semibold text-foreground mb-4">Recent Applicants</h3>
        <div className="space-y-3">
          {mockApplicants.map((applicant) => (
            <div key={applicant.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-accent transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-foreground text-sm font-semibold">
                  {applicant.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{applicant.name}</p>
                  <p className="text-xs text-muted-foreground">{applicant.title}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-primary">{applicant.matchScore}%</p>
                <p className="text-xs text-muted-foreground">{applicant.appliedAt}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
