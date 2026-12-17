import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import heroImage from "@/assets/hero-showroom.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CarCard } from "@/components/common/CarCard";
import { CarGridSkeleton, EmptyState, ErrorState } from "@/components/common/states";
import * as carsApi from "@/lib/api/cars";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Simatei Motorworld — Buy & Sell Verified Vehicles in Kenya" },
      {
        name: "description",
        content:
          "Browse verified cars, SUVs and pickups in Kenya, book test drives, and list your vehicle with Simatei Motorworld.",
      },
      {
        property: "og:title",
        content: "Simatei Motorworld — Buy & Sell Verified Vehicles in Kenya",
      },
      {
        property: "og:description",
        content:
          "Browse verified cars, SUVs and pickups in Kenya, book test drives, and list your vehicle with Simatei Motorworld.",
      },
    ],
  }),
  component: HomePage,
});

const PRICE_RANGES = [
  { label: "Any Max Price", value: "all" },
  { label: "Under KES 2,000,000", value: "2000000" },
  { label: "Under KES 3,500,000", value: "3500000" },
  { label: "Under KES 5,000,000", value: "5000000" },
  { label: "Under KES 10,000,000", value: "10000000" },
  { label: "Under KES 15,000,000", value: "15000000" },
] as const;

function HomePage() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [selectedCondition, setSelectedCondition] = useState<string>("all");
  const [selectedMaxPrice, setSelectedMaxPrice] = useState<string>("all");

  const featured = useQuery({
    queryKey: ["cars", "featured"],
    queryFn: () => carsApi.getFeaturedCars(6),
    retry: 2,
    retryDelay: 1500,
  });

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const search: Record<string, string | number> = {};
    if (term.trim()) search["q"] = term.trim();
    if (selectedCondition !== "all") search["condition"] = selectedCondition;
    if (selectedMaxPrice !== "all") search["price_max"] = Number(selectedMaxPrice);

    void navigate({
      to: "/cars",
      search,
    });
  }

  return (
    <div className="flex flex-col bg-[#F6F7F9] pb-16">
      {/* ── CLEAN TWO-COLUMN HERO ON #F6F7F9 ── */}
      <section className="border-b border-[#E5E7EB] bg-[#F6F7F9] pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Matte-Black Headline, Subtitle & Trust Pills */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-semibold text-[#111111]">
                <span className="size-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
                <span>Trusted Kenyan Automotive Marketplace</span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                Buy &amp; Sell Verified Vehicles in Kenya
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                Browse inspected Foreign Used (Ex-Japan), Kenyan Used, and Brand New vehicles with
                transparent KES pricing, direct seller WhatsApp access, and showroom test-drive
                bookings.
              </p>

              {/* Clean Trust Pills */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111111]">
                  <ShieldCheck className="size-3.5 text-[#DC2626]" aria-hidden="true" />
                  Verified Listings
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111111]">
                  <PhoneCall className="size-3.5 text-[#DC2626]" aria-hidden="true" />
                  Direct Seller &amp; Admin Calls
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111111]">
                  <CalendarClock className="size-3.5 text-[#DC2626]" aria-hidden="true" />
                  Test Drives Mon–Sat
                </span>
              </div>
            </div>

            {/* Right Column: Clean Rounded Showroom Image (Zero Muddy Overlay) */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
                <img
                  src={heroImage}
                  alt="Simatei Motorworld verified vehicles showroom in Kenya"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FLOATING WHITE SEARCH & FILTER BAR ── */}
      <div className="relative z-10 mx-auto -mt-8 w-full max-w-7xl px-4">
        <form
          onSubmit={handleSearch}
          className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-lg sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            {/* Make / Keyword */}
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <Input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search make, model or town (e.g. Toyota Harrier, Nairobi)..."
                aria-label="Make or keyword"
                className="h-11 rounded-lg border-[#E5E7EB] bg-[#F6F7F9] pl-10 text-sm text-[#111111] placeholder:text-neutral-500 focus-visible:bg-white"
              />
            </div>

            {/* Condition Dropdown */}
            <div className="md:col-span-3">
              <Select value={selectedCondition} onValueChange={setSelectedCondition}>
                <SelectTrigger
                  aria-label="Vehicle condition"
                  className="h-11 rounded-lg border-[#E5E7EB] bg-[#F6F7F9] text-sm text-[#111111]"
                >
                  <SelectValue placeholder="All Conditions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Conditions</SelectItem>
                  <SelectItem value="Foreign Used">Foreign Used (Ex-Japan)</SelectItem>
                  <SelectItem value="Kenyan Used">Kenyan Used</SelectItem>
                  <SelectItem value="Brand New">Brand New</SelectItem>
                  <SelectItem value="Certified Pre-Owned">Certified Pre-Owned</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Max Price in KES */}
            <div className="md:col-span-2">
              <Select value={selectedMaxPrice} onValueChange={setSelectedMaxPrice}>
                <SelectTrigger
                  aria-label="Maximum price in KES"
                  className="h-11 rounded-lg border-[#E5E7EB] bg-[#F6F7F9] text-sm text-[#111111]"
                >
                  <SelectValue placeholder="Max Price" />
                </SelectTrigger>
                <SelectContent>
                  {PRICE_RANGES.map((pr) => (
                    <SelectItem key={pr.value} value={pr.value}>
                      {pr.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Solid Crimson Red Search CTA */}
            <div className="md:col-span-2">
              <Button
                type="submit"
                className="h-11 w-full rounded-lg bg-[#DC2626] font-semibold text-white hover:bg-[#B91C1C]"
              >
                Search Cars
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* ── FEATURED VEHICLES SECTION ── */}
      <section className="mx-auto mt-12 w-full max-w-7xl px-4 sm:mt-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Showroom Stock</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
              Featured Vehicles
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Inspected vehicles available across Kenya for immediate viewing.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            className="self-start rounded-lg border-[#E5E7EB] bg-white font-semibold text-[#111111] hover:bg-neutral-50 sm:self-auto"
          >
            <Link to="/cars" className="gap-1.5">
              <span>View All Inventory</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-6">
          {featured.isPending ? (
            <CarGridSkeleton count={6} />
          ) : featured.isError ? (
            <ErrorState error={featured.error} onRetry={() => void featured.refetch()} />
          ) : !Array.isArray(featured.data?.cars) || featured.data.cars.length === 0 ? (
            <EmptyState
              title="No vehicles listed yet"
              description="Inventory will appear here as soon as sellers publish their vehicles."
              action={
                <Button asChild className="bg-[#DC2626] text-white hover:bg-[#B91C1C]">
                  <Link to="/sell/cars/new">List a Vehicle</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.data.cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CLEAN SELL YOUR CAR CALLOUT ── */}
      <section className="mx-auto mt-16 w-full max-w-7xl px-4">
        <div className="rounded-2xl bg-[#111111] p-7 text-white sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-[#DC2626] px-3 py-1 text-xs font-semibold text-white">
                Sell Faster
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Sell your vehicle directly to verified Kenyan buyers.
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-neutral-300">
                Upload photos in minutes, receive direct WhatsApp and phone inquiries, and manage
                test drives from your dashboard.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  asChild
                  size="lg"
                  className="gap-1.5 rounded-lg bg-[#DC2626] font-semibold text-white hover:bg-[#B91C1C]"
                >
                  <Link to="/sell/cars/new">
                    <Plus className="size-4" aria-hidden="true" />
                    <span>List Vehicle</span>
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-lg border-neutral-700 bg-transparent text-white hover:bg-neutral-800 hover:text-white"
                >
                  <Link to="/sell">How Selling Works</Link>
                </Button>
              </div>
            </div>

            <ul className="space-y-3 text-sm text-neutral-200 lg:col-span-5">
              {[
                "Direct buyer calls & WhatsApp chats with zero middlemen",
                "Real-time Available, Reserved, or Sold listing controls",
                "Optional Simatei Admin inspection & NTSA transfer concierge",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-[#DC2626]"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
