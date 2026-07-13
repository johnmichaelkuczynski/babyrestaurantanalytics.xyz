import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route, Redirect, useLocation } from "wouter";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import WeekView from "@/pages/WeekView";
import LectureView from "@/pages/LectureView";
import TopicPractice from "@/pages/TopicPractice";
import Assignments from "@/pages/Assignments";
import AssignmentRunner from "@/pages/AssignmentRunner";
import Analytics from "@/pages/Analytics";
import Grades from "@/pages/Grades";
import Diagnostics from "@/pages/Diagnostics";
import Reasoning from "@/pages/Reasoning";
import ReasoningRunner from "@/pages/ReasoningRunner";
import PracticeAssignment from "@/pages/PracticeAssignment";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 60_000 },
  },
});

interface AuthUser {
  id: number;
  username: string;
  email?: string | null;
  displayName?: string | null;
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  refetch: () => void;
}

const AuthContext = createContext<AuthState>({
  user: null,
  isLoading: true,
  refetch: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

function AuthContextProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/user", { credentials: "include" });
      const data = await res.json();
      setUser(data.authenticated ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <AuthContext.Provider value={{ user, isLoading, refetch: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthContextProvider>{children}</AuthContextProvider>
    </QueryClientProvider>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }
  if (!user) {
    return <Redirect to="/sign-in" />;
  }
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/sign-in" component={SignInPage} />
      <Route path="/sign-up" component={SignInPage} />

      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/week/:weekNumber">
        <ProtectedRoute>
          <WeekView />
        </ProtectedRoute>
      </Route>

      <Route path="/lecture/:topicSlug/:lectureId">
        <ProtectedRoute>
          <LectureView />
        </ProtectedRoute>
      </Route>

      <Route path="/practice/:topicSlug">
        <ProtectedRoute>
          <TopicPractice />
        </ProtectedRoute>
      </Route>

      <Route path="/assignments">
        <ProtectedRoute>
          <Assignments />
        </ProtectedRoute>
      </Route>

      <Route path="/assignments/:assignmentId">
        <ProtectedRoute>
          <AssignmentRunner />
        </ProtectedRoute>
      </Route>

      <Route path="/practice-assignments/:assignmentId">
        <ProtectedRoute>
          <PracticeAssignment />
        </ProtectedRoute>
      </Route>

      <Route path="/analytics">
        <ProtectedRoute>
          <Analytics />
        </ProtectedRoute>
      </Route>

      <Route path="/grades">
        <ProtectedRoute>
          <Grades />
        </ProtectedRoute>
      </Route>

      <Route path="/diagnostics">
        <ProtectedRoute>
          <Diagnostics />
        </ProtectedRoute>
      </Route>

      <Route path="/reasoning">
        <ProtectedRoute>
          <Reasoning />
        </ProtectedRoute>
      </Route>

      <Route path="/reasoning/:instrumentId/:phase">
        <ProtectedRoute>
          <ReasoningRunner />
        </ProtectedRoute>
      </Route>

      <Route path="/admin">
        <ProtectedRoute>
          <Admin />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

export function SignInPage() {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!isLoading && user) {
      navigate("/dashboard");
    }
  }, [user, isLoading, navigate]);

  const handleGoogleSignIn = () => {
    window.location.href = "/api/auth/google";
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight">
            Basic Restaurant Analytics
          </h1>
          <p className="text-sm text-muted-foreground max-w-xs">
            Sign in with your Google account to access the course.
          </p>
        </div>

        <div className="w-full">
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg border border-border bg-card hover:bg-secondary transition-colors text-sm font-medium shadow-sm"
          >
            <GoogleIcon />
            Continue with Google
          </button>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Your account is created automatically on first sign-in.
        </p>
      </div>
    </div>
  );
}

export function SignOutButton({ className }: { className?: string }) {
  const { refetch } = useAuth();
  const [, navigate] = useLocation();
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    setIsPending(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      await refetch();
      navigate("/");
    } catch {
      // ignore
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={isPending}
      className={
        className ||
        "px-3 py-1.5 rounded-md text-xs font-medium border border-border hover:bg-secondary transition-colors disabled:opacity-50"
      }
    >
      {isPending ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function UserBadge({ className }: { className?: string }) {
  const { user, isLoading } = useAuth();
  if (isLoading || !user) return null;
  const label = user.displayName || user.email || user.username;
  return (
    <span
      className={className ?? "text-xs text-muted-foreground truncate max-w-[160px]"}
      title={label ?? undefined}
    >
      {label}
    </span>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" fillRule="evenodd">
        <path
          d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
          fill="#4285F4"
        />
        <path
          d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
          fill="#34A853"
        />
        <path
          d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
          fill="#FBBC05"
        />
        <path
          d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
          fill="#EA4335"
        />
      </g>
    </svg>
  );
}
