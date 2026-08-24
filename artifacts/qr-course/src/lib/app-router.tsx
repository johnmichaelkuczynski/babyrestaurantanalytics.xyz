import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route, Redirect } from "wouter";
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

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

export function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/sign-in">
        <Redirect to="/dashboard" />
      </Route>
      <Route path="/sign-up">
        <Redirect to="/dashboard" />
      </Route>
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/week/:weekNumber" component={WeekView} />
      <Route path="/lecture/:topicSlug/:lectureId" component={LectureView} />
      <Route path="/practice/:topicSlug" component={TopicPractice} />
      <Route path="/assignments" component={Assignments} />
      <Route path="/assignments/:assignmentId" component={AssignmentRunner} />
      <Route
        path="/practice-assignments/:assignmentId"
        component={PracticeAssignment}
      />
      <Route path="/analytics" component={Analytics} />
      <Route path="/grades" component={Grades} />
      <Route path="/diagnostics" component={Diagnostics} />
      <Route path="/reasoning" component={Reasoning} />
      <Route
        path="/reasoning/:instrumentId/:phase"
        component={ReasoningRunner}
      />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}