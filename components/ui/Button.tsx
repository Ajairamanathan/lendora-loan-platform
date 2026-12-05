import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-lendora-navy text-white hover:bg-lendora-navy-light focus-visible:ring-lendora-teal shadow-sm",
      secondary:
        "bg-lendora-teal text-lendora-navy hover:bg-lendora-teal-dark hover:text-white focus-visible:ring-lendora-navy font-semibold shadow-sm",
      outline:
        "border border-slate-300 bg-white text-lendora-navy hover:bg-slate-50 focus-visible:ring-lendora-teal",
      ghost:
        "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-lendora-navy focus-visible:ring-lendora-teal",
      danger:
        "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500 shadow-sm"
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-sm rounded-lg",
      md: "h-10 px-4.5 text-sm rounded-xl",
      lg: "h-12 px-6 text-base rounded-xl"
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 px-4",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
