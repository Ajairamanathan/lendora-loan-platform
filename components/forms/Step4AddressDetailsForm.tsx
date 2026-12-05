"use client";

import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import {
  searchAddresses,
  type AddressSuggestion
} from "@/lib/address/autocomplete";
import { step4Schema } from "@/lib/validation/schemas";
import type { Step4AddressDetailsData } from "@/types/loan";

interface Step4AddressDetailsFormProps {
  initialData: Step4AddressDetailsData;
  onAutoSave: (data: Step4AddressDetailsData) => void;
  onBack: () => void;
  onNext: (data: Step4AddressDetailsData) => void;
}

export function Step4AddressDetailsForm({
  initialData,
  onAutoSave,
  onBack,
  onNext
}: Step4AddressDetailsFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<Step4AddressDetailsData>({
    resolver: zodResolver(step4Schema),
    mode: "onBlur",
    defaultValues: initialData
  });

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [providerMessage, setProviderMessage] = useState<string | null>(null);

  const sameAsCurrent = watch("sameAsCurrent");

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setProviderMessage(null);
      return;
    }

    const timer = setTimeout(async () => {
      const res = await searchAddresses(trimmed);
      setSuggestions(res.suggestions);
      if (res.unavailable) {
        setProviderMessage(
          "Address autocomplete provider is currently unavailable. Please enter your address manually below."
        );
      } else if (res.suggestions.length === 0) {
        setProviderMessage(
          "No matching suggestions found. Enter your address manually below."
        );
      } else {
        setProviderMessage(`Suggestions via ${res.provider} directory`);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  const applySuggestion = (s: AddressSuggestion) => {
    setValue("currentAddress.addressLine1", s.addressLine1, { shouldValidate: true });
    setValue("currentAddress.addressLine2", s.addressLine2, { shouldValidate: true });
    setValue("currentAddress.landmark", s.landmark, { shouldValidate: true });
    setValue("currentAddress.pinCode", s.pinCode, { shouldValidate: true });
    setValue("currentAddress.city", s.city, { shouldValidate: true });
    setValue("currentAddress.state", s.state, { shouldValidate: true });
    setValue("autocompleteProviderUsed", s.provider);
    setSuggestions([]);
    setQuery("");
  };

  return (
    <form
      onSubmit={handleSubmit((vals) => {
        const payload = vals.sameAsCurrent
          ? { ...vals, permanentAddress: { ...vals.currentAddress } }
          : vals;
        onNext(payload);
      })}
      onBlur={() => onAutoSave(watch())}
      className="space-y-6"
      noValidate
    >
      {/* Address Autocomplete Search */}
      <div className="rounded-2xl border border-slate-200 bg-lendora-bg p-4 space-y-2.5">
        <label
          htmlFor="address-autocomplete"
          className="flex items-center gap-2 text-xs font-semibold text-lendora-navy"
        >
          <MapPin className="h-4 w-4 text-lendora-teal" />
          Address Autocomplete Lookup (Optional — Manual entry always available)
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            id="address-autocomplete"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by city, locality, or PIN (e.g., Indiranagar, Mumbai, 560038)"
            className={`${inputBaseClass} pl-9`}
          />
        </div>
        {providerMessage && (
          <p className="text-[11px] text-slate-500">{providerMessage}</p>
        )}
        {suggestions.length > 0 && (
          <ul
            role="listbox"
            className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-card"
          >
            {suggestions.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => applySuggestion(item)}
                  className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-lendora-teal-soft/50 transition-colors"
                >
                  <span className="font-medium text-lendora-navy">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Current Address */}
      <div className="space-y-4">
        <h3 className="font-display text-base font-semibold text-lendora-navy">
          Current Residential Address
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="current-line1"
            label="Address Line 1"
            required
            error={errors.currentAddress?.addressLine1?.message}
            className="sm:col-span-2"
          >
            <input
              id="current-line1"
              type="text"
              {...register("currentAddress.addressLine1")}
              placeholder="House/Flat No., Building, Street"
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="current-line2"
            label="Address Line 2 (Optional)"
            error={errors.currentAddress?.addressLine2?.message}
          >
            <input
              id="current-line2"
              type="text"
              {...register("currentAddress.addressLine2")}
              placeholder="Area / Sector"
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="current-landmark"
            label="Landmark (Optional)"
            error={errors.currentAddress?.landmark?.message}
          >
            <input
              id="current-landmark"
              type="text"
              {...register("currentAddress.landmark")}
              placeholder="Near metro or landmark"
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="current-pin"
            label="PIN Code"
            required
            error={errors.currentAddress?.pinCode?.message}
          >
            <input
              id="current-pin"
              type="text"
              maxLength={6}
              inputMode="numeric"
              {...register("currentAddress.pinCode")}
              placeholder="560038"
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="current-city"
            label="City"
            required
            error={errors.currentAddress?.city?.message}
          >
            <input
              id="current-city"
              type="text"
              {...register("currentAddress.city")}
              placeholder="Bengaluru"
              className={inputBaseClass}
            />
          </FormField>

          <FormField
            id="current-state"
            label="State"
            required
            error={errors.currentAddress?.state?.message}
            className="sm:col-span-2"
          >
            <input
              id="current-state"
              type="text"
              {...register("currentAddress.state")}
              placeholder="Karnataka"
              className={inputBaseClass}
            />
          </FormField>
        </div>
      </div>

      {/* Same as current checkbox */}
      <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-lendora-navy cursor-pointer">
        <input
          type="checkbox"
          {...register("sameAsCurrent")}
          className="h-4 w-4 rounded border-slate-300 text-lendora-teal focus:ring-lendora-teal"
        />
        <span>Permanent address is the same as my current residential address</span>
      </label>

      {!sameAsCurrent && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
          <h3 className="font-display text-base font-semibold text-lendora-navy">
            Permanent Address
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="perm-line1"
              label="Permanent Address Line 1"
              required
              error={errors.permanentAddress?.addressLine1?.message}
              className="sm:col-span-2"
            >
              <input
                id="perm-line1"
                type="text"
                {...register("permanentAddress.addressLine1")}
                placeholder="House/Flat No., Building, Street"
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="perm-line2"
              label="Permanent Address Line 2 (Optional)"
              error={errors.permanentAddress?.addressLine2?.message}
            >
              <input
                id="perm-line2"
                type="text"
                {...register("permanentAddress.addressLine2")}
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="perm-pin"
              label="Permanent PIN Code"
              required
              error={errors.permanentAddress?.pinCode?.message}
            >
              <input
                id="perm-pin"
                type="text"
                maxLength={6}
                inputMode="numeric"
                {...register("permanentAddress.pinCode")}
                placeholder="400051"
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="perm-city"
              label="Permanent City"
              required
              error={errors.permanentAddress?.city?.message}
            >
              <input
                id="perm-city"
                type="text"
                {...register("permanentAddress.city")}
                placeholder="Mumbai"
                className={inputBaseClass}
              />
            </FormField>

            <FormField
              id="perm-state"
              label="Permanent State"
              required
              error={errors.permanentAddress?.state?.message}
            >
              <input
                id="perm-state"
                type="text"
                {...register("permanentAddress.state")}
                placeholder="Maharashtra"
                className={inputBaseClass}
              />
            </FormField>
          </div>
        </div>
      )}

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
