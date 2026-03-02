import { ActivityFeed } from "@/components/activity/activity-feed";

export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Activity Feed</h1>
        <p className="text-muted-foreground">Recent drink activities</p>
      </div>
      <ActivityFeed />
    </div>
  );
}