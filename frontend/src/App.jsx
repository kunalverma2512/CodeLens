import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ui/ScrollToTop";
import { AuthProvider } from "./context/AuthContext";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import PublicRoute from "./components/shared/PublicRoute";
import LoaderSwitcher from "./components/shared/loaders/LoaderSwitcher";
import LandingPage from "./pages/LandingPage";

// Lazy-load secondary routes so initial paint ships only the shell + landing page
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const ForgotPassword = lazy(() => import("./components/auth/ForgotPassword"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const AccountCenterPage = lazy(() => import("./pages/AccountCenterPage"));
const GitHubIntelligencePage = lazy(() => import("./pages/GitHubIntelligencePage"));
const GitHubCallbackPage = lazy(() => import("./pages/GitHubCallbackPage"));
const ExplorePage = lazy(() => import("./pages/ExplorePage"));
const CodeforcesPage = lazy(() => import("./pages/CodeforcesPage"));
const PracticePage = lazy(() => import("./pages/PracticePage"));
const AboutCodeLensPage = lazy(() => import("./pages/AboutCodeLensPage"));
const ApexAIPage = lazy(() => import("./pages/ApexAIPage"));
const ApexWorkspacePage = lazy(() => import("./pages/ApexWorkspacePage"));
const AlgoVersePage = lazy(() => import("./pages/AlgoVersePage"));
const ContestCodeforcesPage = lazy(() => import("./pages/ContestCodeforcesPage"));
const ContestCodeChefPage = lazy(() => import("./pages/ContestCodeChefPage"));
const ContestLeetCodePage = lazy(() => import("./pages/ContestLeetCodePage"));
const ContestAtCoderPage = lazy(() => import("./pages/ContestAtCoderPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const BugReportsPage = lazy(() => import("./pages/BugReportsPage"));
const Contact = lazy(() => import("./pages/Contact"));
const CodeforcesIntegration = lazy(() => import("./pages/CodeforcesIntegration"));
const GitHubIntegration = lazy(() => import("./pages/GitHubIntegration"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MainLayout>
          <ScrollToTop />
          <Suspense fallback={<LoaderSwitcher />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <LoginPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    <SignupPage />
                  </PublicRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/account-center"
                element={
                  <ProtectedRoute>
                    <AccountCenterPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/github-intelligence"
                element={
                  <ProtectedRoute>
                    <GitHubIntelligencePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicRoute>
                    <ForgotPassword />
                  </PublicRoute>
                }
              />
              <Route path="/explore" element={<ExplorePage />} />
              {/* GitHub OAuth callback — must be public, no auth required */}
              <Route path="/auth/github/callback" element={<GitHubCallbackPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/apex-ai" element={<ApexAIPage />} />
              <Route
                path="/apex-ai/workspace"
                element={
                  <ProtectedRoute>
                    <ApexWorkspacePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/algoverse" element={<AlgoVersePage />} />
              <Route path="/contests/codeforces" element={<ContestCodeforcesPage />} />
              <Route path="/contests/codechef" element={<ContestCodeChefPage />} />
              <Route path="/contests/leetcode" element={<ContestLeetCodePage />} />
              <Route path="/contests/atcoder" element={<ContestAtCoderPage />} />
              <Route
                path="/codeforces"
                element={
                  <ProtectedRoute>
                    <CodeforcesPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/bug-reports" element={<BugReportsPage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<AboutCodeLensPage />} />
              <Route path="/codeforces-integration" element={<CodeforcesIntegration />} />
              <Route path="/github-integration" element={<GitHubIntegration />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </MainLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}
