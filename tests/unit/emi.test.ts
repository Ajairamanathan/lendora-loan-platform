import { describe, expect, it } from "vitest";
import {
  calculateAffordabilitySummary,
  calculateReducingBalanceEmi,
  formatINR
} from "@/lib/calculations/emi";

describe("Reducing-Balance EMI Calculator", () => {
  it("calculates standard monthly EMI accurately", () => {
    const res = calculateReducingBalanceEmi({
      principal: 500000,
      annualInterestRatePercent: 12,
      tenureMonths: 12
    });
    // P=500000, r=0.01, n=12 => ~44,424
    expect(res.monthlyEmi).toBe(44424);
    expect(res.totalPayable).toBeGreaterThan(500000);
    expect(res.totalInterest).toBe(res.totalPayable - 500000);
    expect(res.isIllustrative).toBe(true);
  });

  it("handles zero-interest rate safely without NaN or Infinity", () => {
    const res = calculateReducingBalanceEmi({
      principal: 120000,
      annualInterestRatePercent: 0,
      tenureMonths: 12
    });
    expect(res.monthlyEmi).toBe(10000);
    expect(res.totalInterest).toBe(0);
    expect(res.totalPayable).toBe(120000);
  });

  it("handles zero principal safely", () => {
    const res = calculateReducingBalanceEmi({
      principal: 0,
      annualInterestRatePercent: 10.5,
      tenureMonths: 24
    });
    expect(res.monthlyEmi).toBe(0);
    expect(res.totalInterest).toBe(0);
    expect(res.totalPayable).toBe(0);
  });

  it("computes illustrative affordability bands correctly", () => {
    const comfortable = calculateAffordabilitySummary({
      monthlyIncome: 100000,
      otherIncome: 0,
      monthlyExpenses: 25000,
      existingEmi: 5000,
      estimatedNewEmi: 20000
    });
    expect(comfortable.debtToIncomeRatioPercent).toBe(25);
    expect(comfortable.disposableMonthlyIncome).toBe(50000);
    expect(comfortable.affordabilityBand).toBe("comfortable");

    const stretched = calculateAffordabilitySummary({
      monthlyIncome: 50000,
      otherIncome: 0,
      monthlyExpenses: 20000,
      existingEmi: 15000,
      estimatedNewEmi: 20000
    });
    expect(stretched.debtToIncomeRatioPercent).toBe(70);
    expect(stretched.affordabilityBand).toBe("stretched");
  });

  it("formats INR values cleanly", () => {
    expect(formatINR(500000)).toContain("5,00,000");
  });
});
