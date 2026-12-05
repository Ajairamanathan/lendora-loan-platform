import type { LoanType } from "@/types/loan";

export interface EmiCalculationInput {
  principal: number;
  annualInterestRatePercent: number;
  tenureMonths: number;
}

export interface EmiCalculationResult {
  monthlyEmi: number;
  totalPayable: number;
  totalInterest: number;
  principal: number;
  annualInterestRatePercent: number;
  tenureMonths: number;
  isIllustrative: true;
}

export interface AffordabilitySummary {
  grossMonthlyIncome: number;
  monthlyExpenses: number;
  existingEmi: number;
  estimatedNewEmi: number;
  totalMonthlyObligations: number;
  disposableMonthlyIncome: number;
  debtToIncomeRatioPercent: number;
  affordabilityBand: "comfortable" | "moderate" | "stretched";
  isIllustrative: true;
}

export const ILLUSTRATIVE_DEFAULT_RATES: Record<LoanType, number> = {
  personal: 11.5,
  home: 8.75,
  business: 13.25
};

export const LOAN_LIMITS: Record<
  LoanType,
  { minAmount: number; maxAmount: number; minTenure: number; maxTenure: number }
> = {
  personal: {
    minAmount: 25000,
    maxAmount: 4000000,
    minTenure: 6,
    maxTenure: 60
  },
  home: {
    minAmount: 300000,
    maxAmount: 50000000,
    minTenure: 12,
    maxTenure: 360
  },
  business: {
    minAmount: 100000,
    maxAmount: 25000000,
    minTenure: 12,
    maxTenure: 120
  }
};

/**
 * Standard reducing-balance EMI formula:
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * Handles zero-interest (r === 0) and non-positive principal/tenure safely.
 * Values returned are strictly illustrative estimates.
 */
export function calculateReducingBalanceEmi(
  input: EmiCalculationInput
): EmiCalculationResult {
  const principal = Math.max(0, Number.isFinite(input.principal) ? input.principal : 0);
  const annualRate = Math.max(
    0,
    Number.isFinite(input.annualInterestRatePercent) ? input.annualInterestRatePercent : 0
  );
  const tenureMonths = Math.max(
    1,
    Math.round(Number.isFinite(input.tenureMonths) ? input.tenureMonths : 1)
  );

  if (principal === 0) {
    return {
      monthlyEmi: 0,
      totalPayable: 0,
      totalInterest: 0,
      principal: 0,
      annualInterestRatePercent: annualRate,
      tenureMonths,
      isIllustrative: true
    };
  }

  const monthlyRate = annualRate / 12 / 100;

  let rawEmi: number;
  if (monthlyRate === 0) {
    rawEmi = principal / tenureMonths;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, tenureMonths);
    rawEmi = (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const monthlyEmi = Math.round(rawEmi);
  const totalPayable = Math.round(rawEmi * tenureMonths);
  const totalInterest = Math.max(0, totalPayable - Math.round(principal));

  return {
    monthlyEmi,
    totalPayable,
    totalInterest,
    principal: Math.round(principal),
    annualInterestRatePercent: annualRate,
    tenureMonths,
    isIllustrative: true
  };
}

export function calculateAffordabilitySummary(params: {
  monthlyIncome: number;
  otherIncome: number;
  monthlyExpenses: number;
  existingEmi: number;
  estimatedNewEmi: number;
}): AffordabilitySummary {
  const grossMonthlyIncome = Math.max(0, params.monthlyIncome) + Math.max(0, params.otherIncome);
  const monthlyExpenses = Math.max(0, params.monthlyExpenses);
  const existingEmi = Math.max(0, params.existingEmi);
  const estimatedNewEmi = Math.max(0, params.estimatedNewEmi);
  const totalMonthlyObligations = existingEmi + estimatedNewEmi;
  const disposableMonthlyIncome = Math.round(
    grossMonthlyIncome - monthlyExpenses - totalMonthlyObligations
  );

  const debtToIncomeRatioPercent =
    grossMonthlyIncome > 0
      ? Math.round((totalMonthlyObligations / grossMonthlyIncome) * 1000) / 10
      : 100;

  let affordabilityBand: AffordabilitySummary["affordabilityBand"] = "comfortable";
  if (debtToIncomeRatioPercent > 55 || disposableMonthlyIncome < 0) {
    affordabilityBand = "stretched";
  } else if (debtToIncomeRatioPercent > 40) {
    affordabilityBand = "moderate";
  }

  return {
    grossMonthlyIncome: Math.round(grossMonthlyIncome),
    monthlyExpenses: Math.round(monthlyExpenses),
    existingEmi: Math.round(existingEmi),
    estimatedNewEmi: Math.round(estimatedNewEmi),
    totalMonthlyObligations: Math.round(totalMonthlyObligations),
    disposableMonthlyIncome,
    debtToIncomeRatioPercent,
    affordabilityBand,
    isIllustrative: true
  };
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Math.round(amount));
}
