import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { registrationOpen } from "@/lib/users";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="flex flex-col items-center pt-2">
      <div className="glass-panel neon-border w-full p-6 space-y-6">
        <div className="text-center">
          <h2 className="page-title">Join Adega and Forget</h2>
          <p className="page-subtitle">Create your account</p>
        </div>
        {registrationOpen() ? (
          <RegisterForm />
        ) : (
          <p className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-sm text-muted-foreground">
            Sign-up is closed. Ask the admin to create an account for you.
          </p>
        )}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold neon-text hover:brightness-125">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}