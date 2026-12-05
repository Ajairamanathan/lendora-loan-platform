"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, Building2, Home } from "lucide-react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { formatINR } from "@/lib/calculations/emi";
import {
  businessStep5Schema,
  homeStep5Schema,
  personalStep5Schema
} from "@/lib/validation/schemas";
import type {
  BusinessDetailsData,
  HomeEmploymentAndPropertyData,
  LoanType,
  PersonalEmploymentData,
  Step5ConditionalData
} from "@/types/loan";

interface Step5ConditionalFormProps {
  loanType: LoanType;
  initialData: Step5ConditionalData;
  onAutoSave: (data: Step5ConditionalData) => void;
  onBack: () => void;
  onNext: (data: Step5ConditionalData) => void;
}

function PersonalSubForm({
  initial,
  onAutoSave,
  onBack,
  onNext
}: {
  initial: PersonalEmploymentData;
  onAutoSave: (data: Step5ConditionalData) => void;
  onBack: () => void;
  onNext: (data: Step5ConditionalData) => void;
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<PersonalEmploymentData>({
    resolver: zodResolver(personalStep5Schema),
    mode: "onBlur",
    defaultValues: initial
  });

  return (
    <form
      onSubmit={handleSubmit((vals) => onNext({ personal: vals }))}
      onBlur={() => onAutoSave({ personal: watch() })}
      className="space-y-5"
      noValidate
    >
      <div className="flex items-center justify-between rounded-xl bg-lendora-bg px-4 py-3 border border-slate-200">
        <div className="flex items-center gap-2.5">
          <Briefcase className="h-5 w-5 text-lendora-teal" />
          <span className="text-sm font-semibold text-lendora-navy">
            Personal Loan — Employment Profile
          </span>
        </div>
        <Badge variant="teal">Personal Flow</Badge>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="p-employmentType"
          label="Employment Type"
          required
          error={errors.employmentType?.message}
        >
          <select
            id="p-employmentType"
            {...register("employmentType")}
            className={inputBaseClass}
          >
            <option value="salaried">Salaried Employee</option>
            <option value="self_employed_professional">Self-Employed Professional</option>
            <option value="self_employed_business">Self-Employed Business</option>
            <option value="other">Other</option>
          </select>
        </FormField>

        <FormField
          id="p-employerName"
          label="Employer Name"
          required
          error={errors.employerName?.message}
        >
          <input
            id="p-employerName"
            type="text"
            {...register("employerName")}
            placeholder="e.g., Infosys Technologies Ltd"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="p-jobTitle"
          label="Job Title / Designation"
          required
          error={errors.jobTitle?.message}
        >
          <input
            id="p-jobTitle"
            type="text"
            {...register("jobTitle")}
            placeholder="e.g., Senior Product Analyst"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="p-yearsEmployed"
          label="Years Employed"
          required
          error={errors.yearsEmployed?.message}
        >
          <input
            id="p-yearsEmployed"
            type="number"
            step="0.5"
            {...register("yearsEmployed", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="p-monthlySalary"
          label="Net Monthly Salary (INR)"
          required
          hint="Minimum ₹10,000"
          error={errors.monthlySalary?.message}
          className="sm:col-span-2"
        >
          <input
            id="p-monthlySalary"
            type="number"
            {...register("monthlySalary", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>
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

function HomeSubForm({
  initial,
  onAutoSave,
  onBack,
  onNext
}: {
  initial: HomeEmploymentAndPropertyData;
  onAutoSave: (data: Step5ConditionalData) => void;
  onBack: () => void;
  onNext: (data: Step5ConditionalData) => void;
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<HomeEmploymentAndPropertyData>({
    resolver: zodResolver(homeStep5Schema),
    mode: "onBlur",
    defaultValues: initial
  });

  const propVal = watch("propertyEstimatedValue") || 0;
  const downPay = watch("downPayment") || 0;
  const impliedFinancing = Math.max(0, propVal - downPay);

  return (
    <form
      onSubmit={handleSubmit((vals) => onNext({ home: vals }))}
      onBlur={() => onAutoSave({ home: watch() })}
      className="space-y-5"
      noValidate
    >
      <div className="flex items-center justify-between rounded-xl bg-lendora-bg px-4 py-3 border border-slate-200">
        <div className="flex items-center gap-2.5">
          <Home className="h-5 w-5 text-lendora-teal" />
          <span className="text-sm font-semibold text-lendora-navy">
            Home Loan — Employment &amp; Property Valuation
          </span>
        </div>
        <Badge variant="teal">Home Flow</Badge>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="h-employmentType"
          label="Employment Type"
          required
          error={errors.employmentType?.message}
        >
          <select
            id="h-employmentType"
            {...register("employmentType")}
            className={inputBaseClass}
          >
            <option value="salaried">Salaried Employee</option>
            <option value="self_employed_professional">Self-Employed Professional</option>
            <option value="self_employed_business">Self-Employed Business</option>
            <option value="other">Other</option>
          </select>
        </FormField>

        <FormField
          id="h-employerOrBusiness"
          label="Employer or Business Name"
          required
          error={errors.employerOrBusinessName?.message}
        >
          <input
            id="h-employerOrBusiness"
            type="text"
            {...register("employerOrBusinessName")}
            placeholder="Organization or firm name"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="h-propertyLocation"
          label="Property Location (City / Locality)"
          required
          error={errors.propertyLocation?.message}
        >
          <input
            id="h-propertyLocation"
            type="text"
            {...register("propertyLocation")}
            placeholder="e.g., Whitefield, Bengaluru"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="h-propertyType"
          label="Property Type"
          required
          error={errors.propertyType?.message}
        >
          <select
            id="h-propertyType"
            {...register("propertyType")}
            className={inputBaseClass}
          >
            <option value="apartment">Residential Apartment</option>
            <option value="independent_house">Independent House</option>
            <option value="villa">Villa / Row House</option>
            <option value="plot_and_construction">Plot + Construction</option>
          </select>
        </FormField>

        <FormField
          id="h-propertyValue"
          label="Property Estimated Value (INR)"
          required
          error={errors.propertyEstimatedValue?.message}
        >
          <input
            id="h-propertyValue"
            type="number"
            {...register("propertyEstimatedValue", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="h-downPayment"
          label="Planned Down Payment (INR)"
          required
          hint={`Max loan gap: ${formatINR(impliedFinancing)}`}
          error={errors.downPayment?.message}
        >
          <input
            id="h-downPayment"
            type="number"
            {...register("downPayment", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>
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

function BusinessSubForm({
  initial,
  onAutoSave,
  onBack,
  onNext
}: {
  initial: BusinessDetailsData;
  onAutoSave: (data: Step5ConditionalData) => void;
  onBack: () => void;
  onNext: (data: Step5ConditionalData) => void;
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<BusinessDetailsData>({
    resolver: zodResolver(businessStep5Schema),
    mode: "onBlur",
    defaultValues: initial
  });

  return (
    <form
      onSubmit={handleSubmit((vals) => onNext({ business: vals }))}
      onBlur={() => onAutoSave({ business: watch() })}
      className="space-y-5"
      noValidate
    >
      <div className="flex items-center justify-between rounded-xl bg-lendora-bg px-4 py-3 border border-slate-200">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-lendora-teal" />
          <span className="text-sm font-semibold text-lendora-navy">
            Business Loan — Enterprise Profile
          </span>
        </div>
        <Badge variant="teal">Business Flow</Badge>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="b-businessName"
          label="Registered Business Name"
          required
          error={errors.businessName?.message}
        >
          <input
            id="b-businessName"
            type="text"
            {...register("businessName")}
            placeholder="e.g., Horizon Precision Systems Pvt Ltd"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="b-businessType"
          label="Business Sector / Type"
          required
          error={errors.businessType?.message}
        >
          <select
            id="b-businessType"
            {...register("businessType")}
            className={inputBaseClass}
          >
            <option value="services_it">Services / IT / Consulting</option>
            <option value="manufacturing">Manufacturing</option>
            <option value="retail_trade">Retail &amp; Wholesale Trade</option>
            <option value="healthcare_education">Healthcare &amp; Education</option>
            <option value="logistics">Logistics &amp; Supply Chain</option>
            <option value="other">Other</option>
          </select>
        </FormField>

        <FormField
          id="b-registrationType"
          label="Entity Registration Type"
          required
          error={errors.registrationType?.message}
        >
          <select
            id="b-registrationType"
            {...register("registrationType")}
            className={inputBaseClass}
          >
            <option value="private_limited">Private Limited Company</option>
            <option value="llp">Limited Liability Partnership (LLP)</option>
            <option value="partnership">Partnership Firm</option>
            <option value="sole_proprietorship">Sole Proprietorship</option>
            <option value="one_person_company">One Person Company (OPC)</option>
          </select>
        </FormField>

        <FormField
          id="b-registrationDate"
          label="Business Registration Date"
          required
          error={errors.businessRegistrationDate?.message}
        >
          <input
            id="b-registrationDate"
            type="date"
            {...register("businessRegistrationDate")}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="b-annualTurnover"
          label="Annual Turnover (INR)"
          required
          error={errors.annualTurnover?.message}
        >
          <input
            id="b-annualTurnover"
            type="number"
            {...register("annualTurnover", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="b-operatingYears"
          label="Years in Operation"
          required
          error={errors.businessOperatingYears?.message}
        >
          <input
            id="b-operatingYears"
            type="number"
            step="0.5"
            {...register("businessOperatingYears", { valueAsNumber: true })}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="b-businessAddress"
          label="Registered Business Address"
          required
          error={errors.businessAddress?.message}
          className="sm:col-span-2"
        >
          <input
            id="b-businessAddress"
            type="text"
            {...register("businessAddress")}
            placeholder="Full office / plant street address, city, PIN"
            className={inputBaseClass}
          />
        </FormField>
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

export function Step5ConditionalForm({
  loanType,
  initialData,
  onAutoSave,
  onBack,
  onNext
}: Step5ConditionalFormProps) {
  if (loanType === "personal") {
    return (
      <PersonalSubForm
        initial={
          initialData.personal ?? {
            employmentType: "salaried",
            employerName: "",
            jobTitle: "",
            yearsEmployed: 2,
            monthlySalary: 65000
          }
        }
        onAutoSave={onAutoSave}
        onBack={onBack}
        onNext={onNext}
      />
    );
  }

  if (loanType === "home") {
    return (
      <HomeSubForm
        initial={
          initialData.home ?? {
            employmentType: "salaried",
            employerOrBusinessName: "",
            propertyLocation: "",
            propertyType: "apartment",
            propertyEstimatedValue: 6500000,
            downPayment: 1500000
          }
        }
        onAutoSave={onAutoSave}
        onBack={onBack}
        onNext={onNext}
      />
    );
  }

  return (
    <BusinessSubForm
      initial={
        initialData.business ?? {
          businessName: "",
          businessType: "services_it",
          registrationType: "private_limited",
          businessRegistrationDate: "",
          annualTurnover: 3500000,
          businessOperatingYears: 3,
          businessAddress: ""
        }
      }
      onAutoSave={onAutoSave}
      onBack={onBack}
      onNext={onNext}
    />
  );
}
