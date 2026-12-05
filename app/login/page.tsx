"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Info, Lock, Mail } from "lucide-react";
import { LendoraLogo } from "@/components/branding/LendoraLogo";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { useAuthStore } from "@/store/useAuthStore";

export default function LoginPage() {
  const router = useRouter();
  const signIn = useAuthStore((s) => s.signIn);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);
  const mode = useAuthStore((s) => s.mode);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await signIn(email, password);
    if (!res.ok) {
      setError(res.error || "Sign in failed");
      return;
    }
    router.push("/dashboard");
  };

  const handleDemoLogin = () => {
    signInDevDemo();
    router.push("/dashboard");
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <LendoraLogo className="mx-auto justify-center" showTagline />
          <h1 className="mt-5 font-display text-2xl font-bold text-lendora-navy">
            Sign in to your account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your saved loan drafts, documents, and pre-approval summaries.
          </p>
        </div>

        <Card>
          <CardContent className="space-y-5">
            {mode === "development" && (
              <div className="rounded-xl border border-teal-200 bg-lendora-teal-soft/70 p-3.5 text-xs text-lendora-navy">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 text-teal-700 shrink-0" />
                  <div>
                    <p className="font-semibold">Development Mode Authentication</p>
                    <p className="mt-0.5 text-slate-700">
                      Supabase environment variables are not configured. Sign-in uses a local development session (passwords are never stored).
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField id="login-email" label="Email Address" required>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className={`${inputBaseClass} pl-9`}
                  />
                </div>
              </FormField>

              <FormField id="login-password" label="Password" required>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${inputBaseClass} pl-9`}
                  />
                </div>
              </FormField>

              <div className="flex items-center justify-between text-xs">
                <Badge variant={mode === "supabase" ? "success" : "teal"}>
                  {mode === "supabase" ? "Supabase Auth" : "Dev Session Mode"}
                </Badge>
                <Link
                  href="/forgot-password"
                  className="font-medium text-teal-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" className="w-full" size="lg" loading={isLoading}>
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {mode === "development" && (
              <div className="border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleDemoLogin}
                >
                  Continue with Development Demo Profile
                </Button>
              </div>
            )}

            <p className="text-center text-xs text-slate-600">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-semibold text-lendora-navy hover:underline">
                Create a LENDORA account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
