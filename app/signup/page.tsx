"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { LendoraLogo } from "@/components/branding/LendoraLogo";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { useAuthStore } from "@/store/useAuthStore";

export default function SignupPage() {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);
  const mode = useAuthStore((s) => s.mode);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const res = await signUp({ email, password, fullName, mobileNumber });
    if (!res.ok) {
      setError(res.error || "Could not create account");
      return;
    }
    if (res.message) {
      setNotice(res.message);
      return;
    }
    router.push("/dashboard");
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <LendoraLogo className="mx-auto justify-center" showTagline />
          <h1 className="mt-5 font-display text-2xl font-bold text-lendora-navy">
            Create your LENDORA account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Save draft loan applications securely and resume across sessions.
          </p>
        </div>

        <Card>
          <CardContent className="space-y-5">
            {mode === "development" && (
              <div className="rounded-xl border border-teal-200 bg-lendora-teal-soft/70 p-3.5 text-xs text-lendora-navy">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 text-teal-700 shrink-0" />
                  <p>
                    <strong>Development Mode:</strong> Creates a local profile session without connecting to Supabase. Passwords are not stored in browser storage.
                  </p>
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

            {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField id="signup-name" label="Full Legal Name" required>
                <input
                  id="signup-name"
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className={inputBaseClass}
                />
              </FormField>

              <FormField id="signup-email" label="Email Address" required>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@example.com"
                  className={inputBaseClass}
                />
              </FormField>

              <FormField id="signup-mobile" label="Mobile Number (Optional)">
                <input
                  id="signup-mobile"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="9876543210"
                  className={inputBaseClass}
                />
              </FormField>

              <FormField
                id="signup-password"
                label="Password"
                required
                hint="Minimum 6 characters"
              >
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className={inputBaseClass}
                />
              </FormField>

              <Button type="submit" className="w-full" size="lg" loading={isLoading}>
                Create Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="text-center text-xs text-slate-600">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-lendora-navy hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
