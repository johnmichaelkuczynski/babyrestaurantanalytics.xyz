import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import type { Express, Request, RequestHandler } from "express";
import { pool } from "@workspace/db";
import { storage, type User } from "./storage";
import { logger } from "./logger";

const adminEmails = new Set(
  (process.env.COURSE_ADMIN_EMAILS || "johnmichaelkuczynski@gmail.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
);

declare global {
  namespace Express {
    interface User {
      id: number;
      email: string | null;
      displayName: string | null;
      googleId: string | null;
    }
  }
}

declare module "express-session" {
  interface SessionData {
    oauthReturnTo?: string;
  }
}

function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") ||
      value.includes("\\") || /[\u0000-\u001f]/.test(value)) return "/dashboard";
  try {
    const parsed = new URL(value, "https://course.invalid");
    if (parsed.origin !== "https://course.invalid" || parsed.pathname.startsWith("/api/")) {
      return "/dashboard";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/dashboard";
  }
}

function callbackUrl(): string | null {
  const domain = process.env.NODE_ENV === "production"
    ? process.env.REPLIT_DOMAINS?.split(",")[0]?.trim()
    : process.env.REPLIT_DEV_DOMAIN?.trim() || process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
  return domain ? `https://${domain}/api/auth/google/callback` : null;
}

function callbackUrlFor(req: Request): string | null {
  const trustedHosts = new Set(
    [...(process.env.REPLIT_DOMAINS ?? "").split(","), process.env.REPLIT_DEV_DOMAIN ?? ""]
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean),
  );
  const requestedHost = (req.get("x-forwarded-host") ?? req.get("host") ?? "")
    .split(",")[0].trim().toLowerCase();
  return trustedHosts.has(requestedHost)
    ? `https://${requestedHost}/api/auth/google/callback`
    : callbackUrl();
}

export function isCourseAdmin(user: Express.User | undefined): boolean {
  // Stored emails are accepted only after Google reports email_verified.
  return Boolean(user?.googleId && user.email && adminEmails.has(user.email.toLowerCase()));
}

export function setupAuth(app: Express): void {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required for saved course work");

  app.set("trust proxy", 1);
  const PgSession = connectPgSimple(session);
  app.use(session({
    store: new PgSession({ pool, tableName: "user_sessions" }),
    secret,
    resave: false,
    saveUninitialized: false,
    // Keep a first-party session across browser restarts, and extend its
    // lifetime whenever the learner returns to the course.
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: "auto",
      sameSite: "lax",
      maxAge: 365 * 24 * 60 * 60 * 1000,
    },
  }));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      done(null, (await storage.getUserById(id)) ?? false);
    } catch (error) {
      done(error);
    }
  });

  const clientID = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = callbackUrl();
  const enabled = Boolean(clientID && clientSecret && redirectUri);
  if (enabled) {
    passport.use(new GoogleStrategy({
      clientID: clientID!,
      clientSecret: clientSecret!,
      callbackURL: redirectUri!,
      state: true,
    }, async (_accessToken, _refreshToken, profile, done) => {
      try {
        const googleId = profile.id;
        const verified = (profile._json as { email_verified?: boolean | string } | undefined)?.email_verified;
        const email = verified === true || verified === "true"
          ? profile.emails?.[0]?.value ?? null
          : null;
        const displayName = profile.displayName ?? null;
        let user: User | undefined = await storage.getUserByGoogleId(googleId);
        if (!user) {
          // Reconnect a historical profile only when Google verified its email.
          if (email) {
            user = await storage.getUserByEmail(email);
          }
          if (user) {
            if (user.googleId && user.googleId !== googleId) {
              return done(new Error("This email is already linked to another Google account"));
            }
            user = await storage.updateUserGoogle(user.id, { googleId, displayName });
          } else {
            user = await storage.createUserWithGoogle({
              username: email?.split("@")[0] ?? `google_${googleId.slice(0, 12)}`,
              googleId,
              email,
              displayName,
            });
          }
        } else if (user.displayName !== displayName) {
          user = await storage.updateUserGoogle(user.id, { displayName });
        }
        done(null, user);
      } catch (error) {
        logger.error({ err: error }, "Google account login failed");
        done(error as Error);
      }
    }));
  } else {
    logger.error("Google login unavailable: Google credentials or callback domain missing");
  }

  app.get("/api/auth/google", (req, res, next) => {
    if (!enabled) {
      res.status(503).json({ error: "Google sign-in is not configured" });
      return;
    }
    req.session.oauthReturnTo = safeReturnTo(req.query.returnTo);
    req.session.save((error) => {
      if (error) return next(error);
      passport.authenticate("google", {
        scope: ["openid", "email", "profile"],
        prompt: "select_account",
        callbackURL: callbackUrlFor(req)!,
      } as any)(req, res, next);
    });
  });
  app.get("/api/auth/google/callback", (req, res, next) => {
    if (!enabled) {
      res.status(503).json({ error: "Google sign-in is not configured" });
      return;
    }
    // Passport regenerates the session on login; capture the validated destination
    // before that happens rather than relying on session fields surviving it.
    const returnTo = safeReturnTo(req.session.oauthReturnTo);
    passport.authenticate("google", { callbackURL: callbackUrlFor(req)! } as any, (error: Error | null, user: Express.User | false) => {
      if (error) return next(error);
      if (!user) return res.redirect("/?error=auth_failed");
      req.logIn(user, (loginError) => {
        if (loginError) return next(loginError);
        req.session.save((saveError) => saveError ? next(saveError) : res.redirect(returnTo));
      });
    })(req, res, next);
  });
  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      res.status(401).json({ error: "Sign in to save your course work" });
      return;
    }
    res.json({ user: {
      id: req.user.id,
      email: req.user.email,
      displayName: req.user.displayName,
      isAdmin: isCourseAdmin(req.user),
    } });
  });
  app.post("/api/auth/logout", (req, res, next) => {
    req.logout((error) => {
      if (error) return next(error);
      req.session.destroy((destroyError) => {
        if (destroyError) return next(destroyError);
        res.clearCookie("connect.sid", { path: "/" });
        res.sendStatus(204);
      });
    });
  });
}

export const requireLearner: RequestHandler = (req, res, next) => {
  if (!req.isAuthenticated() || !req.user) {
    res.status(401).json({ error: "Sign in with Google to take the course" });
    return;
  }
  res.locals.userId = req.user.id;
  next();
};

export const requireCourseAdmin: RequestHandler = (req, res, next) => {
  if (!req.isAuthenticated() || !req.user) {
    res.status(401).json({ error: "Sign in with Google first" });
    return;
  }
  if (!isCourseAdmin(req.user)) {
    res.status(403).json({ error: "Administrative access is required" });
    return;
  }
  next();
};