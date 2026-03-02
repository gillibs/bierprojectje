import { Leaderboard } from "@/components/leaderboard/leaderboard";

export default function LeaderboardPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground">Top drinkers</p>
      </div>
      <Leaderboard />
    </div>
  );
}