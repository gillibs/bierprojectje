import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { registrationOpen } from "@/lib/users";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center pt-2">
      <div className="glass-panel neon-border w-full p-6 space-y-6">
        <div className="text-center">
          <h2 className="page-title">Welcome to Adega and Forget</h2>
          <p className="page-subtitle">Login to your account</p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          {registrationOpen() ? (
            <>
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-semibold neon-text hover:brightness-125">
                Register here
              </Link>
            </>
          ) : (
            "No account yet? Ask the admin to add you."
          )}
        </p>
      </div>
    </div>
  );
}