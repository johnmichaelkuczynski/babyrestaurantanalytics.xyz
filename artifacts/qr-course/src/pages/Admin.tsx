import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useAuth } from "@/lib/auth";
import { Redirect } from "wouter";

const ADMIN_EMAIL = "johnmichaelkuczynski@gmail.com";

interface AdminData {
  stats: {
    allTime: number;
    last24Hours: number;
    lastWeek: number;
    lastMonth: number;
    lastYear: number;
  };
  series: {
    last24Hours: { label: string; count: number }[];
    lastWeek: { label: string; count: number }[];
    lastMonth: { label: string; count: number }[];
    lastYear: { label: string; count: number }[];
    allTime: { label: string; count: number }[];
  };
  visits: { id: number; email: string | null; visitedAt: string }[];
}

const periods = [
  { key: "last24Hours" as const, label: "Last 24 Hours" },
  { key: "lastWeek" as const, label: "Last 7 Days" },
  { key: "lastMonth" as const, label: "Last 30 Days" },
  { key: "lastYear" as const, label: "Last Year" },
  { key: "allTime" as const, label: "All Time" },
];

const statCards = [
  { key: "last24Hours" as const, label: "Last 24 h" },
  { key: "lastWeek" as const, label: "Last 7 days" },
  { key: "lastMonth" as const, label: "Last 30 days" },
  { key: "lastYear" as const, label: "Last year" },
  { key: "allTime" as const, label: "All time" },
];

function MiniChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
          interval="preserveStartEnd"
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: 6,
            fontSize: 12,
          }}
          cursor={{ fill: "hsl(var(--secondary))" }}
        />
        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function Admin() {
  const { user, isLoading: authLoading } = useAuth();

  const { data, isLoading, error } = useQuery<AdminData>({
    queryKey: ["/api/admin/visits"],
    queryFn: () =>
      fetch("/api/admin/visits", { credentials: "include" }).then((r) => {
        if (!r.ok) throw new Error(`${r.status}`);
        return r.json();
      }),
    enabled: !!user && user.email?.toLowerCase() === ADMIN_EMAIL,
    staleTime: 60_000,
  });

  if (authLoading) return null;
  if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return <Redirect to="/dashboard" />;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10">
      <div>
        <h1 className="text-2xl font-serif font-bold">Administrative</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Google login activity — visible only to you.
        </p>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading…</p>
      )}
      {error && (
        <p className="text-sm text-destructive">Failed to load data.</p>
      )}

      {data && (
        <>
          <section>
            <h2 className="text-base font-semibold mb-4">Login counts</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {statCards.map(({ key, label }) => (
                <div
                  key={key}
                  className="rounded-lg border border-border bg-card p-5 flex flex-col gap-1"
                >
                  <span className="text-3xl font-bold font-serif tabular-nums">
                    {data.stats[key]}
                  </span>
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <h2 className="text-base font-semibold">Login graphs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {periods.map(({ key, label }) => (
                <div
                  key={key}
                  className="rounded-lg border border-border bg-card p-5"
                >
                  <p className="text-sm font-medium mb-3">{label}</p>
                  <MiniChart data={data.series[key]} />
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-base font-semibold mb-4">
              Login log ({data.visits.length} entries)
            </h2>
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-secondary text-secondary-foreground">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Gmail</th>
                    <th className="text-left px-4 py-3 font-medium">When</th>
                  </tr>
                </thead>
                <tbody>
                  {data.visits.length === 0 && (
                    <tr>
                      <td
                        colSpan={2}
                        className="px-4 py-6 text-center text-muted-foreground"
                      >
                        No logins recorded yet.
                      </td>
                    </tr>
                  )}
                  {data.visits.map((v, i) => (
                    <tr
                      key={v.id}
                      className={
                        i % 2 === 0
                          ? "bg-background"
                          : "bg-secondary/30"
                      }
                    >
                      <td className="px-4 py-2.5 font-mono text-xs">
                        {v.email ?? "—"}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {new Date(v.visitedAt).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
