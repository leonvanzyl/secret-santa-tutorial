import { db } from "@/lib/db";
import { activityLog } from "@/lib/db/schema";

/**
 * Record something the app did, in its own words (`group.created`, `names.drawn`).
 * Never pass match details: who drew whom must not reach the log.
 */
export async function logActivity(
  action: string,
  detail?: Record<string, unknown>,
  userId?: string | null,
) {
  try {
    await db.insert(activityLog).values({ action, detail, userId: userId ?? null });
  } catch (error) {
    // Logging must never break the thing being logged.
    console.error("activity log write failed", action, error);
  }
}
