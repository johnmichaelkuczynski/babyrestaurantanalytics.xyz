import { Router, type IRouter } from "express";
import { storage } from "../lib/storage";
import { requireLearner } from "../lib/auth";

const router: IRouter = Router();

router.post("/visits", async (_req, res): Promise<void> => {
  try {
    await storage.recordAnonymousVisit();
    res.status(201).json({ recorded: true });
  } catch (error) {
    console.error("Visitor record error:", error);
    res.status(500).json({ error: "Failed to record visitor" });
  }
});

router.get("/admin/visits", requireLearner, async (_req, res): Promise<void> => {
  try {
    const now = Date.now();
    const dayAgo = new Date(now - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const yearAgo = new Date(now - 365 * 24 * 60 * 60 * 1000);

    const [visitList, allTimestamps] = await Promise.all([
      storage.getVisits(500),
      storage.getVisitTimestampsSince(null),
    ]);

    const times = allTimestamps.map((t) => new Date(t).getTime());
    const stats = {
      allTime: times.length,
      last24Hours: times.filter((t) => t >= dayAgo.getTime()).length,
      lastWeek: times.filter((t) => t >= weekAgo.getTime()).length,
      lastMonth: times.filter((t) => t >= monthAgo.getTime()).length,
      lastYear: times.filter((t) => t >= yearAgo.getTime()).length,
    };

    const buildSeries = (
      start: number,
      bucketMs: number,
      buckets: number,
      labelFn: (d: Date) => string,
    ) => {
      const counts = new Array(buckets).fill(0);
      for (const t of times) {
        if (t >= start) {
          const idx = Math.min(
            Math.floor((t - start) / bucketMs),
            buckets - 1,
          );
          counts[idx]++;
        }
      }
      return counts.map((count, i) => ({
        label: labelFn(new Date(start + i * bucketMs)),
        count,
      }));
    };

    const HOUR = 60 * 60 * 1000;
    const DAY = 24 * HOUR;
    const series = {
      last24Hours: buildSeries(now - 24 * HOUR, HOUR, 24, (d) =>
        d.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
      ),
      lastWeek: buildSeries(now - 7 * DAY, DAY, 7, (d) =>
        d.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
      ),
      lastMonth: buildSeries(now - 30 * DAY, DAY, 30, (d) =>
        d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      ),
      lastYear: buildSeries(
        now - 365 * DAY,
        (365 / 12) * DAY,
        12,
        (d) =>
          d.toLocaleDateString("en-US", {
            month: "short",
            year: "2-digit",
          }),
      ),
      allTime: (() => {
        const earliest = times.length ? Math.min(...times) : now;
        const span = Math.max(now - earliest, DAY);
        const buckets = Math.min(
          24,
          Math.max(6, Math.ceil(span / (30 * DAY))),
        );
        return buildSeries(earliest, span / buckets, buckets, (d) =>
          d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "2-digit",
          }),
        );
      })(),
    };

    res.json({
      stats,
      series,
      visits: visitList.map((v) => ({
        id: v.id,
        email: v.email,
        visitedAt: v.visitedAt,
      })),
    });
  } catch (error) {
    console.error("Visitor analytics error:", error);
    res.status(500).json({ error: "Failed to load visitor data" });
  }
});

export default router;