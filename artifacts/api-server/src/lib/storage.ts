import { eq, desc, isNull, or, gte } from "drizzle-orm";
import { db, usersTable, userVisitsTable } from "@workspace/db";

export type User = typeof usersTable.$inferSelect;

export const storage = {
  async getUserById(id: number): Promise<User | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1);
    return rows[0];
  },

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.googleId, googleId))
      .limit(1);
    return rows[0];
  },

  async getUserByEmail(email: string): Promise<User | undefined> {
    const rows = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    return rows[0];
  },

  async createUserWithGoogle(data: {
    username: string;
    googleId: string;
    email: string | null;
    displayName: string | null;
  }): Promise<User> {
    const rows = await db
      .insert(usersTable)
      .values({
        username: data.username,
        googleId: data.googleId,
        email: data.email,
        displayName: data.displayName,
      })
      .returning();
    return rows[0];
  },

  async updateUserGoogle(
    id: number,
    data: { googleId?: string; displayName?: string | null }
  ): Promise<User> {
    const update: Partial<typeof usersTable.$inferInsert> = {};
    if (data.googleId !== undefined) update.googleId = data.googleId;
    if (data.displayName !== undefined) update.displayName = data.displayName;
    const rows = await db
      .update(usersTable)
      .set(update)
      .where(eq(usersTable.id, id))
      .returning();
    return rows[0];
  },

  async recordVisit(userId: number, email: string | null): Promise<void> {
    await db.insert(userVisitsTable).values({ userId, email });
  },

  async getVisits(limit: number): Promise<typeof userVisitsTable.$inferSelect[]> {
    return db
      .select()
      .from(userVisitsTable)
      .orderBy(desc(userVisitsTable.visitedAt))
      .limit(limit);
  },

  async getVisitTimestampsSince(since: Date | null): Promise<string[]> {
    const rows = since
      ? await db
          .select({ visitedAt: userVisitsTable.visitedAt })
          .from(userVisitsTable)
          .where(gte(userVisitsTable.visitedAt, since))
      : await db
          .select({ visitedAt: userVisitsTable.visitedAt })
          .from(userVisitsTable);
    return rows.map((r) => r.visitedAt.toISOString());
  },
};
