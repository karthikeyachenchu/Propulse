import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle } from "lucide-react";

export default function CreateJob() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: "", company: "", location: "", type: "Full-time",
    experience: "", skills: "", description: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Job Created!", description: `"${form.title}" has been posted.` });
    navigate("/provider/job-postings");
  };

  const update = (key: string, val: string) => setForm({ ...form, [key]: val });

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-6">Create Job Posting</h1>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-4">
        {([
          { key: "title", label: "Job Title", placeholder: "e.g. Senior React Developer" },
          { key: "company", label: "Company", placeholder: "Your Company" },
          { key: "location", label: "Location", placeholder: "e.g. Remote, New York, NY" },
          { key: "experience", label: "Experience Required", placeholder: "e.g. 5+ years" },
          { key: "skills", label: "Required Skills", placeholder: "e.g. React, TypeScript, Node.js" },
        ] as const).map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-muted-foreground mb-1.5">{field.label}</label>
            <input
              value={form[field.key]}
              onChange={(e) => update(field.key, e.target.value)}
              placeholder={field.placeholder}
              required
              className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1.5">Job Type</label>
          <select
            value={form.type}
            onChange={(e) => update("type", e.target.value)}
            className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
          >
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
            <option>Internship</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-1.5">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the role, responsibilities, and requirements..."
            rows={6}
            required
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-primary text-primary-foreground rounded-xl py-3 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Post Job
        </button>
      </form>
    </div>
  );
}
