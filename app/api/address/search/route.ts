import { NextResponse } from "next/server";

interface MockDirectoryEntry {
  id: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  pinCode: string;
  city: string;
  state: string;
}

const LOCAL_ADDRESS_DIRECTORY: MockDirectoryEntry[] = [
  {
    id: "blr-indiranagar",
    addressLine1: "100 Feet Road, HAL 2nd Stage, Indiranagar",
    addressLine2: "Near CMH Road Metro Station",
    landmark: "Indiranagar Metro",
    pinCode: "560038",
    city: "Bengaluru",
    state: "Karnataka"
  },
  {
    id: "blr-koramangala",
    addressLine1: "80 Feet Road, 4th Block, Koramangala",
    addressLine2: "Sony World Junction",
    landmark: "Koramangala Indoor Stadium",
    pinCode: "560034",
    city: "Bengaluru",
    state: "Karnataka"
  },
  {
    id: "mum-bkc",
    addressLine1: "G Block, Bandra Kurla Complex, Bandra East",
    addressLine2: "Maker Maxity Avenue",
    landmark: "NSE Building",
    pinCode: "400051",
    city: "Mumbai",
    state: "Maharashtra"
  },
  {
    id: "mum-andheri",
    addressLine1: "Link Road, Andheri West",
    addressLine2: "Near DN Nagar Metro",
    landmark: "Infiniti Mall",
    pinCode: "400053",
    city: "Mumbai",
    state: "Maharashtra"
  },
  {
    id: "del-cp",
    addressLine1: "Block B, Connaught Place",
    addressLine2: "Outer Circle",
    landmark: "Rajiv Chowk Metro",
    pinCode: "110001",
    city: "New Delhi",
    state: "Delhi"
  },
  {
    id: "hyd-hitech",
    addressLine1: "Madhapur Main Road, HITEC City",
    addressLine2: "Cyber Towers Precinct",
    landmark: "Mindspace",
    pinCode: "500081",
    city: "Hyderabad",
    state: "Telangana"
  },
  {
    id: "pun-baner",
    addressLine1: "Baner High Street, Balewadi Phata",
    addressLine2: "Near Pancard Club Road",
    landmark: "Baner Gaon",
    pinCode: "411045",
    city: "Pune",
    state: "Maharashtra"
  },
  {
    id: "che-adyar",
    addressLine1: "Sardar Patel Road, Adyar",
    addressLine2: "Gandhi Nagar 1st Main Road",
    landmark: "Adyar Signal",
    pinCode: "600020",
    city: "Chennai",
    state: "Tamil Nadu"
  }
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();

  if (query.length < 2) {
    return NextResponse.json({
      suggestions: [],
      provider: "mock",
      unavailable: false
    });
  }

  const provider = process.env.NEXT_PUBLIC_ADDRESS_PROVIDER?.trim() || "mock";
  const apiKey = process.env.ADDRESS_PROVIDER_API_KEY?.trim();

  // Configurable external provider support (Geoapify) when API key is configured
  if (provider === "geoapify" && apiKey) {
    try {
      const resp = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
          query
        )}&filter=countrycode:in&limit=5&apiKey=${encodeURIComponent(apiKey)}`,
        { cache: "no-store" }
      );
      if (resp.ok) {
        const json = (await resp.json()) as {
          features?: Array<{
            properties?: {
              place_id?: string;
              formatted?: string;
              address_line1?: string;
              address_line2?: string;
              postcode?: string;
              city?: string;
              county?: string;
              state?: string;
            };
          }>;
        };
        const suggestions = (json.features || []).map((f, idx) => {
          const p = f.properties || {};
          return {
            id: p.place_id || `geo-${idx}`,
            label: p.formatted || p.address_line1 || query,
            addressLine1: p.address_line1 || p.formatted || "",
            addressLine2: p.address_line2 || "",
            landmark: "",
            pinCode: (p.postcode || "").replace(/\D/g, "").slice(0, 6),
            city: p.city || p.county || "",
            state: p.state || "",
            provider: "geoapify"
          };
        });
        return NextResponse.json({
          suggestions,
          provider: "geoapify",
          unavailable: false
        });
      }
    } catch {
      // Fallback to local mock directory below if external provider fails
    }
  }

  const qLower = query.toLowerCase();
  const matches = LOCAL_ADDRESS_DIRECTORY.filter(
    (entry) =>
      entry.addressLine1.toLowerCase().includes(qLower) ||
      entry.city.toLowerCase().includes(qLower) ||
      entry.state.toLowerCase().includes(qLower) ||
      entry.pinCode.includes(qLower)
  ).slice(0, 5);

  return NextResponse.json({
    suggestions: matches.map((m) => ({
      ...m,
      label: `${m.addressLine1}, ${m.city}, ${m.state} - ${m.pinCode}`,
      provider: "mock"
    })),
    provider: "mock",
    unavailable: false
  });
}
