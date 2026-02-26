import React, { useState, useMemo, useRef } from "react";
import { defaultTrackedJobs } from "@/data/mockData";
import type { TrackedJob } from "@/types";
import {
  Plus,
  Trash2,
  X,
  GripVertical,
  Building2,
  Calendar,
  BarChart3,
  StickyNote,
  ChevronRight,
  Sparkles,
  Target,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Heart,
  Send,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const COLUMNS: { key: TrackedJob["status"]; label: string; icon: React.ReactNode; color: string; bgColor: string }[] = [
  { key: "wishlist", label: "Wishlist", icon: <Heart className="w-3.5 h-3.5" />, color: "text-muted-foreground", bgColor: "bg-muted/60" },
  { key: "applied", label: "Applied", icon: <Send className="w-3.5 h-3.5" />, color: "text-primary", bgColor: "bg-primary/8" },
  { key: "interview", label: "Interview", icon: <MessageSquare className="w-3.5 h-3.5" />, color: "text-warning", bgColor: "bg-warning/8" },
  { key: "offer", label: "Offer", icon: <CheckCircle2 className="w-3.5 h-3.5" />, color: "text-success", bgColor: "bg-success/8" },
  { key: "rejected", label: "Rejected", icon: <XCircle className="w-3.5 h-3.5" />, color: "text-destructive", bgColor: "bg-destructive/8" },
];

export default function JobTracker() {
  const [jobs, setJobs] = useState<TrackedJob[]>(defaultTrackedJobs);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newStatus, setNewStatus] = useState<TrackedJob["status"]>("wishlist");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);
  const { toast } = useToast();

  const stats = useMemo(() => {
    const total = jobs.length;
    const applied = jobs.filter((j) => j.status === "applied").length;
    const interviews = jobs.filter((j) => j.status === "interview").length;
    const offers = jobs.filter((j) => j.status === "offer").length;
    const responseRate = total > 0 ? Math.round(((interviews + offers) / Math.max(applied + interviews + offers, 1)) * 100) : 0;
    return { total, applied, interviews, offers, responseRate };
  }, [jobs]);

  const addJob = () => {
    if (!newTitle || !newCompany) return;
    setJobs((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        jobId: crypto.randomUUID(),
        title: newTitle,
        company: newCompany,
        status: newStatus,
        appliedAt: newStatus !== "wishlist" ? new Date().toISOString().split("T")[0] : undefined,
      },
    ]);
    setNewTitle("");
    setNewCompany("");
    setNewStatus("wishlist");
    setShowModal(false);
    toast({ title: "Job added! ✨", description: `${newTitle} at ${newCompany}` });
  };

  const deleteJob = (id: string) => {
    const job = jobs.find((j) => j.id === id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    if (job) toast({ title: "Job removed", description: `${job.title} at ${job.company}` });
  };

  const updateNote = (id: string, note: string) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, notes: note } : j)));
    setEditingNoteId(null);
    setNoteText("");
  };

  const moveJob = (id: string, newStatus: TrackedJob["status"]) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              status: newStatus,
              appliedAt: newStatus !== "wishlist" && !j.appliedAt ? new Date().toISOString().split("T")[0] : j.appliedAt,
            }
          : j
      )
    );
  };

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    // Make the drag image slightly transparent
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "0.5";
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedId(null);
    setDragOverCol(null);
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
  };

  const handleDragOver = (e: React.DragEvent, colKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverCol(colKey);
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e: React.DragEvent, colKey: TrackedJob["status"]) => {
    e.preventDefault();
    setDragOverCol(null);
    if (draggedId) {
      const job = jobs.find((j) => j.id === draggedId);
      if (job && job.status !== colKey) {
        moveJob(draggedId, colKey);
        toast({
          title: "Status updated",
          description: `${job.title} moved to ${COLUMNS.find((c) => c.key === colKey)?.label}`,
        });
      }
    }
    setDraggedId(null);
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-foreground">Job Tracker</h1>
          <p className="text-sm text-muted-foreground">
            Track and manage your job applications
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Job
        </button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard
          icon={<Target className="w-4 h-4 text-primary" />}
          label="Total Tracked"
          value={stats.total}
          delay={0}
        />
        <StatCard
          icon={<Send className="w-4 h-4 text-primary" />}
          label="Applied"
          value={stats.applied}
          delay={60}
        />
        <StatCard
          icon={<MessageSquare className="w-4 h-4 text-warning" />}
          label="Interviews"
          value={stats.interviews}
          delay={120}
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4 text-success" />}
          label="Response Rate"
          value={`${stats.responseRate}%`}
          delay={180}
        />
      </div>

      {/* Kanban board */}
      <div className="flex gap-3 overflow-x-auto pb-4 -mx-1 px-1">
        {COLUMNS.map((col, colIdx) => {
          const colJobs = jobs.filter((j) => j.status === col.key);
          return (
            <div
              key={col.key}
              className={`min-w-[260px] flex-1 flex flex-col rounded-xl transition-all duration-200 ${
                dragOverCol === col.key ? "ring-2 ring-primary/30 bg-primary/5" : ""
              }`}
              onDragOver={(e) => handleDragOver(e, col.key)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.key)}
              style={{ animationDelay: `${colIdx * 50}ms`, animationFillMode: "both" }}
            >
              {/* Column header */}
              <div className={`${col.bgColor} rounded-xl px-3.5 py-2.5 mb-2.5 flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span className={col.color}>{col.icon}</span>
                  <h3 className="text-sm font-semibold text-foreground">{col.label}</h3>
                </div>
                <span className="text-xs font-medium text-muted-foreground bg-background/80 rounded-full px-2 py-0.5">
                  {colJobs.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-2 min-h-[120px] flex-1">
                {colJobs.map((job, i) => (
                  <div
                    key={job.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, job.id)}
                    onDragEnd={handleDragEnd}
                    className={`bg-card border border-border rounded-xl p-3.5 group cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-md hover:border-muted-foreground/20 animate-slide-up ${
                      draggedId === job.id ? "opacity-50 scale-95" : ""
                    }`}
                    style={{ animationDelay: `${colIdx * 50 + i * 40}ms`, animationFillMode: "both" }}
                  >
                    {/* Drag handle + title */}
                    <div className="flex items-start gap-2">
                      <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 mt-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground leading-tight truncate">
                              {job.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <Building2 className="w-3 h-3 text-muted-foreground shrink-0" />
                              <p className="text-xs text-muted-foreground truncate">{job.company}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteJob(job.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-destructive/10 transition-all shrink-0"
                          >
                            <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive transition-colors" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Date */}
                    {job.appliedAt && (
                      <div className="flex items-center gap-1.5 mt-2.5 ml-5.5">
                        <Calendar className="w-3 h-3 text-muted-foreground" />
                        <span className="text-[11px] text-muted-foreground">{job.appliedAt}</span>
                      </div>
                    )}

                    {/* Notes */}
                    {editingNoteId === job.id ? (
                      <div className="mt-2.5 ml-5.5 animate-fade-in">
                        <textarea
                          autoFocus
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Add a note..."
                          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring resize-none"
                          rows={2}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              updateNote(job.id, noteText);
                            }
                            if (e.key === "Escape") {
                              setEditingNoteId(null);
                              setNoteText("");
                            }
                          }}
                        />
                        <div className="flex gap-1.5 mt-1.5">
                          <button
                            onClick={() => updateNote(job.id, noteText)}
                            className="text-[11px] font-medium text-primary hover:underline"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingNoteId(null);
                              setNoteText("");
                            }}
                            className="text-[11px] text-muted-foreground hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {job.notes && (
                          <div
                            onClick={() => {
                              setEditingNoteId(job.id);
                              setNoteText(job.notes || "");
                            }}
                            className="mt-2.5 ml-5.5 bg-accent/50 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-accent transition-colors"
                          >
                            <p className="text-[11px] text-muted-foreground line-clamp-2">{job.notes}</p>
                          </div>
                        )}
                      </>
                    )}

                    {/* Quick actions */}
                    <div className="flex items-center justify-between mt-2.5 ml-5.5">
                      <button
                        onClick={() => {
                          setEditingNoteId(job.id);
                          setNoteText(job.notes || "");
                        }}
                        className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <StickyNote className="w-3 h-3" />
                        {job.notes ? "Edit note" : "Add note"}
                      </button>

                      {/* Move arrows */}
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {COLUMNS.filter((c) => c.key !== col.key)
                          .slice(0, 2)
                          .map((target) => (
                            <button
                              key={target.key}
                              onClick={() => {
                                moveJob(job.id, target.key);
                                toast({
                                  title: "Status updated",
                                  description: `Moved to ${target.label}`,
                                });
                              }}
                              title={`Move to ${target.label}`}
                              className={`p-1 rounded hover:bg-accent transition-colors ${target.color}`}
                            >
                              {target.icon}
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Empty state */}
                {colJobs.length === 0 && (
                  <div className="border-2 border-dashed border-border rounded-xl p-6 text-center animate-fade-in">
                    <div className={`w-8 h-8 rounded-full ${col.bgColor} flex items-center justify-center mx-auto mb-2`}>
                      <span className={col.color}>{col.icon}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {draggedId ? "Drop here" : "No jobs yet"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Job Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-foreground/20 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md animate-slide-up shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-foreground">Add Job</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Track a new opportunity</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-accent transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Job Title</label>
                <input
                  placeholder="e.g. Senior Frontend Engineer"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring transition-all"
                  onKeyDown={(e) => e.key === "Enter" && addJob()}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Company</label>
                <input
                  placeholder="e.g. Google"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring transition-all"
                  onKeyDown={(e) => e.key === "Enter" && addJob()}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Status</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {COLUMNS.map((c) => (
                    <button
                      key={c.key}
                      onClick={() => setNewStatus(c.key)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs transition-all ${
                        newStatus === c.key
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-border hover:bg-accent text-muted-foreground"
                      }`}
                    >
                      {c.icon}
                      <span className="text-[10px] leading-tight">{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={addJob}
                disabled={!newTitle || !newCompany}
                className="w-full bg-primary text-primary-foreground rounded-xl py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed mt-1"
              >
                Add to Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Sub-components ---------- */

function StatCard({
  icon,
  label,
  value,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  delay: number;
}) {
  return (
    <div
      className="bg-card border border-border rounded-xl p-3.5 flex items-center gap-3 animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold text-foreground leading-tight">{value}</p>
        <p className="text-[11px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
