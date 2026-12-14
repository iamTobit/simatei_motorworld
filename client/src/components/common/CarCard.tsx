import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Cpu,
  Fuel,
  Gauge,
  MapPin,
  MessageCircle,
  Settings2,
} from "lucide-react";
import { CarPhoto } from "./CarPhoto";
import { AvailabilityBadge } from "./StatusBadge";
import { FavouriteButton } from "./FavouriteButton";
import {
  formatConditionLabel,
  formatEngineCc,
  formatMileage,
  formatPrice,
  primaryImageUrl,
  toWhatsAppUrl,
} from "@/lib/format";
import type { Car } from "@/lib/api/types";

export function CarCard({ car }: { car: Car }) {
  const image = primaryImageUrl(car.images);
  const title = `${car.year} ${car.make} ${car.model}`;
  const formattedPrice = formatPrice(car.price, car.currency);
  const conditionLabel = formatConditionLabel(car.condition);
  const sellerPhone = car.contact_phone || car.seller?.phone || null;
  const adminPhone = car.admin_phone || "+254740892332";
  const sellerName = car.seller?.name || "Simatei Motorworld";

  const currentUrl =
    typeof window !== "undefined" ? `${window.location.origin}/cars/${car.id}` : "";
  const whatsappMsg = `Hi ${sellerName}, I'm interested in the ${title} listed at ${formattedPrice} on Simatei Motorworld.${currentUrl ? ` Link: ${currentUrl}` : ""}`;
  const whatsappUrl = toWhatsAppUrl(sellerPhone || adminPhone, whatsappMsg);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/75 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift">
      <Link
        to="/cars/$carId"
        params={{ carId: String(car.id) }}
        className="block focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label={title}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <CarPhoto
            url={image}
            alt={title}
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />

          <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5">
            <AvailabilityBadge car={car} overlay />
          </div>

          <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2 text-xs font-medium text-white/95 drop-shadow-sm">
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0 text-white/85" aria-hidden="true" />
              <span className="truncate">{car.location ?? "Nairobi, Kenya"}</span>
            </span>
          </div>
        </div>
      </Link>

      <div className="absolute right-3 top-3 z-10">
        <FavouriteButton carId={car.id} />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-primary">
            {conditionLabel}
          </span>
          {car.is_negotiable ? (
            <span className="rounded-full border border-border/80 bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Negotiable
            </span>
          ) : null}
        </div>

        <h3 className="mt-2.5 line-clamp-1 text-base sm:text-lg font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
          <Link to="/cars/$carId" params={{ carId: String(car.id) }}>
            {title}
          </Link>
        </h3>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
            {formattedPrice}
          </span>
        </div>

        {/* 4-Spec Kenyan Buyer Grid: Mileage, Transmission, Fuel, Engine CC */}
        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-2 transition-colors group-hover:bg-muted/75">
            <Gauge className="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Mileage</dt>
              <dd className="truncate font-semibold text-foreground">
                {formatMileage(car.mileage)}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-2 transition-colors group-hover:bg-muted/75">
            <Settings2 className="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Transmission
              </dt>
              <dd className="truncate font-semibold text-foreground">{car.transmission}</dd>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-2 transition-colors group-hover:bg-muted/75">
            <Fuel className="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Fuel</dt>
              <dd className="truncate font-semibold text-foreground">{car.fuel_type}</dd>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-2.5 py-2 transition-colors group-hover:bg-muted/75">
            <Cpu className="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Engine</dt>
              <dd className="truncate font-semibold text-foreground">
                {formatEngineCc(car.engine_cc)}
              </dd>
            </div>
          </div>
        </dl>

        {/* Action Row: WhatsApp Inquiry + View Details */}
        <div className="mt-auto pt-4">
          <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-[0.98]"
              title={`WhatsApp about ${title}`}
            >
              <MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">WhatsApp</span>
            </a>

            <Link
              to="/cars/$carId"
              params={{ carId: String(car.id) }}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary active:scale-[0.98]"
            >
              <span className="truncate">View Details</span>
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
