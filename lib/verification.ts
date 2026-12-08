import { prisma } from "./prisma";
import { updateStatsForDrink } from "./stats";
import { checkAndAwardBadges } from "./badges";

/** Number of votes (from other people) after which a drink is decided by majority. */
export const VOTES_NEEDED = 3;

export type DrinkStatus = "PENDING" | "APPROVED" | "REJECTED";

/**
 * Move a pending drink log to APPROVED or REJECTED.
 * Only the first call that flips the status awards points, so double votes
 * or simultaneous requests can never award points twice.
 */
export async function resolveDrinkLog(drinkLogId: string, approve: boolean): Promise<DrinkStatus | null> {
  const status: DrinkStatus = approve ? "APPROVED" : "REJECTED";
  const result = await prisma.drinkLog.updateMany({
    where: { id: drinkLogId, status: "PENDING" },
    data: { status },
  });
  if (result.count === 0) return null; // already decided

  if (approve) {
    const log = await prisma.drinkLog.findUnique({ where: { id: drinkLogId } });
    if (log) {
      await updateStatsForDrink(log.userId, log.points, log.createdAt);
      await checkAndAwardBadges(log.userId);
    }
  }
  return status;
}

/** Check the votes on a drink log and decide it once enough votes are in. */
export async function evaluateVotes(drinkLogId: string): Promise<DrinkStatus | null> {
  const votes = await prisma.vote.findMany({ where: { drinkLogId } });
  if (votes.length < VOTES_NEEDED) return null;
  const yes = votes.filter((v) => v.approve).length;
  const no = votes.length - yes;
  return resolveDrinkLog(drinkLogId, yes > no);
}
