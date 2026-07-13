import { useEffect, useRef, type ComponentType } from "react";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import {
  ClerkProvider,
  SignIn,
  SignUp,
  Show,
  useClerk,
  useUser,
} from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";

import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Assignments from "@/pages/Assignments";
import Analytics from "@/pages/Analytics";
import WeekView from "@/pages/WeekView";
import LectureView from "@/pages/LectureView";
import AssignmentRunner from "@/pages/AssignmentRunner";
import PracticeAssignment from "@/pages/PracticeAssignment";
import Diagnostics from "@/pages/Diagnostics";
import TopicPractice from "@/pages/TopicPractice";
import Reasoning from "@/pages/Reasoning";
import ReasoningRunner from "@/pages/ReasoningRunner";
import Grades from "@/pages/Grades";
import AdminMode from "@/pages/AdminMode";
import NotFound from "@/pages/not-found";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const queryClient = new QueryClient();

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

// ---------------------------------------------------------------------------
// Clerk appearance + localization
// ---------------------------------------------------------------------------

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(222, 47%, 20%)",
    colorForeground: "hsl(222, 47%, 11%)",
    colorMutedForeground: "hsl(215, 16%, 47%)",
    colorDanger: "hsl(0, 84%, 60%)",
    colorBackground: "hsl(0, 0%, 100%)",
    colorInput: "hsl(0, 0%, 100%)",
    colorInputForeground: "hsl(222, 47%, 11%)",
    colorNeutral: "hsl(214, 32%, 88%)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: "0.375rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox:
      "bg-card border border-border shadow-sm rounded-2xl w-[440px] max-w-full overflow-hidden",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-foreground font-serif",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButton: "border border-border hover:bg-secondary",
    socialButtonsBlockButtonText: "text-foreground font-medium",
    dividerText: "text-muted-foreground",
    dividerLine: "bg-border",
    formFieldLabel: "text-foreground font-medium",
    formFieldInput: "bg-background text-foreground border border-input",
    formButtonPrimary:
      "bg-primary text-primary-foreground hover:bg-primary/90 normal-case",
    footerActionText: "text-muted-foreground",
    footerActionLink: "text-primary hover:text-primary/80",
    identityPreviewEditButton: "text-primary",
    logoBox: "justify-center",
    logoImage: "h-10",
  },
};

const clerkLocalization = {
  signIn: {
    start: {
      title: "Welcome back",
      subtitle: "Sign in to continue your Basic Restaurant Analytics course",
    },
  },
  signUp: {
    start: {
      title: "Create your account",
      subtitle:
        "Start your restaurant analytics journey with Basic Restaurant Analytics",
    },
  },
};

// ---------------------------------------------------------------------------
// Internal auth primitives
// ---------------------------------------------------------------------------

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Landing />
      </Show>
    </>
  );
}

function protectedComponent(Component: ComponentType<any>) {
  return function Guarded(props: any) {
    return (
      <>
        <Show when="signed-in">
          <Component {...props} />
        </Show>
        <Show when="signed-out">
          <Redirect to="/" />
        </Show>
      </>
    );
  };
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

/** Signed-in user's email address. Renders nothing when signed out. */
export function UserBadge({ className }: { className?: string }) {
  const { user } = useUser();
  if (!user) return null;
  return (
    <span
      className={className}
      title={user.primaryEmailAddress?.emailAddress ?? undefined}
      data-testid="text-user-email"
    >
      {user.primaryEmailAddress?.emailAddress ?? user.firstName ?? "Account"}
    </span>
  );
}

/** Sign-out button styled to match the top bar. */
export function SignOutButton({ className }: { className?: string }) {
  const { signOut } = useClerk();
  return (
    <button
      onClick={() => signOut({ redirectUrl: basePath || "/" })}
      className={className}
      data-testid="button-sign-out"
      title="Sign out"
    >
      <LogOut className="w-4 h-4" />
      Sign out
    </button>
  );
}

/** All route definitions and auth guards. The only place protectedComponent is applied. */
export function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/dashboard" component={protectedComponent(Dashboard)} />
      <Route path="/assignments" component={protectedComponent(Assignments)} />
      <Route
        path="/assignments/:id/practice"
        component={protectedComponent(PracticeAssignment)}
      />
      <Route
        path="/assignments/:id"
        component={protectedComponent(AssignmentRunner)}
      />
      <Route path="/analytics" component={protectedComponent(Analytics)} />
      <Route path="/reasoning" component={protectedComponent(Reasoning)} />
      <Route
        path="/reasoning/:id"
        component={protectedComponent(ReasoningRunner)}
      />
      <Route path="/grades" component={protectedComponent(Grades)} />
      <Route path="/admin" component={protectedComponent(AdminMode)} />
      <Route path="/diagnostics" component={protectedComponent(Diagnostics)} />
      <Route
        path="/weeks/:weekNumber"
        component={protectedComponent(WeekView)}
      />
      <Route
        path="/lectures/:lectureId"
        component={protectedComponent(LectureView)}
      />
      <Route
        path="/practice/topic/:topicId"
        component={protectedComponent(TopicPractice)}
      />
      <Route component={NotFound} />
    </Switch>
  );
}

/**
 * Full auth + data provider stack. Wrap the app root with this.
 * Owns: ClerkProvider, QueryClientProvider, cache invalidation on user change.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={clerkLocalization}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        {children}
      </QueryClientProvider>
    </ClerkProvider>
  );
}
