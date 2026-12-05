"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Home,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  calculateReducingBalanceEmi,
  formatINR,
  ILLUSTRATIVE_DEFAULT_RATES,
  LOAN_LIMITS
} from "@/lib/calculations/emi";
import type { LoanType } from "@/types/loan";

const LOAN_CARDS: Array<{
  type: LoanType;
  title: string;
  subtitle: string;
  rate: string;
  maxTenure: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    type: "personal",
    title: "Personal Loan",
    subtitle: "Flexible funds for medical, travel, or debt consolidation",
    rate: `From ${ILLUSTRATIVE_DEFAULT_RATES.personal}% p.a. (illustrative)`,
    maxTenure: "6 to 60 months",
    highlights: ["Employer & salary verification", "Minimal KYC upload", "Dynamic EMI preview"],
    icon: UserCheck
  },
  {
    type: "home",
    title: "Home Loan",
    subtitle: "Structured financing for apartments, villas, or construction",
    rate: `From ${ILLUSTRATIVE_DEFAULT_RATES.home}% p.a. (illustrative)`,
    maxTenure: "12 to 360 months",
    highlights: ["Property valuation & down payment checks", "Long-tenure affordability", "Property document upload"],
    icon: Home
  },
  {
    type: "business",
    title: "Business Loan",
    subtitle: "Working capital and expansion support for registered enterprises",
    rate: `From ${ILLUSTRATIVE_DEFAULT_RATES.business}% p.a. (illustrative)`,
    maxTenure: "12 to 120 months",
    highlights: ["Registration & turnover intake", "Vintage & entity type rules", "Business proof support"],
    icon: Briefcase
  }
];

export default function LandingPage() {
  const [loanType, setLoanType] = useState<LoanType>("personal");
  const [amount, setAmount] = useState<number>(500000);
  const [tenureMonths, setTenureMonths] = useState<number>(36);

  const limits = LOAN_LIMITS[loanType];
  const rate = ILLUSTRATIVE_DEFAULT_RATES[loanType];
  const emiResult = calculateReducingBalanceEmi({
    principal: amount,
    annualInterestRatePercent: rate,
    tenureMonths
  });

  const handleSwitchType = (nextType: LoanType) => {
    setLoanType(nextType);
    const nextLimits = LOAN_LIMITS[nextType];
    if (nextType === "home") {
      setAmount(4500000);
      setTenureMonths(240);
    } else if (nextType === "business") {
      setAmount(1500000);
      setTenureMonths(48);
    } else {
      setAmount(Math.min(nextLimits.maxAmount, Math.max(nextLimits.minAmount, 500000)));
      setTenureMonths(36);
    }
  };

  return (
    <AppShell>
      {/* Hero Section */}
      <section className="bg-lendora-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="teal" className="px-3 py-1 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Smart 11-Stage Loan Application Experience
            </Badge>

            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Your financial journey,{" "}
              <span className="text-lendora-teal">made simpler.</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Apply for Personal, Home, or Business loans through an adaptive,
              validation-first intake workflow with instant illustrative EMI calculations,
              auto-saved drafts, browser-side document compression, and e-signature capture.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href={`/application/new?type=${loanType}`}>
                <Button variant="secondary" size="lg">
                  Start Loan Application
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-slate-600 bg-transparent text-white hover:bg-lendora-navy-light hover:text-white"
                >
                  Open Application Dashboard
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 text-xs text-slate-300 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-lendora-teal shrink-0" />
                <span>Masked KYC &amp; zero raw localStorage secrets</span>
              </div>
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-lendora-teal shrink-0" />
                <span>Client-side image compression &amp; PDF preview</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-lendora-teal shrink-0" />
                <span>Supabase RLS &amp; private bucket ready</span>
              </div>
            </div>
          </div>

          {/* Interactive EMI Estimator */}
          <div className="lg:col-span-5">
            <Card className="border-slate-700/60 bg-white text-lendora-navy shadow-elevated">
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lendora-teal-soft text-lendora-navy">
                      <Calculator className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-semibold">
                        Quick Illustrative EMI Estimator
                      </h2>
                      <p className="text-xs text-slate-500">
                        Reducing-balance formula estimate
                      </p>
                    </div>
                  </div>
                  <Badge variant="default">Illustrative</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
                  {(["personal", "home", "business"] as LoanType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleSwitchType(t)}
                      className={`rounded-lg py-2 text-xs font-semibold capitalize transition-colors ${
                        loanType === t
                          ? "bg-lendora-navy text-white shadow-xs"
                          : "text-slate-600 hover:text-lendora-navy"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-600">Loan Amount</span>
                    <span className="font-semibold text-lendora-navy">
                      {formatINR(amount)}
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label="Illustrative loan amount"
                    min={limits.minAmount}
                    max={limits.maxAmount}
                    step={loanType === "home" ? 100000 : 25000}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full accent-lendora-teal"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-600">Tenure</span>
                    <span className="font-semibold text-lendora-navy">
                      {tenureMonths} months ({(tenureMonths / 12).toFixed(1)} yrs)
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label="Illustrative tenure in months"
                    min={limits.minTenure}
                    max={limits.maxTenure}
                    step={6}
                    value={tenureMonths}
                    onChange={(e) => setTenureMonths(Number(e.target.value))}
                    className="w-full accent-lendora-teal"
                  />
                </div>

                <div className="rounded-xl bg-lendora-bg p-4 border border-slate-200/80">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      Estimated Monthly EMI
                    </span>
                    <span className="font-display text-2xl font-bold text-lendora-navy">
                      {formatINR(emiResult.monthlyEmi)}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs">
                    <div>
                      <span className="text-slate-500">Illustrative Rate</span>
                      <p className="font-semibold text-lendora-navy">{rate}% p.a.</p>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500">Total Interest</span>
                      <p className="font-semibold text-lendora-navy">
                        {formatINR(emiResult.totalInterest)}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  Note: Interest rates and EMI figures are illustrative estimates only and do not represent a credit assessment or bank offer.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Loan Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-lendora-navy sm:text-3xl">
              Tailored Workflows for Every Goal
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Our conditional field engine adapts requirements, documents, and validations dynamically to your chosen loan type.
            </p>
          </div>
          <Link href="/application/new">
            <Button variant="outline" size="sm">
              Compare &amp; Apply
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {LOAN_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.type} className="flex flex-col justify-between transition-shadow hover:shadow-elevated">
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lendora-teal-soft text-lendora-navy">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="default">{card.maxTenure}</Badge>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-lendora-navy">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{card.subtitle}</p>
                  </div>
                  <p className="text-xs font-semibold text-teal-800">{card.rate}</p>
                  <ul className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    {card.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-lendora-teal shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/application/new?type=${card.type}`} className="block pt-2">
                    <Button variant="primary" className="w-full">
                      Apply for {card.title}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
