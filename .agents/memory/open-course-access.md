---
name: Public landing and saved course access
description: The landing and course information are public, but taking the course requires direct Google sign-in so work belongs to each learner.
---

Keep the landing page, course overview copy, and contact information public. A visitor must sign in directly with Google before entering the learning experience or saving progress. There is no paywall. Learners' work must be isolated by their verified Google identity; never treat a frontend route guard or local admin-mode flag as protection for saved work.

**Why:** The user reversed the earlier no-login decision specifically to remember each person's coursework, while explicitly rejecting a site-wide login wall or payment gate.

**How to apply:** Keep the public landing and anonymous visitor recording independent of sign-in. Enforce identity and ownership on the server for all course state, including resets and lecture edits. Preserve legacy anonymous/historical visit rows and unclaimed old work rather than assigning it to a new user.

Keep published sign-in persistent across browser restarts and renew the session during use; do not impose short automatic sign-out windows. A browser clearing its cookies or a revoked session cannot be overridden by the app.

**Why:** The user explicitly wants the published course to avoid involuntary logouts while preserving each learner's saved work.

**How to apply:** Use durable first-party session cookies backed by persistent server-side storage. Keep an intentional sign-out path for account safety, but do not treat a fixed idle window as a product goal.