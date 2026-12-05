"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Info, Mail } from "lucide-react";
import { LendoraLogo } from "@/components/branding/LendoraLogo";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabaseEnabled = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentMessage(null);

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!supabaseEnabled) {
      setSentMessage(
        "Development Mode notice: Password reset emails are only dispatched when Supabase Auth is configured. Use the Development Demo Profile on the Sign In page to continue testing."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Authentication service is unavailable.");
        return;
      }
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`
      });
      if (resetError) {
        setError(resetError.message);
      } else {
        setSentMessage(
          `If an account exists for ${email}, a password reset link has been sent.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <LendoraLogo className="mx-auto justify-center" />
          <h1 className="mt-5 font-display text-2xl font-bold text-lendora-navy">
            Reset your password
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your registered email address to request recovery instructions.
          </p>
        </div>

        <Card>
          <CardContent className="space-y-4">
            {!supabaseEnabled && (
              <div className="rounded-xl border border-teal-200 bg-lendora-teal-soft/70 p-3.5 text-xs text-lendora-navy flex items-start gap-2">
                <Info className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <p>
                  Running in <strong>Development Mode</strong>. Email delivery requires Supabase configuration in <code>.env.local</code>.
                </p>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {sentMessage && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{sentMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField id="reset-email" label="Email Address" required>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className={`${inputBaseClass} pl-9`}
                  />
                </div>
              </FormField>

              <Button type="submit" className="w-full" size="lg" loading={loading}>
                Request Reset Link
              </Button>
            </form>

            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-1.5 w-full text-xs font-medium text-slate-600 hover:text-lendora-navy pt-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign in
            </Link>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
