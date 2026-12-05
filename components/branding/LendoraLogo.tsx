import React from "react";
import { cn } from "@/lib/utils";

interface LendoraLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LendoraLogo({
  variant = "dark",
  showTagline = false,
  size = "md",
  className
}: LendoraLogoProps) {
  const iconDimension = size === "sm" ? 32 : size === "lg" ? 44 : 36;
  const titleSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={iconDimension}
        height={iconDimension}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Geometric shield outer silhouette */}
        <path
          d="M20 3L34 8.5V19.5C34 28.2 28.05 34.95 20 37.5C11.95 34.95 6 28.2 6 19.5V8.5L20 3Z"
          fill={variant === "light" ? "#1A2C4E" : "#101D35"}
          stroke="#16C7C2"
          strokeWidth="1.75"
        />
        {/* Geometric L stem + subtle checkmark tick */}
        <path
          d="M14.5 11.5V25.5H23.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 21L23 24.5L28.5 16.5"
          stroke="#16C7C2"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight",
            titleSize,
            variant === "light" ? "text-white" : "text-lendora-navy"
          )}
        >
          LENDORA
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[11px] font-medium",
              variant === "light" ? "text-lendora-grey" : "text-slate-500"
            )}
          >
            Your financial journey, made simpler.
          </span>
        )}
      </div>
    </div>
  );
}
