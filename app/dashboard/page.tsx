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
        <h1 className="text-2xl font-bold">Welcome, {user.username}!</h1>
        <p className="text-muted-foreground">Log your drinks below</p>
      </div>
      <DrinkButtons />
    </div>
  );
}