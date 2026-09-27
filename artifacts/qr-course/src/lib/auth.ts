import { useQuery } from "@tanstack/react-query";

export type AuthUser = {
  id: number;
  displayName: string | null;
  email: string | null;
  isAdmin: boolean;
};

export const currentUserQueryKey = ["auth", "me"] as const;

async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch("/api/auth/me", { credentials: "same-origin" });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Unable to check sign-in status (HTTP ${response.status}).`);

  const data = (await response.json()) as { user?: AuthUser };
  if (
    !data.user ||
    typeof data.user.id !== "number" ||
    (data.user.displayName !== null && typeof data.user.displayName !== "string") ||
    (data.user.email !== null && typeof data.user.email !== "string") ||
    typeof data.user.isAdmin !== "boolean"
  ) {
    throw new Error("The sign-in response was not in the expected format.");
  }
  return data.user;
}

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserQueryKey,
    queryFn: fetchCurrentUser,
    refetchOnWindowFocus: true,
  });
}

export function safeReturnTo(value: string | null | undefined, fallback = "/dashboard") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}