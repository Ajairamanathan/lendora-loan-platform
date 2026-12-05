export interface AddressSuggestion {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  pinCode: string;
  city: string;
  state: string;
  provider: string;
}

export async function searchAddresses(query: string): Promise<{
  suggestions: AddressSuggestion[];
  provider: string;
  unavailable: boolean;
}> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { suggestions: [], provider: "none", unavailable: false };
  }

  try {
    const res = await fetch(
      `/api/address/search?q=${encodeURIComponent(trimmed)}`,
      { method: "GET" }
    );
    if (!res.ok) {
      return { suggestions: [], provider: "manual", unavailable: true };
    }
    return (await res.json()) as {
      suggestions: AddressSuggestion[];
      provider: string;
      unavailable: boolean;
    };
  } catch {
    return { suggestions: [], provider: "manual", unavailable: true };
  }
}
