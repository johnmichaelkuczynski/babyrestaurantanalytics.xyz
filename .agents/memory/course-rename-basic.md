---
name: Course rename to Basic Restaurant Analytics
description: Branding/audience rules and where the displayed course/unit/assignment titles actually come from.
---

The product is named **"Basic Restaurant Analytics"** — an ADULT, basic/starter class for people new to the subject.
**Never** frame it as for children, kids, middle/grade schoolers, "fourth graders", babies, or "grown-ups"; never "age-appropriate". Audience = adults/beginners.

**Why:** explicit, emphatic user mandate. Prior content was themed "...for Children" and the user reacted strongly against any child/baby framing.

**How to apply — where displayed titles live (there is NO single DB course-name column):**
- App header / landing / Clerk subtitles: hardcoded frontend strings (qr-course Layout.tsx, Landing.tsx, App.tsx).
- Course overview title + week/unit title + week summary: hardcoded in the API route response (`api-server/src/routes/course.ts`: the `/course/overview` title and the `WEEK_TITLES` map). Changing these is non-destructive and live on server restart.
- Assignment/test/final titles: **DB-seeded** (seed.ts `ASSIGNMENTS`). The already-seeded Neon DB keeps old text until changed.

**Reseed is destructive:** `SEED_CONTENT_VERSION` gates reseed; bumping it runs a `TRUNCATE ... CASCADE` of all course + user tables (wipes progress). To change seeded title TEXT without data loss, run a targeted idempotent SQL `UPDATE` on the affected rows instead of bumping the version. `executeSql` in the code sandbox hits the same DB the app reads (even though `checkDatabase` reports "not provisioned").

Curriculum BODY still uses the subject-field phrase "hospitality analytics" / "restaurant and hospitality analytics" — left intentionally (DB-seeded content; not the product name; not a child-framing violation).
