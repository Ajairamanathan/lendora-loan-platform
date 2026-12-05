"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { TrendingUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import {
  calculateAffordabilitySummary,
  calculateReducingBalanceEmi,
  formatINR
} from "@/lib/calculations/emi";
import { step7Schema } from "@/lib/validation/schemas";
import type {
  Step6LoanRequirementsData,
  Step7FinancialDetailsData
} from "@/types/loan";

interface Step7FinancialDetailsFormProps {
  initialData: Step7FinancialDetailsData;
  step6Data: Step6LoanRequirementsData;
  onAutoSave: (data: Step7FinancialDetailsData) => void;
  onBack: () => void;
  onNext: (data: Step7FinancialDetailsData) => void;
}

export function Step7FinancialDetailsForm({
  initialData,
  step6Data,
  onAutoSave,
  onBack,
  onNext
}: Step7FinancialDetailsFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<Step7FinancialDetailsData>({
    resolver: zodResolver(step7Schema),
    mode: "onBlur",
    defaultValues: initialData
  });

  const hasExistingLoans = watch("hasExistingLoans");
  const monthlyIncome = Number(watch("monthlyIncome") || 0);
  const monthlyExpenses = Number(watch("monthlyExpenses") || 0);
  const existingEmi = hasExistingLoans ? Number(watch("existingEmi") || 0) : 0;
  const otherIncome = Number(watch("otherIncome") || 0);

  const newEmi = calculateReducingBalanceEmi({
    principal: step6Data.loanAmount,
    annualInterestRatePercent: step6Data.illustrativeInterestRate,
    tenureMonths: step6Data.repaymentTenureMonths
  }).monthlyEmi;

  const affordability = calculateAffordabilitySummary({
    monthlyIncome,
    otherIncome,
    monthlyExpenses,
    existingEmi,
    estimatedNewEmi: newEmi
  });

  return (
    <form
      onSubmit={handleSubmit((vals) => {
        onNext({
          ...vals,
          existingEmi: vals.hasExistingLoans ? vals.existingEmi : 0
        });
      })}
      onBlur={() => onAutoSave(watch())}
      className="space-y-6"
      noValidate
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <FormField
            id="s7-monthlyIncome"
            label="Primary Monthly Income (INR)"
            required
            error={errors.monthlyIncome?.message}
          >
            <input
              id="s7-monthlyIncome"
              type="number"
              {...register("monthlyIncome", { valueAsNumber: true })}
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="s7-otherIncome"
            label="Other Monthly Income (INR)"
            hint="Rental, dividends, or secondary income"
            error={errors.otherIncome?.message}
          >
            <input
              id="s7-otherIncome"
              type="number"
              {...register("otherIncome", { valueAsNumber: true })}
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="s7-monthlyExpenses"
            label="Average Monthly Living Expenses (INR)"
            required
            error={errors.monthlyExpenses?.message}
          >
            <input
              id="s7-monthlyExpenses"
              type="number"
              {...register("monthlyExpenses", { valueAsNumber: true })}
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="s7-savings"
            label="Liquid Savings & Deposits (INR)"
            required
            error={errors.savings?.message}
          >
            <input
              id="s7-savings"
              type="number"
              {...register("savings", { valueAsNumber: true })}
              className={inputBaseClass}
            />
          </FormField>

          <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-medium text-lendora-navy cursor-pointer">
              <input
                type="checkbox"
                {...register("hasExistingLoans", {
                  onChange: (e) => {
                    if (!e.target.checked) {
                      setValue("existingEmi", 0, { shouldValidate: true });
                    }
                  }
                })}
                className="h-4 w-4 rounded border-slate-300 text-lendora-teal focus:ring-lendora-teal"
              />
              <span>I currently have active loan or credit EMI obligations</span>
            </label>

            {hasExistingLoans && (
              <FormField
                id="s7-existingEmi"
                label="Total Existing Monthly EMIs (INR)"
                required
                error={errors.existingEmi?.message}
              >
                <input
                  id="s7-existingEmi"
                  type="number"
                  {...register("existingEmi", { valueAsNumber: true })}
                  className={inputBaseClass}
                />
              </FormField>
            )}
          </div>
        </div>

        {/* Affordability Indicator */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-lendora-bg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-lendora-teal" />
                <h3 className="font-display text-base font-semibold text-lendora-navy">
                  Illustrative Affordability
                </h3>
              </div>
              <Badge
                variant={
                  affordability.affordabilityBand === "comfortable"
                    ? "success"
                    : affordability.affordabilityBand === "moderate"
                    ? "warning"
                    : "danger"
                }
              >
                {affordability.affordabilityBand === "comfortable"
                  ? "Comfortable"
                  : affordability.affordabilityBand === "moderate"
                  ? "Moderate"
                  : "Stretched"}
              </Badge>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Gross Monthly Income</dt>
                <dd className="font-semibold text-lendora-navy">
                  {formatINR(affordability.grossMonthlyIncome)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Living Expenses</dt>
                <dd className="font-semibold text-lendora-navy">
                  {formatINR(affordability.monthlyExpenses)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Existing + Illustrative New EMI</dt>
                <dd className="font-semibold text-lendora-navy">
                  {formatINR(affordability.totalMonthlyObligations)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <dt className="font-medium text-slate-700">Estimated Disposable Surplus</dt>
                <dd
                  className={`font-bold ${
                    affordability.disposableMonthlyIncome >= 0
                      ? "text-emerald-700"
                      : "text-rose-600"
                  }`}
                >
                  {formatINR(affordability.disposableMonthlyIncome)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-slate-700">Obligation-to-Income Ratio</dt>
                <dd className="font-bold text-lendora-navy">
                  {affordability.debtToIncomeRatioPercent}%
                </dd>
              </div>
            </dl>

            <p className="text-[11px] text-slate-500">
              Affordability metrics are illustrative only and do not constitute underwriting or credit scoring.
            </p>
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
