import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import { useCurrentUser, safeReturnTo } from "@/lib/auth";
import Landing from "@/pages/Landing";
import SignIn, { SignInPanel } from "@/pages/SignIn";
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

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading, isError, error, refetch } = useCurrentUser();
  const returnTo = safeReturnTo(`${window.location.pathname}${window.location.search}`);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
        Checking your sign-in status…
      </div>
    );
  }
  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-muted-foreground">
          Sign-in status could not be checked: {(error as Error).message}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary"
        >
          Try again
        </button>
      </div>
    );
  }
  return user ? <>{children}</> : <SignInPanel returnTo={returnTo} />;
}

function withAuth(Component: React.ComponentType) {
  return function AuthenticatedCourseRoute() {
    return (
      <AuthGate>
        <Component />
      </AuthGate>
    );
  };
}

export function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/sign-in" component={SignIn} />
      <Route path="/sign-up" component={SignIn} />
      <Route path="/dashboard" component={withAuth(Dashboard)} />
      <Route path="/week/:weekNumber" component={withAuth(WeekView)} />
      <Route path="/lecture/:topicSlug/:lectureId" component={withAuth(LectureView)} />
      <Route path="/practice/:topicSlug" component={withAuth(TopicPractice)} />
      <Route path="/assignments" component={withAuth(Assignments)} />
      <Route path="/assignments/:assignmentId" component={withAuth(AssignmentRunner)} />
      <Route
        path="/practice-assignments/:assignmentId"
        component={withAuth(PracticeAssignment)}
      />
      <Route path="/analytics" component={withAuth(Analytics)} />
      <Route path="/grades" component={withAuth(Grades)} />
      <Route path="/diagnostics" component={withAuth(Diagnostics)} />
      <Route path="/reasoning" component={withAuth(Reasoning)} />
      <Route
        path="/reasoning/:instrumentId/:phase"
        component={withAuth(ReasoningRunner)}
      />
      <Route path="/admin" component={withAuth(Admin)} />
      <Route component={NotFound} />
    </Switch>
  );
}