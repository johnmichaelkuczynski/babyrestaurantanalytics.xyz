---
name: Public landing and saved course access
description: The landing and course information are public, but taking the course requires direct Google sign-in so work belongs to each learner.
---

Keep the landing page, course overview copy, and contact information public. A visitor must sign in directly with Google before entering the learning experience or saving progress. There is no paywall. Learners' work must be isolated by their verified Google identity; never treat a frontend route guard or local admin-mode flag as protection for saved work.

**Why:** The user reversed the earlier no-login decision specifically to remember each person's coursework, while explicitly rejecting a site-wide login wall or payment gate.

**How to apply:** Keep the public landing and anonymous visitor recording independent of sign-in. Enforce identity and ownership on the server for all course state, including resets and lecture edits. Preserve legacy anonymous/historical visit rows and unclaimed old work rather than assigning it to a new user.