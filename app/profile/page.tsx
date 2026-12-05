"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { useAuthStore } from "@/store/useAuthStore";
import type { LoanType } from "@/types/loan";

export default function ProfileSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [preferredLoanType, setPreferredLoanType] = useState<LoanType>("personal");
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (isInitialized && !user && mode === "development") {
      signInDevDemo();
    }
  }, [isInitialized, user, mode, signInDevDemo]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setMobileNumber(user.mobileNumber || "");
      setPreferredLoanType(user.preferredLoanType || "personal");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      fullName,
      mobileNumber,
      preferredLoanType
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-lendora-navy">
            User Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your applicant profile defaults and inspect active security/persistence settings.
          </p>
        </div>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-lendora-navy">
              Applicant Details
            </h2>
            <Badge variant={mode === "supabase" ? "success" : "teal"}>
              {mode === "supabase" ? "Supabase Connected" : "Development Mode"}
            </Badge>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <FormField id="profile-email" label="Registered Email">
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className={inputBaseClass}
                />
              </FormField>

              <FormField id="profile-name" label="Full Legal Name" required>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputBaseClass}
                />
              </FormField>

              <FormField id="profile-mobile" label="Default Mobile Number">
                <input
                  id="profile-mobile"
                  type="tel"
                  maxLength={10}
                  value={mobileNumber}
                  onChange={(e) =>
                    setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  className={inputBaseClass}
                />
              </FormField>

              <FormField id="profile-loan-type" label="Preferred Default Loan Type">
                <select
                  id="profile-loan-type"
                  value={preferredLoanType}
                  onChange={(e) => setPreferredLoanType(e.target.value as LoanType)}
                  className={inputBaseClass}
                >
                  <option value="personal">Personal Loan</option>
                  <option value="home">Home Loan</option>
                  <option value="business">Business Loan</option>
                </select>
              </FormField>

              {savedBanner && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile preferences updated.
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit">Save Preferences</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-start gap-3 text-xs text-slate-600">
            <ShieldCheck className="h-5 w-5 text-lendora-teal shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-lendora-navy">
                Privacy &amp; Persistence Architecture
              </p>
              <p>
                In Development Mode, non-sensitive application drafts are stored locally for refresh recovery while full PAN/Aadhaar numbers, raw identity documents, and passwords are never written to browser <code>localStorage</code>. Configure Supabase environment variables to enable Row Level Security persistence and private document storage.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
