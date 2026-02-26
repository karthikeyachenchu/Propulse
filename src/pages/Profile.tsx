import React, { useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, MapPin, Briefcase, GraduationCap, Award, Globe, Github,
  Linkedin, Phone, Edit3, Plus, Trash2, Check, X, Camera, ChevronDown,
  ChevronUp, Star, BookOpen, Languages, FolderOpen, ExternalLink, Save,
  Sparkles, Building2, Calendar, Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */
interface Experience {
  id: string; title: string; company: string; location: string;
  startDate: string; endDate: string; current: boolean; description: string;
}
interface Education {
  id: string; school: string; degree: string; field: string;
  startDate: string; endDate: string; description: string;
}
interface Certification { id: string; name: string; issuer: string; date: string; url: string; }
interface Project { id: string; name: string; description: string; url: string; }
interface Language { id: string; name: string; proficiency: string; }

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
const uid = () => crypto.randomUUID();

const sectionAnim = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3 },
};

const cardHover = { scale: 1.005, transition: { duration: 0.15 } };

/* ------------------------------------------------------------------ */
/*  Inline‑editable field                                             */
/* ------------------------------------------------------------------ */
function InlineEdit({
  value, onSave, placeholder, multiline, label,
}: {
  value: string; onSave: (v: string) => void; placeholder?: string;
  multiline?: boolean; label?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const save = () => { onSave(draft); setEditing(false); toast.success(`${label || "Field"} updated`); };
  const cancel = () => { setDraft(value); setEditing(false); };

  if (!editing) {
    return (
      <div
        className="group flex items-start gap-2 cursor-pointer rounded-lg px-2 py-1 -mx-2 hover:bg-accent/40 transition-colors"
        onClick={() => setEditing(true)}
      >
        <span className={`flex-1 text-sm ${value ? "text-foreground" : "text-muted-foreground italic"}`}>
          {value || placeholder || "Click to add..."}
        </span>
        <Edit3 className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-0.5" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-1.5">
      {multiline ? (
        <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} rows={4} autoFocus className="text-sm" />
      ) : (
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} autoFocus className="text-sm h-8" />
      )}
      <div className="flex gap-1.5">
        <Button size="sm" onClick={save} className="h-7 px-2.5 text-xs gap-1"><Check className="w-3 h-3" />Save</Button>
        <Button size="sm" variant="ghost" onClick={cancel} className="h-7 px-2.5 text-xs gap-1"><X className="w-3 h-3" />Cancel</Button>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Collapsible section wrapper                                       */
/* ------------------------------------------------------------------ */
function Section({
  title, icon: Icon, children, onAdd, addLabel, defaultOpen = true,
}: {
  title: string; icon: React.ElementType; children: React.ReactNode;
  onAdd?: () => void; addLabel?: string; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <motion.div {...sectionAnim} className="bg-card border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-accent/30 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground text-sm">{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          {onAdd && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => { e.stopPropagation(); onAdd(); }}
              className="p-1.5 rounded-lg hover:bg-accent transition-colors"
            >
              <Plus className="w-4 h-4 text-primary" />
            </motion.button>
          )}
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </motion.div>
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Profile Page                                                 */
/* ------------------------------------------------------------------ */
export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  // Extended local state (beyond AuthContext)
  const [headline, setHeadline] = useState(user?.title || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [location, setLocation] = useState(user?.location || "");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const [newSkill, setNewSkill] = useState("");

  const [experiences, setExperiences] = useState<Experience[]>([
    {
      id: uid(), title: "Software Engineer", company: "Tech Corp", location: "San Francisco, CA",
      startDate: "2022-01", endDate: "", current: true,
      description: "Building scalable web applications with React and TypeScript.",
    },
  ]);

  const [educations, setEducations] = useState<Education[]>([
    {
      id: uid(), school: "University of Technology", degree: "Bachelor of Science",
      field: "Computer Science", startDate: "2018-08", endDate: "2022-05",
      description: "Graduated with honors. Focus on software engineering.",
    },
  ]);

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [languages, setLanguages] = useState<Language[]>([
    { id: uid(), name: "English", proficiency: "Native" },
  ]);

  /* -- helpers -- */
  const addExperience = () => setExperiences((p) => [
    { id: uid(), title: "", company: "", location: "", startDate: "", endDate: "", current: false, description: "" }, ...p,
  ]);
  const addEducation = () => setEducations((p) => [
    { id: uid(), school: "", degree: "", field: "", startDate: "", endDate: "", description: "" }, ...p,
  ]);
  const addCertification = () => setCertifications((p) => [
    { id: uid(), name: "", issuer: "", date: "", url: "" }, ...p,
  ]);
  const addProject = () => setProjects((p) => [
    { id: uid(), name: "", description: "", url: "" }, ...p,
  ]);
  const addLanguage = () => setLanguages((p) => [
    { id: uid(), name: "", proficiency: "Beginner" }, ...p,
  ]);

  const updateExp = (id: string, field: string, val: any) =>
    setExperiences((p) => p.map((e) => (e.id === id ? { ...e, [field]: val } : e)));
  const deleteExp = (id: string) => setExperiences((p) => p.filter((e) => e.id !== id));

  const updateEdu = (id: string, field: string, val: any) =>
    setEducations((p) => p.map((e) => (e.id === id ? { ...e, [field]: val } : e)));
  const deleteEdu = (id: string) => setEducations((p) => p.filter((e) => e.id !== id));

  const updateCert = (id: string, field: string, val: any) =>
    setCertifications((p) => p.map((e) => (e.id === id ? { ...e, [field]: val } : e)));
  const deleteCert = (id: string) => setCertifications((p) => p.filter((e) => e.id !== id));

  const updateProj = (id: string, field: string, val: any) =>
    setProjects((p) => p.map((e) => (e.id === id ? { ...e, [field]: val } : e)));
  const deleteProj = (id: string) => setProjects((p) => p.filter((e) => e.id !== id));

  const updateLang = (id: string, field: string, val: any) =>
    setLanguages((p) => p.map((e) => (e.id === id ? { ...e, [field]: val } : e)));
  const deleteLang = (id: string) => setLanguages((p) => p.filter((e) => e.id !== id));

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills((p) => [...p, newSkill.trim()]);
      setNewSkill("");
      updateProfile({ skills: [...skills, newSkill.trim()] });
      toast.success("Skill added");
    }
  };
  const removeSkill = (s: string) => {
    const next = skills.filter((x) => x !== s);
    setSkills(next);
    updateProfile({ skills: next });
  };

  const saveBasic = (field: string, val: string) => {
    updateProfile({ [field]: val } as any);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* ---- Banner & Avatar ---- */}
      <motion.div {...sectionAnim} className="bg-card border border-border rounded-xl overflow-hidden">
        {/* Cover */}
        <div className="relative h-36 bg-gradient-to-r from-primary/30 via-primary/10 to-accent/20">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur border border-border hover:bg-accent transition-colors"
          >
            <Camera className="w-4 h-4 text-muted-foreground" />
          </motion.button>
        </div>

        {/* Info */}
        <div className="px-5 pb-5 -mt-12">
          <div className="flex items-end gap-4">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full border-4 border-card bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-lg">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-primary-foreground shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            <InlineEdit
              value={user?.name || ""}
              onSave={(v) => saveBasic("name", v)}
              placeholder="Your full name"
              label="Name"
            />
            <InlineEdit
              value={headline}
              onSave={(v) => { setHeadline(v); saveBasic("title", v); }}
              placeholder="Headline (e.g. Senior Software Engineer at Google)"
              label="Headline"
            />
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <InlineEdit
                  value={location}
                  onSave={(v) => { setLocation(v); saveBasic("location", v); }}
                  placeholder="Add location"
                  label="Location"
                />
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" />
                {user?.email}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ---- About ---- */}
      <Section title="About" icon={User}>
        <InlineEdit
          value={bio}
          onSave={(v) => { setBio(v); saveBasic("bio", v); }}
          placeholder="Write a summary about yourself, your experience, and what you're looking for..."
          multiline
          label="About"
        />
      </Section>

      {/* ---- Experience ---- */}
      <Section title="Experience" icon={Briefcase} onAdd={addExperience} addLabel="Add position">
        {experiences.length === 0 && (
          <p className="text-sm text-muted-foreground italic">No experience added yet.</p>
        )}
        <AnimatePresence>
          {experiences.map((exp) => (
            <motion.div
              key={exp.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              whileHover={cardHover}
              className="p-4 rounded-lg border border-border bg-background/50 space-y-2 group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-accent/60 flex items-center justify-center mt-0.5 shrink-0">
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <InlineEdit value={exp.title} onSave={(v) => updateExp(exp.id, "title", v)} placeholder="Job title" label="Title" />
                    <InlineEdit value={exp.company} onSave={(v) => updateExp(exp.id, "company", v)} placeholder="Company name" label="Company" />
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <InlineEdit value={exp.location} onSave={(v) => updateExp(exp.id, "location", v)} placeholder="Location" label="Location" />
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <InlineEdit value={exp.startDate} onSave={(v) => updateExp(exp.id, "startDate", v)} placeholder="Start date" label="Start" />
                        <span>–</span>
                        {exp.current ? (
                          <span className="text-primary font-medium">Present</span>
                        ) : (
                          <InlineEdit value={exp.endDate} onSave={(v) => updateExp(exp.id, "endDate", v)} placeholder="End date" label="End" />
                        )}
                      </span>
                    </div>
                    <InlineEdit value={exp.description} onSave={(v) => updateExp(exp.id, "description", v)} placeholder="Describe your role..." multiline label="Description" />
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteExp(exp.id)}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </Section>

      {/* ---- Education ---- */}
      <Section title="Education" icon={GraduationCap} onAdd={addEducation}>
        {educations.length === 0 && (
          <p className="text-sm text-muted-foreground italic">No education added yet.</p>
        )}
        <AnimatePresence>
          {educations.map((edu) => (
            <motion.div
              key={edu.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              whileHover={cardHover}
              className="p-4 rounded-lg border border-border bg-background/50 space-y-2 group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-accent/60 flex items-center justify-center mt-0.5 shrink-0">
                    <GraduationCap className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <InlineEdit value={edu.school} onSave={(v) => updateEdu(edu.id, "school", v)} placeholder="School name" label="School" />
                    <InlineEdit value={edu.degree} onSave={(v) => updateEdu(edu.id, "degree", v)} placeholder="Degree" label="Degree" />
                    <InlineEdit value={edu.field} onSave={(v) => updateEdu(edu.id, "field", v)} placeholder="Field of study" label="Field" />
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3 mt-0.5" />
                      <InlineEdit value={edu.startDate} onSave={(v) => updateEdu(edu.id, "startDate", v)} placeholder="Start" label="Start" />
                      <span>–</span>
                      <InlineEdit value={edu.endDate} onSave={(v) => updateEdu(edu.id, "endDate", v)} placeholder="End" label="End" />
                    </div>
                    <InlineEdit value={edu.description} onSave={(v) => updateEdu(edu.id, "description", v)} placeholder="Activities, honors, etc." multiline label="Description" />
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteEdu(edu.id)}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </Section>

      {/* ---- Skills ---- */}
      <Section title="Skills" icon={Star}>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {skills.map((s) => (
              <motion.span
                key={s}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium group"
              >
                {s}
                <button onClick={() => removeSkill(s)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="w-3 h-3" />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex gap-2 mt-2">
          <Input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addSkill()}
            placeholder="Add a skill..."
            className="h-8 text-sm flex-1"
          />
          <Button size="sm" onClick={addSkill} className="h-8 px-3 text-xs gap-1">
            <Plus className="w-3 h-3" /> Add
          </Button>
        </div>
      </Section>

      {/* ---- Certifications ---- */}
      <Section title="Licenses & Certifications" icon={Award} onAdd={addCertification} defaultOpen={false}>
        {certifications.length === 0 && (
          <p className="text-sm text-muted-foreground italic">No certifications added yet. Click + to add one.</p>
        )}
        <AnimatePresence>
          {certifications.map((cert) => (
            <motion.div
              key={cert.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              whileHover={cardHover}
              className="p-4 rounded-lg border border-border bg-background/50 space-y-1 group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-1">
                  <InlineEdit value={cert.name} onSave={(v) => updateCert(cert.id, "name", v)} placeholder="Certification name" label="Name" />
                  <InlineEdit value={cert.issuer} onSave={(v) => updateCert(cert.id, "issuer", v)} placeholder="Issuing organization" label="Issuer" />
                  <InlineEdit value={cert.date} onSave={(v) => updateCert(cert.id, "date", v)} placeholder="Issue date" label="Date" />
                  <InlineEdit value={cert.url} onSave={(v) => updateCert(cert.id, "url", v)} placeholder="Credential URL" label="URL" />
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteCert(cert.id)}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </Section>

      {/* ---- Projects ---- */}
      <Section title="Projects" icon={FolderOpen} onAdd={addProject} defaultOpen={false}>
        {projects.length === 0 && (
          <p className="text-sm text-muted-foreground italic">No projects added yet. Click + to add one.</p>
        )}
        <AnimatePresence>
          {projects.map((proj) => (
            <motion.div
              key={proj.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              whileHover={cardHover}
              className="p-4 rounded-lg border border-border bg-background/50 space-y-1 group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-1">
                  <InlineEdit value={proj.name} onSave={(v) => updateProj(proj.id, "name", v)} placeholder="Project name" label="Name" />
                  <InlineEdit value={proj.description} onSave={(v) => updateProj(proj.id, "description", v)} placeholder="Description" multiline label="Description" />
                  <InlineEdit value={proj.url} onSave={(v) => updateProj(proj.id, "url", v)} placeholder="Project URL" label="URL" />
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteProj(proj.id)}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </Section>

      {/* ---- Languages ---- */}
      <Section title="Languages" icon={Languages} onAdd={addLanguage} defaultOpen={false}>
        <AnimatePresence>
          {languages.map((lang) => (
            <motion.div
              key={lang.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex items-center gap-3 p-3 rounded-lg border border-border bg-background/50 group"
            >
              <div className="flex-1 flex items-center gap-4">
                <InlineEdit value={lang.name} onSave={(v) => updateLang(lang.id, "name", v)} placeholder="Language" label="Language" />
                <select
                  value={lang.proficiency}
                  onChange={(e) => updateLang(lang.id, "proficiency", e.target.value)}
                  className="text-xs bg-accent/50 border border-border rounded-md px-2 py-1 text-foreground"
                >
                  {["Beginner", "Elementary", "Intermediate", "Advanced", "Native"].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => deleteLang(lang.id)}
                className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>
      </Section>

      {/* ---- Contact Info ---- */}
      <Section title="Contact Information" icon={Phone} defaultOpen={false}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />Phone</label>
            <InlineEdit value={phone} onSave={setPhone} placeholder="Add phone number" label="Phone" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Globe className="w-3 h-3" />Website</label>
            <InlineEdit value={website} onSave={setWebsite} placeholder="Add website" label="Website" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Linkedin className="w-3 h-3" />LinkedIn</label>
            <InlineEdit value={linkedin} onSave={setLinkedin} placeholder="LinkedIn profile URL" label="LinkedIn" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1"><Github className="w-3 h-3" />GitHub</label>
            <InlineEdit value={github} onSave={setGithub} placeholder="GitHub profile URL" label="GitHub" />
          </div>
        </div>
      </Section>
    </div>
  );
}
