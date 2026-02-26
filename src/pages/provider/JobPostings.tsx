import React from "react";
import { useNavigate } from "react-router-dom";
import { mockJobPostings } from "@/data/mockData";
import { Plus, Users, MapPin } from "lucide-react";

export default function JobPostings() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Job Postings</h1>
        <button
          onClick={() => navigate("/provider/create-job")}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Create New Job
        </button>
      </div>

      <div className="space-y-4">
        {mockJobPostings.map((job) => (
          <div key={job.id} className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-foreground mb-1">{job.title}</h3>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
                  <MapPin className="w-3 h-3" />
                  {job.location} · {job.type}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map((s) => (
                    <span key={s} className="px-2.5 py-1 text-xs font-medium bg-accent text-accent-foreground rounded-lg">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <span className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                  job.status === "active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                }`}>
                  {job.status}
                </span>
                <p className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                  <Users className="w-3 h-3" />
                  {job.applicants} applicants
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
