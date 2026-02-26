import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Search, ClipboardList, FileText, Sparkles, Mail,
  Briefcase, PlusCircle, Users, LogOut, BookOpen, Phone, X,
} from "lucide-react";

const seekerLinks = [
  { to: "/seeker/home", icon: Home, label: "Home" },
  { to: "/seeker/find-jobs", icon: Search, label: "Find Jobs" },
  { to: "/seeker/job-tracker", icon: ClipboardList, label: "Job Tracker" },
  { to: "/seeker/resume-builder", icon: FileText, label: "AI Resume Builder" },
  { to: "/seeker/resume-analyzer", icon: Sparkles, label: "Resume Analyzer" },
  { to: "/seeker/cover-letter", icon: Mail, label: "Cover Letter AI" },
  { to: "/seeker/learning-hub", icon: BookOpen, label: "Learning Hub" },
  { to: "/seeker/ai-counsellor", icon: Phone, label: "AI Counsellor" },
];

const providerLinks = [
  { to: "/provider/home", icon: Home, label: "Home" },
  { to: "/provider/job-postings", icon: Briefcase, label: "Job Postings" },
  { to: "/provider/create-job", icon: PlusCircle, label: "Create Job" },
  { to: "/provider/requests", icon: Users, label: "Requests" },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const links = user?.role === "provider" ? providerLinks : seekerLinks;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center"
            >
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </motion.div>
            <span className="text-lg font-bold text-foreground">ProPulse</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded hover:bg-accent transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map((link, i) => {
            const isActive = location.pathname === link.to;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className="relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    className="absolute inset-0 bg-primary rounded-lg"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <motion.span
                  className={`relative flex items-center gap-3 z-10 ${
                    isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.25 }}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </motion.span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <motion.button
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </motion.button>
        </div>
      </aside>
    </>
  );
}
