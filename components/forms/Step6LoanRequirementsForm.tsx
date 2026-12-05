"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import {
  calculateReducingBalanceEmi,
  formatINR,
  LOAN_LIMITS
} from "@/lib/calculations/emi";
import { buildStep6Schema } from "@/lib/validation/schemas";
import type { LoanType, Step6LoanRequirementsData } from "@/types/loan";

interface Step6LoanRequirementsFormProps {
  loanType: LoanType;
  initialData: Step6LoanRequirementsData;
  onAutoSave: (data: Step6LoanRequirementsData) => void;
  onBack: () => void;
  onNext: (data: Step6LoanRequirementsData) => void;
}

export function Step6LoanRequirementsForm({
  loanType,
  initialData,
  onAutoSave,
  onBack,
  onNext
}: Step6LoanRequirementsFormProps) {
  const limits = LOAN_LIMITS[loanType];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<Step6LoanRequirementsData>({
    resolver: zodResolver(buildStep6Schema(loanType)),
    mode: "onBlur",
    defaultValues: initialData
  });

  const loanAmount = Number(watch("loanAmount") || 0);
  const tenureMonths = Number(watch("repaymentTenureMonths") || 1);
  const rate = Number(watch("illustrativeInterestRate") || 0);

  const emiResult = calculateReducingBalanceEmi({
    principal: loanAmount,
    annualInterestRatePercent: rate,
    tenureMonths
  });

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      onBlur={() => onAutoSave(watch())}
      className="space-y-6"
      noValidate
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <FormField
            id="s6-loanAmount"
            label="Loan Amount (INR)"
            required
            hint={`Allowed: ${formatINR(limits.minAmount)} – ${formatINR(limits.maxAmount)}`}
            error={errors.loanAmount?.message}
          >
            <input
              id="s6-loanAmount"
              type="number"
              {...register("loanAmount", { valueAsNumber: true })}
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="s6-loanPurpose"
            label="Loan Purpose"
            required
            error={errors.loanPurpose?.message}
          >
            <input
              id="s6-loanPurpose"
              type="text"
              {...register("loanPurpose")}
              className={inputBaseClass}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="s6-tenure"
              label="Repayment Tenure (Months)"
              required
              hint={`${limits.minTenure} – ${limits.maxTenure} months`}
              error={errors.repaymentTenureMonths?.message}
            >
              <input
                id="s6-tenure"
                type="number"
                {...register("repaymentTenureMonths", { valueAsNumber: true })}
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="s6-rate"
              label="Illustrative Interest Rate (% p.a.)"
              required
              hint="Scenario estimate only"
              error={errors.illustrativeInterestRate?.message}
            >
              <input
                id="s6-rate"
                type="number"
                step="0.05"
                {...register("illustrativeInterestRate", { valueAsNumber: true })}
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <FormField
            id="s6-preferredEmi"
            label="Preferred Monthly EMI Budget (INR)"
            required
            hint={`Calculated illustrative EMI is ${formatINR(emiResult.monthlyEmi)}`}
            error={errors.preferredMonthlyEmi?.message}
          >
            <input
              id="s6-preferredEmi"
              type="number"
              {...register("preferredMonthlyEmi", { valueAsNumber: true })}
              className={inputBaseClass}
            />
          </FormField>
        </div>

        {/* Live Reducing-Balance EMI Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-lendora-navy p-5 text-white space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-lendora-teal" />
                <h3 className="font-display text-base font-semibold">
                  Illustrative EMI Preview
                </h3>
              </div>
              <Badge variant="teal">Estimate</Badge>
            </div>

            <div className="rounded-xl bg-lendora-navy-light p-4">
              <span className="text-xs text-slate-300">Estimated Monthly EMI</span>
              <p
                data-testid="calculated-emi-value"
                className="mt-1 font-display text-3xl font-bold text-lendora-teal"
              >
                {formatINR(emiResult.monthlyEmi)}
              </p>
              <p className="mt-1 text-[11px] text-slate-300">
                At {emiResult.annualInterestRatePercent}% p.a. illustrative reducing balance over {emiResult.tenureMonths} months
              </p>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-slate-700/70 pb-2">
                <dt className="text-slate-300">Principal Amount</dt>
                <dd className="font-semibold">{formatINR(emiResult.principal)}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-700/70 pb-2">
                <dt className="text-slate-300">Total Illustrative Interest</dt>
                <dd className="font-semibold">{formatINR(emiResult.totalInterest)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-300">Total Illustrative Payable</dt>
                <dd className="font-semibold text-lendora-teal">
                  {formatINR(emiResult.totalPayable)}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl bg-lendora-navy-dark/70 p-3 text-[11px] text-slate-300 flex items-start gap-2">
              <Info className="h-4 w-4 text-lendora-teal shrink-0 mt-0.5" />
              <span>
                Interest rates and EMI values are illustrative estimates for planning only, not a binding lender offer.
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-5">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" size="lg">
          Save &amp; Continue
        </Button>
      </div>
    </form>
  );
}
