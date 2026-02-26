import React, { useState } from "react";
import { generateResumeFromDetails, formatResume } from "@/services/aiService";
import {
  FileText, Sparkles, Copy, Loader2, CheckCircle2, User, Mail, Phone,
  Linkedin, Github, Brain, GraduationCap, Wrench, Briefcase, ArrowRight,
  Download, RotateCcw, Wand2, ClipboardPaste, Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
};

const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

const contactFields = [
  { key: "fullName", icon: User, placeholder: "Full Name", span: 2 },
  { key: "email", icon: Mail, placeholder: "Email Address", span: 1 },
  { key: "phone", icon: Phone, placeholder: "Phone Number", span: 1 },
  { key: "linkedin", icon: Linkedin, placeholder: "LinkedIn URL", span: 1 },
  { key: "github", icon: Github, placeholder: "GitHub URL", span: 1 },
] as const;

const contentFields = [
  { key: "summary", icon: Brain, label: "Professional Summary", placeholder: "Brief overview of your career goals and key strengths...", rows: 3 },
  { key: "experience", icon: Briefcase, label: "Work Experience", placeholder: "Company — Role — Duration\n• Key achievement or responsibility\n• Another accomplishment...", rows: 5 },
  { key: "education", icon: GraduationCap, label: "Education", placeholder: "Degree — Institution — Year\nRelevant coursework or honors...", rows: 3 },
  { key: "skills", icon: Wrench, label: "Skills & Technologies", placeholder: "React, TypeScript, Node.js, Python, AWS, Docker...", rows: 2 },
] as const;

export default function ResumeBuilder() {
  const [tab, setTab] = useState<"create" | "format">("create");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  const [details, setDetails] = useState({
    fullName: "", email: "", phone: "", linkedin: "", github: "",
    summary: "", experience: "", education: "", skills: "",
  });

  const filledCount = Object.values(details).filter((v) => v.trim()).length;
  const totalFields = Object.keys(details).length;
  const progress = Math.round((filledCount / totalFields) * 100);

  const handleCreate = async () => {
    setLoading(true);
    try {
      const text = await generateResumeFromDetails(details);
      setResult(text);
      setShowPreview(true);
    } catch {
      toast({ title: "Error", description: "Failed to generate resume. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleFormat = async () => {
    if (!resumeText.trim()) return;
    setLoading(true);
    try {
      const text = await formatResume(resumeText);
      setResult(text);
      setShowPreview(true);
    } catch {
      toast({ title: "Error", description: "Failed to format resume. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setDetails({ fullName: "", email: "", phone: "", linkedin: "", github: "", summary: "", experience: "", education: "", skills: "" });
    setResult("");
    setResumeText("");
    setShowPreview(false);
  };

  return (
    <motion.div
      className="max-w-[1100px] mx-auto flex gap-5"
      initial="initial"
      animate="animate"
      variants={stagger}
    >
      {/* ─── Main Panel ─── */}
      <div className="flex-1 min-w-0 space-y-5">
        {/* Header */}
        <motion.div variants={fadeUp} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Wand2 className="w-5 h-5 text-primary" />
              </div>
              AI Resume Builder
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Create a professional resume in seconds with AI
            </p>
          </div>
          {result && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={resetForm}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent border border-border transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Start Over
            </motion.button>
          )}
        </motion.div>

        {/* Tab Switcher */}
        <motion.div variants={fadeUp} className="relative">
          <div className="flex bg-accent/50 rounded-xl p-1 border border-border">
            {[
              { key: "create" as const, icon: Sparkles, label: "Create with AI" },
              { key: "format" as const, icon: FileText, label: "Format Existing" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => { setTab(t.key); setResult(""); setShowPreview(false); }}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  tab === t.key ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === t.key && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-card rounded-lg shadow-sm border border-border/50"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <t.icon className="w-4 h-4" />
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {tab === "create" ? (
            <motion.div
              key="create"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {/* Progress Indicator */}
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Profile Completeness
                  </span>
                  <span className="text-xs font-semibold text-foreground">{progress}%</span>
                </div>
                <div className="h-1.5 bg-accent rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  {filledCount}/{totalFields} fields completed
                </p>
              </div>

              {/* Contact Info */}
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {contactFields.map((f, i) => (
                    <motion.div
                      key={f.key}
                      variants={fadeUp}
                      transition={{ delay: i * 0.05 }}
                      className={f.span === 2 ? "col-span-2" : ""}
                    >
                      <div className="relative group">
                        <f.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <input
                          placeholder={f.placeholder}
                          value={details[f.key]}
                          onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
                          className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/30 transition-all"
                        />
                        {details[f.key].trim() && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                          >
                            <CheckCircle2 className="w-4 h-4 text-success" />
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Content Sections */}
              {contentFields.map((f, i) => (
                <motion.div
                  key={f.key}
                  variants={fadeUp}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="bg-card border border-border rounded-xl p-5"
                >
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <f.icon className="w-4 h-4 text-primary" />
                    {f.label}
                    {details[f.key].trim() && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="ml-auto"
                      >
                        <CheckCircle2 className="w-4 h-4 text-success" />
                      </motion.span>
                    )}
                  </h3>
                  <textarea
                    placeholder={f.placeholder}
                    value={details[f.key]}
                    onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
                    rows={f.rows}
                    className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/30 transition-all resize-none leading-relaxed"
                  />
                </motion.div>
              ))}

              {/* Generate Button */}
              <motion.button
                variants={fadeUp}
                onClick={handleCreate}
                disabled={loading || filledCount < 3}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full bg-primary text-primary-foreground rounded-xl py-3.5 text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating your resume...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Professional Resume
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="format"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              {/* Paste Area */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <ClipboardPaste className="w-4 h-4 text-primary" />
                    Paste Your Resume
                  </h3>
                  {resumeText.trim() && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-[11px] text-muted-foreground"
                    >
                      {resumeText.split(/\s+/).filter(Boolean).length} words
                    </motion.span>
                  )}
                </div>
                <textarea
                  placeholder="Paste your entire resume text here. Our AI will restructure it into a clean, professional format with proper sections, bullet points, and consistent styling..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  rows={14}
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring/50 focus:border-primary/30 transition-all resize-none leading-relaxed font-mono"
                />
              </div>

              {/* Tips */}
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-4">
                <h4 className="text-xs font-semibold text-foreground mb-2">💡 Tips for best results</h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Include all sections: contact, summary, experience, education, skills</li>
                  <li>• Mention specific achievements with numbers when possible</li>
                  <li>• List your most recent experience first</li>
                </ul>
              </div>

              {/* Format Button */}
              <motion.button
                onClick={handleFormat}
                disabled={loading || !resumeText.trim()}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full bg-primary text-primary-foreground rounded-xl py-3.5 text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Formatting your resume...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Format & Enhance Resume
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ─── Right Panel: Preview / Tips ─── */}
      <aside className="hidden xl:block w-[340px] shrink-0 space-y-4">
        <AnimatePresence mode="wait">
          {result && showPreview ? (
            <motion.div
              key="preview"
              {...scaleIn}
              transition={{ duration: 0.3 }}
              className="sticky top-5 space-y-4"
            >
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-accent/30">
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Eye className="w-4 h-4 text-primary" />
                    Resume Preview
                  </h3>
                  <div className="flex items-center gap-1">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={copyResult}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    >
                      {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "Copied" : "Copy"}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export
                    </motion.button>
                  </div>
                </div>
                <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
                  <pre className="text-xs text-foreground whitespace-pre-wrap leading-relaxed font-sans">
                    {result}
                  </pre>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tips"
              {...scaleIn}
              transition={{ duration: 0.3 }}
              className="sticky top-5 space-y-4"
            >
              {/* AI Stats */}
              <div className="bg-card border border-border rounded-xl p-4">
                <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  AI-Powered Features
                </h4>
                <div className="space-y-3">
                  {[
                    { label: "ATS-Optimized", desc: "Passes applicant tracking systems" },
                    { label: "Industry Keywords", desc: "Auto-includes relevant keywords" },
                    { label: "Professional Tone", desc: "Polished, executive-level language" },
                    { label: "Clean Formatting", desc: "Consistent structure & layout" },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.08 }}
                      className="flex items-start gap-2.5"
                    >
                      <div className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-foreground">{item.label}</p>
                        <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Resume Tips */}
              <div className="bg-card border border-border rounded-xl p-4">
                <h4 className="text-sm font-semibold text-foreground mb-3">📝 Pro Tips</h4>
                <div className="space-y-2.5">
                  {[
                    "Quantify achievements with numbers and percentages",
                    "Use action verbs: Led, Built, Increased, Reduced",
                    "Tailor your resume for each application",
                    "Keep it concise — 1-2 pages max",
                    "Include relevant certifications & awards",
                  ].map((tip, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 + i * 0.06 }}
                      className="text-xs text-muted-foreground flex items-start gap-2"
                    >
                      <span className="text-primary font-bold mt-px">•</span>
                      {tip}
                    </motion.p>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: "10K+", label: "Resumes Created" },
                    { value: "94%", label: "ATS Pass Rate" },
                    { value: "3x", label: "More Interviews" },
                    { value: "< 30s", label: "Generation Time" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.08 }}
                      className="text-center p-2.5 bg-accent/50 rounded-lg"
                    >
                      <p className="text-lg font-bold text-foreground">{stat.value}</p>
                      <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </motion.div>
  );
}
