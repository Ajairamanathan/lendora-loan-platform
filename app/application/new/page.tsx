"use client";

import React, { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";
import type { LoanType } from "@/types/loan";

function NewApplicationInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);
  const createApplication = useLoanStore((s) => s.createApplication);

  const createdRef = useRef(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (!user && mode === "development") {
      signInDevDemo();
      return;
    }
    if (!user && mode === "supabase") {
      router.replace("/login");
      return;
    }
    if (user && !createdRef.current) {
      createdRef.current = true;
      const typeParam = searchParams.get("type");
      const loanType: LoanType =
        typeParam === "home" || typeParam === "business" || typeParam === "personal"
          ? typeParam
          : user.preferredLoanType || "personal";

      const app = createApplication({
        userId: user.id,
        loanType,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber
      });
      router.replace(`/application/${app.id}`);
    }
  }, [isInitialized, user, mode, signInDevDemo, createApplication, router, searchParams]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6">
      <Loader2 className="h-7 w-7 animate-spin text-lendora-teal" />
      <p className="text-sm font-medium text-lendora-navy">
        Initializing your new loan application...
      </p>
    </div>
  );
}

export default function NewApplicationPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-lendora-teal" />
          </div>
        }
      >
        <NewApplicationInner />
      </Suspense>
    </AppShell>
  );
}
