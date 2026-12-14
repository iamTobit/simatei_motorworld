import { Link } from "@tanstack/react-router";
import { Fuel, Gauge, MapPin, MessageCircle, Settings2 } from "lucide-react";
import { CarPhoto } from "./CarPhoto";
import { AvailabilityBadge } from "./StatusBadge";
import { FavouriteButton } from "./FavouriteButton";
import {
  formatEngineCc,
  formatMileage,
  formatPrice,
  primaryImageUrl,
  toWhatsAppUrl,
} from "@/lib/format";
import type { Car } from "@/lib/api/types";

function compactConditionTag(condition: string | null | undefined): string {
  if (!condition) return "Kenyan Used";
  const lower = condition.trim().toLowerCase();
  if (lower === "foreign used" || lower === "foreign used / ex-japan") return "Ex-Japan";
  if (lower === "used" || lower === "kenyan used") return "Kenyan Used";
  if (lower === "new" || lower === "brand new") return "Brand New";
  return condition;
}

export function CarCard({ car }: { car: Car }) {
  const image = primaryImageUrl(car.images);
  const title = `${car.year} ${car.make} ${car.model}`;
  const formattedPrice = formatPrice(car.price, car.currency);
  const conditionTag = compactConditionTag(car.condition);
  const sellerPhone = car.contact_phone || car.seller?.phone || null;
  const adminPhone = car.admin_phone || "+254740892332";
  const sellerName = car.seller?.name || "Simatei Motorworld";

  const currentUrl =
    typeof window !== "undefined" ? `${window.location.origin}/cars/${car.id}` : "";
  const whatsappMsg = `Hi ${sellerName}, I'm interested in the ${title} listed at ${formattedPrice} on Simatei Motorworld.${currentUrl ? ` Link: ${currentUrl}` : ""}`;
  const whatsappUrl = toWhatsAppUrl(sellerPhone || adminPhone, whatsappMsg);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all duration-200 hover:border-neutral-300 hover:shadow-md">
      <Link
        to="/cars/$carId"
        params={{ carId: String(car.id) }}
        className="block focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:outline-none"
        aria-label={title}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F6F7F9]">
          <CarPhoto
            url={image}
            alt={title}
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Compact Top-Left Status Pill + Condition Tag */}
          <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
            <AvailabilityBadge car={car} overlay />
            <span className="inline-flex items-center rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#111111] shadow-xs backdrop-blur-xs">
              {conditionTag}
            </span>
          </div>
        </div>
      </Link>

      <div className="absolute right-3 top-3 z-10">
        <FavouriteButton carId={car.id} />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-lg font-bold tracking-tight text-[#111111] transition-colors group-hover:text-[#DC2626]">
          <Link to="/cars/$carId" params={{ carId: String(car.id) }}>
            {title}
          </Link>
        </h3>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-extrabold tracking-tight text-[#DC2626]">
            {formattedPrice}
          </span>
          {car.is_negotiable ? (
            <span className="text-xs font-medium text-neutral-500">Negotiable</span>
          ) : null}
        </div>

        {/* Single Compact Horizontal Spec Row */}
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-600">
          <span className="inline-flex items-center gap-1">
            <Gauge className="size-3.5 text-neutral-400" aria-hidden="true" />
            <span>{formatMileage(car.mileage)}</span>
          </span>
          <span className="text-neutral-300" aria-hidden="true">
            •
          </span>
          <span className="inline-flex items-center gap-1">
            <Settings2 className="size-3.5 text-neutral-400" aria-hidden="true" />
            <span>{car.transmission}</span>
          </span>
          <span className="text-neutral-300" aria-hidden="true">
            •
          </span>
          <span className="inline-flex items-center gap-1">
            <Fuel className="size-3.5 text-neutral-400" aria-hidden="true" />
            <span>
              {car.fuel_type}
              {car.engine_cc ? ` (${formatEngineCc(car.engine_cc)})` : ""}
            </span>
          </span>
          <span className="text-neutral-300" aria-hidden="true">
            •
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5 text-neutral-400" aria-hidden="true" />
            <span className="truncate max-w-[110px]">{car.location ?? "Nairobi"}</span>
          </span>
        </div>

        {/* Bottom 2-Button Bar: Solid Matte-Black View Details + Outlined WhatsApp */}
        <div className="mt-auto pt-4">
          <div className="grid grid-cols-2 gap-2.5 border-t border-[#E5E7EB] pt-3.5">
            <Link
              to="/cars/$carId"
              params={{ carId: String(car.id) }}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#111111] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#262626]"
            >
              View Details
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors hover:border-emerald-600 hover:bg-emerald-50/50 hover:text-emerald-700"
              title={`WhatsApp about ${title}`}
            >
              <MessageCircle className="size-3.5 text-emerald-600" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
