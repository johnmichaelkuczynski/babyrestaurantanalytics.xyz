import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Search } from "lucide-react";
import { useCurrentUser, safeReturnTo } from "@/lib/auth";
import { CONTACT_EMAIL, ZHI_LOGO_URL, ZHI_WEBSITE_URL } from "@/lib/zhi-brand";

export function SignInPanel({
  returnTo = "/dashboard",
  statusError,
  onRetry,
}: {
  returnTo?: string;
  statusError?: string;
  onRetry?: () => void;
}) {
  const destination = safeReturnTo(returnTo);
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground">
              <Search className="w-4 h-4" />
            </div>
            <span className="font-serif font-semibold text-lg tracking-tight">
              Basic Restaurant Analytics
            </span>
          </div>
        </Link>
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Back to course overview
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <section className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-primary">
            <Search className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-2xl font-semibold">Sign in to continue</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your course is ready when you are. Sign in with Google to continue to your lessons
            and saved progress.
          </p>
          {statusError && (
            <div role="alert" className="mt-5 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-left text-sm text-destructive">
              Sign-in service could not be checked: {statusError}{" "}
              {onRetry && (
                <button type="button" onClick={onRetry} className="font-medium underline underline-offset-2">
                  Try again
                </button>
              )}
            </div>
          )}
          <a
            href={`/api/auth/google?returnTo=${encodeURIComponent(destination)}`}
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            data-testid="button-google-sign-in"
          >
            Continue with Google
            <ArrowRight className="h-4 w-4" />
          </a>
          <p className="mt-4 text-xs text-muted-foreground">
            You’ll return to the course after signing in.
          </p>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-5 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium underline-offset-4 hover:underline">
            Contact Us
          </a>
          <a href={ZHI_WEBSITE_URL} target="_blank" rel="noreferrer" aria-label="Visit ZHI Systems">
            <img src={ZHI_LOGO_URL} alt="ZHI Systems" className="h-8 w-8 rounded-md" />
          </a>
        </div>
      </footer>
    </div>
  );
}

export default function SignIn() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading, isError, error, refetch } = useCurrentUser();
  const returnTo = safeReturnTo(new URLSearchParams(window.location.search).get("returnTo"));

  useEffect(() => {
    if (user) setLocation(returnTo);
  }, [user, returnTo, setLocation]);

  if (user) return null;
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">Checking your sign-in status…</div>;
  }
  if (isError) {
    return <SignInPanel returnTo={returnTo} statusError={(error as Error).message} onRetry={() => void refetch()} />;
  }

  return <SignInPanel returnTo={returnTo} />;
}