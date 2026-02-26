import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import AppShell from "@/components/layout/AppShell";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

// Seeker pages
import SeekerHome from "@/pages/seeker/Home";
import FindJobs from "@/pages/seeker/FindJobs";
import JobTracker from "@/pages/seeker/JobTracker";
import ResumeBuilder from "@/pages/seeker/ResumeBuilder";
import ResumeAnalyzer from "@/pages/seeker/ResumeAnalyzer";
import CoverLetter from "@/pages/seeker/CoverLetter";
import LearningHub from "@/pages/seeker/LearningHub";
import AICounsellor from "@/pages/seeker/AICounsellor";

// Provider pages
import ProviderHome from "@/pages/provider/ProviderHome";
import JobPostings from "@/pages/provider/JobPostings";
import CreateJob from "@/pages/provider/CreateJob";
import Requests from "@/pages/provider/Requests";

// Shared pages
import ProfilePage from "@/pages/Profile";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={user?.role === "provider" ? "/provider/home" : "/seeker/home"} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />

      {/* Seeker routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/seeker/home" element={<SeekerHome />} />
        <Route path="/seeker/find-jobs" element={<FindJobs />} />
        <Route path="/seeker/job-tracker" element={<JobTracker />} />
        <Route path="/seeker/resume-builder" element={<ResumeBuilder />} />
        <Route path="/seeker/resume-analyzer" element={<ResumeAnalyzer />} />
        <Route path="/seeker/cover-letter" element={<CoverLetter />} />
        <Route path="/seeker/learning-hub" element={<LearningHub />} />
        <Route path="/seeker/ai-counsellor" element={<AICounsellor />} />

        {/* Provider routes */}
        <Route path="/provider/home" element={<ProviderHome />} />
        <Route path="/provider/job-postings" element={<JobPostings />} />
        <Route path="/provider/create-job" element={<CreateJob />} />
        <Route path="/provider/requests" element={<Requests />} />

        {/* Shared routes */}
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
