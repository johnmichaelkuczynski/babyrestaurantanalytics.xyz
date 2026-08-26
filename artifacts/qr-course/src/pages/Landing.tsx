import {
  BarChart3,
  BookOpen,
  MessagesSquare,
  Target,
  ClipboardCheck,
  ShieldCheck,
  Search,
} from "lucide-react";
import {
  CONTACT_EMAIL,
  ZHI_LOGO_URL,
  ZHI_WEBSITE_URL,
} from "@/lib/zhi-brand";

const features = [
  {
    icon: BookOpen,
    title: "Three-Depth Lessons",
    body: "Read any topic Short, Medium, or Long — same ideas, your pace.",
  },
  {
    icon: MessagesSquare,
    title: "Section-Scoped Tutor",
    body: "Ask about the exact passage you're on and get a live, grounded answer.",
  },
  {
    icon: Target,
    title: "Adaptive Practice",
    body: "Questions that get harder on a streak and ease off after a miss.",
  },
  {
    icon: ClipboardCheck,
    title: "AI-Graded Work",
    body: "Homework, a unit test, and a final — each with written feedback.",
  },
  {
    icon: ShieldCheck,
    title: "Built-In Integrity",
    body: "Every submission is screened for AI authorship, with a clear verdict.",
  },
  {
    icon: BarChart3,
    title: "One Unit, 8 Topics",
    body: "From what hospitality analytics really is all the way to turning a dashboard into a decision.",
  },
];

const topics = [
  { n: "1.1", title: "What hospitality analytics is" },
  { n: "1.2", title: "Covers, turns, and the bottom line" },
  { n: "1.3", title: "Menu engineering: the menu as a profit machine" },
  { n: "1.4", title: "Forecasting demand: knowing the crowd" },
  { n: "1.5", title: "Pricing and yield: the right amount at the right time" },
  { n: "1.6", title: "Guests as data: loyalty, LTV, and coming back" },
  { n: "1.7", title: "Reviews, sentiment, and reputation" },
  { n: "1.8", title: "From dashboard to decision" },
];

export default function Landing() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground">
            <Search className="w-4 h-4" />
          </div>
          <span className="font-serif font-semibold text-lg tracking-tight">
            Basic Restaurant Analytics
          </span>
        </div>
        <a
          href="/dashboard"
          className="px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Open the course
        </a>
      </header>

      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium mb-6">
            <BarChart3 className="w-3.5 h-3.5" />
            A friendly, one-unit starter class in restaurant analytics
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary leading-tight mb-5">
            What makes a restaurant really work. Let's figure it out together.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            A self-paced starter class that teaches, tutors, drills, and grades you —
            restaurant analytics in plain language, no math or coding required.
            Built for adults who are new to the subject.
          </p>
          <div className="flex items-center justify-center gap-3">
            <a
              href="/dashboard"
              className="px-6 py-3 rounded-md text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              data-testid="button-cta-start"
            >
              Start the course
            </a>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-lg border border-border bg-card p-6 flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-md bg-secondary flex items-center justify-center text-primary">
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 pb-24">
          <h2 className="text-center font-serif font-semibold text-xl mb-6">
            The Curriculum
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topics.map((t) => (
              <div
                key={t.n}
                className="flex items-center gap-4 rounded-lg border border-border bg-card p-5"
              >
                <div className="w-10 h-10 shrink-0 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-serif font-bold text-sm">
                  {t.n}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    Topic {t.n}
                  </div>
                  <div className="font-medium">{t.title}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-6 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-center sm:text-left">
            Basic Restaurant Analytics — where the curriculum, the tutor, the
            grader, and the integrity check all live in one room.
          </span>
          <div className="flex shrink-0 items-center gap-4">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Contact Us
            </a>
            <a
              href={ZHI_WEBSITE_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Visit ZHI Systems"
              title="ZHI Systems"
              className="rounded-md ring-offset-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <img
                src={ZHI_LOGO_URL}
                alt="ZHI Systems"
                className="h-8 w-8 rounded-md"
              />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
