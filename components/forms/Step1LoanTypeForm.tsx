"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, Home, Info, UserCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { formatINR, LOAN_LIMITS } from "@/lib/calculations/emi";
import { LOAN_TYPE_DEFAULTS } from "@/lib/loan/conditionalEngine";
import { buildStep1Schema } from "@/lib/validation/schemas";
import { cn } from "@/lib/utils";
import type { LoanType, Step1LoanTypeData } from "@/types/loan";

const LOAN_OPTIONS: Array<{
  type: LoanType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    type: "personal",
    label: "Personal Loan",
    desc: "Salaried or self-employed personal financing",
    icon: UserCheck
  },
  {
    type: "home",
    label: "Home Loan",
    desc: "Residential property purchase & financing",
    icon: Home
  },
  {
    type: "business",
    label: "Business Loan",
    desc: "Enterprise working capital & expansion",
    icon: Briefcase
  }
];

interface Step1LoanTypeFormProps {
  initialData: Step1LoanTypeData;
  onChangeLoanType: (loanType: LoanType) => void;
  onAutoSave: (data: Step1LoanTypeData) => void;
  onNext: (data: Step1LoanTypeData) => void;
}

export function Step1LoanTypeForm({
  initialData,
  onChangeLoanType,
  onAutoSave,
  onNext
}: Step1LoanTypeFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<Step1LoanTypeData>({
    resolver: zodResolver(buildStep1Schema()),
    mode: "onBlur",
    defaultValues: initialData
  });

  const selectedType = watch("loanType");
  const limits = LOAN_LIMITS[selectedType];

  const handleSelectLoanType = (type: LoanType) => {
    if (type === selectedType) return;
    const defaults = LOAN_TYPE_DEFAULTS[type];
    setValue("loanType", type, { shouldValidate: true });
    setValue("loanPurpose", defaults.purpose, { shouldValidate: true });
    setValue("requestedAmount", defaults.amount, { shouldValidate: true });
    setValue("loanTenureMonths", defaults.tenureMonths, { shouldValidate: true });
    onChangeLoanType(type);
  };

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      onBlur={() => {
        const vals = watch();
        onAutoSave(vals);
      }}
      className="space-y-6"
      noValidate
    >
      <div>
        <span className="block text-sm font-medium text-lendora-navy mb-2.5">
          Select Loan Type <span className="text-rose-600">*</span>
        </span>
        <div className="grid gap-3 sm:grid-cols-3">
          {LOAN_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selectedType === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => handleSelectLoanType(opt.type)}
                data-testid={`loan-type-${opt.type}`}
                className={cn(
                  "flex flex-col items-start rounded-2xl border p-4 text-left transition-all",
                  active
                    ? "border-lendora-teal bg-lendora-teal-soft/60 ring-2 ring-lendora-teal/30"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl",
                    active
                      ? "bg-lendora-navy text-lendora-teal"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-3 font-display text-sm font-semibold text-lendora-navy">
                  {opt.label}
                </span>
                <span className="mt-1 text-xs text-slate-600">{opt.desc}</span>
              </button>
            );
          })}
        </div>
        {errors.loanType && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.loanType.message}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-lendora-bg p-3.5 text-xs text-slate-600 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-lendora-teal shrink-0 mt-0.5" />
        <span>
          Switching loan types updates conditional employment/property/business fields, clears irrelevant loan-specific data, and recalculates completion automatically.
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="loanPurpose"
          label="Loan Purpose"
          required
          error={errors.loanPurpose?.message}
          className="sm:col-span-2"
        >
          <input
            id="loanPurpose"
            type="text"
            {...register("loanPurpose")}
            placeholder="e.g., Home renovation, property purchase, working capital"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="requestedAmount"
          label="Requested Loan Amount (INR)"
          required
          hint={`Allowed range: ${formatINR(limits.minAmount)} – ${formatINR(limits.maxAmount)}`}
          error={errors.requestedAmount?.message}
        >
          <input
            id="requestedAmount"
            type="number"
            {...register("requestedAmount", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="loanTenureMonths"
          label="Preferred Loan Tenure (Months)"
          required
          hint={`Allowed tenure: ${limits.minTenure} to ${limits.maxTenure} months`}
          error={errors.loanTenureMonths?.message}
        >
          <input
            id="loanTenureMonths"
            type="number"
            {...register("loanTenureMonths", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <Button type="submit" size="lg">
          Save &amp; Continue
        </Button>
      </div>
    </form>
  );
}
