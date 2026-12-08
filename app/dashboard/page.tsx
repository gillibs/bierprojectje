import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DrinkButtons } from "@/components/dashboard/drink-buttons";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="page-title">Cheers, {user.username}!</h2>
        <p className="page-subtitle">Tap a drink and snap the proof</p>
      </div>
      <DrinkButtons />
    </div>
  );
}