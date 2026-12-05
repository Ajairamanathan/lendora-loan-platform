import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "teal" | "navy" | "success" | "warning" | "danger";

export function Badge({
  variant = "default",
  className,
  children
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  const styles: Record<BadgeVariant, string> = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    teal: "bg-lendora-teal-soft text-teal-900 border-teal-200",
    navy: "bg-lendora-navy text-white border-lendora-navy",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-rose-50 text-rose-800 border-rose-200"
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
