import { Leaderboard } from "@/components/leaderboard/leaderboard";

export default function LeaderboardPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="page-title">Leaderboard</h2>
        <p className="page-subtitle">Only approved drinks count</p>
      </div>
      <Leaderboard />
    </div>
  );
}