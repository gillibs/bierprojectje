import { ActivityFeed } from "@/components/activity/activity-feed";

export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="page-title">Feed</h2>
        <p className="page-subtitle">Check the proof and vote: real or fake?</p>
      </div>
      <ActivityFeed />
    </div>
  );
}