import React, { useState, useMemo } from "react";
import { mockJobs } from "@/data/mockData";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  DollarSign,
  SlidersHorizontal,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Building2,
  ChevronDown,
  ChevronUp,
  X,
  Sparkles,
  TrendingUp,
  Users,
  Star,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { applyForJob } from "@/services/aiService";
import type { Job } from "@/types";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const EXPERIENCE_LEVELS = ["Entry Level", "1-2 years", "3+ years", "4+ years", "5+ years", "Senior"];
const LOCATIONS = ["Remote", "Hybrid", "On-site"];

export default function FindJobs() {
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(true);
  const [filterType, setFilterType] = useState<string[]>([]);
  const [filterExperience, setFilterExperience] = useState<string[]>([]);
  const [filterLocation, setFilterLocation] = useState<string[]>([]);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const { toast } = useToast();

  const filtered = useMemo(() => {
    return mockJobs.filter((j) => {
      const matchesSearch =
        !search ||
        j.title.toLowerCase().includes(search.toLowerCase()) ||
        j.company.toLowerCase().includes(search.toLowerCase()) ||
        j.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));

      const matchesType = filterType.length === 0 || filterType.includes(j.type);
      const matchesExperience = filterExperience.length === 0 || filterExperience.includes(j.experience);
      const matchesLocation =
        filterLocation.length === 0 ||
        filterLocation.some((loc) => j.location.toLowerCase().includes(loc.toLowerCase()));

      return matchesSearch && matchesType && matchesExperience && matchesLocation;
    });
  }, [search, filterType, filterExperience, filterLocation]);

  const activeFilterCount = filterType.length + filterExperience.length + filterLocation.length;

  const handleApply = async (job: Job) => {
    if (applyingJobId) return; // Prevent multiple simultaneous applications

    setApplyingJobId(job.id);
    try {
      const result = await applyForJob(job.id);
      toast({
        title: "Application Sent! 🎉",
        description: `You applied to ${job.title} at ${job.company}`,
      });
    } catch (error) {
      toast({
        title: "Application Failed",
        description: error instanceof Error ? error.message : "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setApplyingJobId(null);
    }
  };

  const toggleSave = (id: string) => {
    setSavedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast({ title: "Removed from saved" });
      } else {
        next.add(id);
        toast({ title: "Job saved!" });
      }
      return next;
    });
  };

  const toggleFilter = (arr: string[], val: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter((prev) => (prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]));
  };

  const clearFilters = () => {
    setFilterType([]);
    setFilterExperience([]);
    setFilterLocation([]);
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in">
      {/* Header section */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="text-xl font-bold text-foreground">Find Jobs</h1>
            <p className="text-sm text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "opportunity" : "opportunities"} available
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-lg hover:bg-accent transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, company, or skill..."
            className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-accent transition-colors"
            >
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-5">
        {/* Filters sidebar */}
        {showFilters && (
          <aside className="hidden lg:block w-56 shrink-0 animate-fade-in">
            <div className="bg-card border border-border rounded-xl p-4 sticky top-4 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Filters</span>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-[11px] text-primary hover:underline">
                    Clear all
                  </button>
                )}
              </div>

              <FilterSection
                title="Job Type"
                items={JOB_TYPES}
                selected={filterType}
                onToggle={(v) => toggleFilter(filterType, v, setFilterType)}
              />
              <FilterSection
                title="Experience"
                items={EXPERIENCE_LEVELS}
                selected={filterExperience}
                onToggle={(v) => toggleFilter(filterExperience, v, setFilterExperience)}
              />
              <FilterSection
                title="Work Mode"
                items={LOCATIONS}
                selected={filterLocation}
                onToggle={(v) => toggleFilter(filterLocation, v, setFilterLocation)}
              />
            </div>
          </aside>
        )}

        {/* Job listings */}
        <div className="flex-1 min-w-0">
          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3 animate-fade-in">
              {[...filterType, ...filterExperience, ...filterLocation].map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary rounded-lg"
                >
                  {f}
                  <button
                    onClick={() => {
                      setFilterType((p) => p.filter((v) => v !== f));
                      setFilterExperience((p) => p.filter((v) => v !== f));
                      setFilterLocation((p) => p.filter((v) => v !== f));
                    }}
                    className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {filtered.map((job, i) => (
              <div
                key={job.id}
                onClick={() => setSelectedJob(job)}
                className={`group bg-card border rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${selectedJob?.id === job.id
                    ? "border-primary ring-1 ring-primary/20 shadow-sm"
                    : "border-border hover:border-muted-foreground/20"
                  }`}
                style={{ animationDelay: `${i * 60}ms`, animationFillMode: "both" }}
              >
                <div className="flex items-start gap-3.5">
                  {/* Company icon */}
                  <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">
                          {job.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSave(job.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-accent transition-colors shrink-0"
                      >
                        {savedJobs.has(job.id) ? (
                          <BookmarkCheck className="w-4 h-4 text-primary" />
                        ) : (
                          <Bookmark className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3 h-3" />
                        {job.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {job.postedAt}
                      </span>
                      {job.salary && (
                        <span className="flex items-center gap-1 font-medium text-foreground">
                          <DollarSign className="w-3 h-3" />
                          {job.salary}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {job.skills.slice(0, 4).map((s) => (
                        <Badge
                          key={s}
                          variant="secondary"
                          className="text-[11px] px-2 py-0.5 rounded-md font-medium"
                        >
                          {s}
                        </Badge>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="text-[11px] text-muted-foreground self-center">
                          +{job.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-16 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto mb-3">
                  <Search className="w-5 h-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-foreground">No jobs found</p>
                <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filters</p>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="mt-3 text-xs text-primary hover:underline font-medium"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Job detail preview */}
        <aside className="hidden xl:block w-[340px] shrink-0">
          {selectedJob ? (
            <div className="bg-card border border-border rounded-xl p-5 sticky top-4 animate-fade-in">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-foreground leading-tight">{selectedJob.title}</h2>
                  <p className="text-sm text-muted-foreground">{selectedJob.company}</p>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <QuickStat icon={<MapPin className="w-3.5 h-3.5" />} label="Location" value={selectedJob.location} />
                <QuickStat icon={<Briefcase className="w-3.5 h-3.5" />} label="Type" value={selectedJob.type} />
                <QuickStat icon={<TrendingUp className="w-3.5 h-3.5" />} label="Experience" value={selectedJob.experience} />
                <QuickStat icon={<DollarSign className="w-3.5 h-3.5" />} label="Salary" value={selectedJob.salary || "Not listed"} />
              </div>

              {/* Description */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">About the role</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedJob.description}</p>
              </div>

              {/* Skills */}
              <div className="mb-5">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJob.skills.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs px-2.5 py-1 rounded-md">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Match indicator */}
              <div className="bg-accent/50 rounded-lg p-3 mb-4 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-success" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Good match for you</p>
                  <p className="text-[11px] text-muted-foreground">Based on your skills and experience</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleApply(selectedJob)}
                  disabled={applyingJobId === selectedJob.id}
                  className="flex-1 bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {applyingJobId === selectedJob.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Applying...
                    </>
                  ) : (
                    "Apply Now"
                  )}
                </button>
                <button
                  onClick={() => toggleSave(selectedJob.id)}
                  className="px-3 py-2.5 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  {savedJobs.has(selectedJob.id) ? (
                    <BookmarkCheck className="w-4 h-4 text-primary" />
                  ) : (
                    <Bookmark className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl p-8 sticky top-4 text-center animate-fade-in">
              <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center mx-auto mb-3">
                <Briefcase className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">Select a job</p>
              <p className="text-xs text-muted-foreground mt-1">Click on a listing to preview details</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ---------- Sub-components ---------- */

function FilterSection({
  title,
  items,
  selected,
  onToggle,
}: {
  title: string;
  items: string[];
  selected: string[];
  onToggle: (val: string) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-xs font-semibold text-foreground mb-2"
      >
        {title}
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && (
        <div className="space-y-1.5 animate-fade-in">
          {items.map((item) => (
            <label
              key={item}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div
                className={`w-3.5 h-3.5 rounded border transition-colors flex items-center justify-center ${selected.includes(item)
                    ? "bg-primary border-primary"
                    : "border-border group-hover:border-muted-foreground"
                  }`}
              >
                {selected.includes(item) && (
                  <svg className="w-2.5 h-2.5 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{item}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function QuickStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-accent/40 rounded-lg p-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
        {icon}
        <span className="text-[10px] uppercase tracking-wider font-medium">{label}</span>
      </div>
      <p className="text-xs font-medium text-foreground truncate">{value}</p>
    </div>
  );
}
