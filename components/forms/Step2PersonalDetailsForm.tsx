"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { step2Schema } from "@/lib/validation/schemas";
import type { Step2PersonalDetailsData } from "@/types/loan";

interface Step2PersonalDetailsFormProps {
  initialData: Step2PersonalDetailsData;
  onAutoSave: (data: Step2PersonalDetailsData) => void;
  onBack: () => void;
  onNext: (data: Step2PersonalDetailsData) => void;
}

export function Step2PersonalDetailsForm({
  initialData,
  onAutoSave,
  onBack,
  onNext
}: Step2PersonalDetailsFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<Step2PersonalDetailsData>({
    resolver: zodResolver(step2Schema),
    mode: "onBlur",
    defaultValues: initialData
  });

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      onBlur={() => onAutoSave(watch())}
      className="space-y-5"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="fullName"
          label="Full Legal Name"
          required
          hint="As printed on your PAN / Aadhaar"
          error={errors.fullName?.message}
          className="sm:col-span-2"
        >
          <input
            id="fullName"
            type="text"
            {...register("fullName")}
            placeholder="e.g., Aarav Mehta"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="dateOfBirth"
          label="Date of Birth"
          required
          hint="Applicant must be between 21 and 70 years old"
          error={errors.dateOfBirth?.message}
        >
          <input
            id="dateOfBirth"
            type="date"
            {...register("dateOfBirth")}
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="gender"
          label="Gender"
          required
          error={errors.gender?.message}
        >
          <select id="gender" {...register("gender")} className={inputBaseClass}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="non_binary">Non-binary</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>
        </FormField>

        <FormField
          id="email"
          label="Email Address"
          required
          error={errors.email?.message}
        >
          <input
            id="email"
            type="email"
            {...register("email")}
            placeholder="name@example.com"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="mobileNumber"
          label="Mobile Number"
          required
          hint="10-digit Indian mobile number"
          error={errors.mobileNumber?.message}
        >
          <input
            id="mobileNumber"
            type="tel"
            maxLength={10}
            {...register("mobileNumber")}
            placeholder="9876543210"
            className={inputBaseClass}
          />
        </FormField>

        <FormField
          id="maritalStatus"
          label="Marital Status"
          required
          error={errors.maritalStatus?.message}
        >
          <select
            id="maritalStatus"
            {...register("maritalStatus")}
            className={inputBaseClass}
          >
            <option value="single">Single</option>
            <option value="married">Married</option>
            <option value="divorced">Divorced</option>
            <option value="widowed">Widowed</option>
          </select>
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
