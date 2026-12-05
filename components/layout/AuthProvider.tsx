"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((s) => s.initialize);
  const user = useAuthStore((s) => s.user);
  const loadApplications = useLoanStore((s) => s.loadApplications);
  const loadedForUserId = useLoanStore((s) => s.loadedForUserId);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (user?.id && loadedForUserId !== user.id) {
      void loadApplications(user.id);
    }
  }, [user?.id, loadedForUserId, loadApplications]);

  return <>{children}</>;
}
