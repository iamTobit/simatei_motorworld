import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CalendarClock,
  Cpu,
  Eye,
  Fuel,
  Gauge,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Settings2,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CarPhoto } from "@/components/common/CarPhoto";
import { AvailabilityBadge } from "@/components/common/StatusBadge";
import { FavouriteButton } from "@/components/common/FavouriteButton";
import { EnquiryForm } from "@/components/common/EnquiryForm";
import { TestDriveDialog } from "@/components/common/TestDriveDialog";
import { DirectContactCard, SidebarDirectContact } from "@/components/common/DirectContactSection";
import { EmptyState, ErrorState, FullPageLoader } from "@/components/common/states";
import * as carsApi from "@/lib/api/cars";
import { ApiError } from "@/lib/api/client";
import {
  formatConditionLabel,
  formatDate,
  formatEngineCc,
  formatMileage,
  formatNumber,
  formatPrice,
  normalizeKenyaPhone,
  primaryImageUrl,
  toWhatsAppUrl,
} from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cars/$carId")({
  head: () => ({
    meta: [
      { title: "Vehicle details — Simatei Motorworld" },
      {
        name: "description",
        content:
          "Full specifications, photos, pricing and availability for this vehicle, with enquiry and test-drive booking.",
      },
      { property: "og:title", content: "Vehicle details — Simatei Motorworld" },
      {
        property: "og:description",
        content:
          "Full specifications, photos, pricing and availability for this vehicle, with enquiry and test-drive booking.",
      },
    ],
  }),
  component: CarDetailPage,
});

function CarDetailPage() {
  const { carId } = Route.useParams();
  const numericId = Number(carId);

  const query = useQuery({
    queryKey: ["cars", "detail", numericId],
    queryFn: () => carsApi.getCar(numericId),
    enabled: Number.isFinite(numericId),
    retry: false,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const loadedCar = query.data?.car;

  useEffect(() => {
    if (!loadedCar) return;
    const carTitle = `${loadedCar.year} ${loadedCar.make} ${loadedCar.model}`;
    const priceLabel = formatPrice(loadedCar.price, loadedCar.currency);
    const prevTitle = document.title;
    document.title = `${carTitle} for Sale (${priceLabel}) — Simatei Motorworld`;

    const primaryImg = primaryImageUrl(loadedCar.images);

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Car",
      name: carTitle,
      brand: { "@type": "Brand", name: loadedCar.make },
      model: loadedCar.model,
      vehicleModelDate: String(loadedCar.year),
      fuelType: loadedCar.fuel_type,
      vehicleTransmission: loadedCar.transmission,
      mileageFromOdometer: {
        "@type": "QuantitativeValue",
        value: loadedCar.mileage,
        unitCode: "KMT",
      },
      itemCondition:
        loadedCar.condition === "Brand New"
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      ...(primaryImg ? { image: primaryImg } : {}),
      ...(loadedCar.description ? { description: loadedCar.description } : {}),
      offers: {
        "@type": "Offer",
        priceCurrency: loadedCar.currency || "KES",
        price: loadedCar.price,
        availability: loadedCar.is_sold
          ? "https://schema.org/SoldOut"
          : loadedCar.is_available
            ? "https://schema.org/InStock"
            : "https://schema.org/LimitedAvailability",
        url: `https://www.simateimotorworld.com/cars/${loadedCar.id}`,
      },
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "car-detail-jsonld";
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      document.title = prevTitle;
      script.remove();
    };
  }, [loadedCar]);

  if (!Number.isFinite(numericId)) {
    return <NotFound />;
  }
  if (query.isPending) return <FullPageLoader label="Loading vehicle" />;
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 404) return <NotFound />;
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const car = query.data?.car;
  if (!car) return <NotFound />;
  const title = `${car.year} ${car.make} ${car.model}`;
  const images = car.images ?? [];
  const ordered = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary),
  );
  const active = ordered[Math.min(activeIndex, Math.max(ordered.length - 1, 0))];

  const specs = [
    { icon: Calendar, label: "Year", value: String(car.year) },
    { icon: Gauge, label: "Mileage", value: formatMileage(car.mileage) },
    { icon: Cpu, label: "Engine CC", value: formatEngineCc(car.engine_cc) },
    { icon: Fuel, label: "Fuel type", value: car.fuel_type },
    { icon: Settings2, label: "Transmission", value: car.transmission },
    { icon: Tag, label: "Condition", value: formatConditionLabel(car.condition) },
    { icon: Palette, label: "Colour", value: car.color ?? "—" },
    { icon: MapPin, label: "Location", value: car.location ?? "Nairobi" },
    { icon: Eye, label: "Views", value: formatNumber(car.views) },
  ];

  const sellerPhone = car.contact_phone || car.seller?.phone || null;
  const adminPhone = car.admin_phone || "+254740892332";
  const primaryContactPhone = sellerPhone || adminPhone;
  const formattedPrice = formatPrice(car.price, car.currency);
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const mobileWhatsApp = toWhatsAppUrl(
    primaryContactPhone,
    `Hi ${car.seller?.name || "Simatei Motorworld"}, I'm interested in the ${title} listed at ${formattedPrice} on Simatei Motorworld.${currentUrl ? ` Link: ${currentUrl}` : ""}`,
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-24 md:py-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        <Link to="/cars" className="hover:text-foreground">
          Inventory
        </Link>
        <span aria-hidden="true"> / </span>
        <span className="text-foreground">{title}</span>
      </nav>

      <Button asChild variant="ghost" size="sm" className="mt-3 -ml-2">
        <Link to="/cars">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to inventory
        </Link>
      </Button>

      <div className="mt-4 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="relative overflow-hidden rounded-xl border border-border bg-card">
            <div className="aspect-[16/10]">
              <CarPhoto url={active?.url} alt={title} className="size-full" />
            </div>
            <div className="absolute left-4 top-4">
              <AvailabilityBadge car={car} overlay />
            </div>
          </div>

          {ordered.length > 1 ? (
            <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
              {ordered.map((image, index) => (
                <li key={image.id}>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`View photo ${index + 1} of ${ordered.length}`}
                    aria-current={index === activeIndex}
                    className={cn(
                      "block w-full overflow-hidden rounded-md border-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      index === activeIndex ? "border-primary" : "border-border",
                    )}
                  >
                    <span className="block aspect-[4/3]">
                      <CarPhoto url={image.url} alt={`${title} photo ${index + 1}`} className="size-full" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <section className="mt-10">
            <h2 className="text-xl heading-xl">Specifications</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {specs.map((spec) => (
                <div key={spec.label} className="rounded-lg border border-border bg-card p-4">
                  <spec.icon className="size-4 text-primary" aria-hidden="true" />
                  <dt className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
                    {spec.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {car.description ? (
            <section className="mt-10">
              <h2 className="text-xl heading-xl">About this vehicle</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {car.description}
              </p>
            </section>
          ) : null}

          <DirectContactCard car={car} />

          <section className="mt-10 rounded-xl border border-border bg-card p-6">
            <h2 className="text-xl heading-xl">Enquire about this vehicle</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Send us a message and our team will respond by email.
            </p>
            <div className="mt-6">
              <EnquiryForm carId={car.id} defaultType="Buy" />
            </div>
          </section>
        </div>

        <aside>
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
            <p className="eyebrow">{formatConditionLabel(car.condition)}</p>
            <h1 className="mt-1 text-2xl sm:text-3xl heading-xl">{title}</h1>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-primary">
              {formattedPrice}
            </p>
            {car.is_negotiable ? (
              <p className="mt-1 text-sm text-muted-foreground">Price is negotiable</p>
            ) : null}

            <Separator className="my-5" />

            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Mileage</dt>
                <dd className="font-medium">{formatMileage(car.mileage)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Engine</dt>
                <dd className="font-medium">{formatEngineCc(car.engine_cc)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Location</dt>
                <dd className="font-medium">{car.location ?? "Nairobi"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Listed</dt>
                <dd className="font-medium">{formatDate(car.created_at)}</dd>
              </div>
            </dl>

            {car.is_sold ? (
              <p className="mt-5 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">
                This vehicle has been sold. Browse the inventory for similar options.
              </p>
            ) : !car.is_available ? (
              <p className="mt-5 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-foreground">
                This vehicle is currently reserved. You can still message us to be notified if it becomes available.
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-3">
              <SidebarDirectContact car={car} />
              <TestDriveDialog
                carId={car.id}
                carTitle={title}
                carPrice={car.price}
                carCurrency={car.currency}
                sellerPhone={sellerPhone}
                adminPhone={adminPhone}
                disabled={car.is_sold}
              />
              <FavouriteButton carId={car.id} variant="full" className="w-full" />
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile 1-Tap Sticky Quick Contact Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-2">
          <Button asChild size="sm" className="h-10 gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
            <a href={`tel:${normalizeKenyaPhone(primaryContactPhone)}`}>
              <Phone className="size-3.5" aria-hidden="true" />
              <span>Call</span>
            </a>
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-10 gap-1.5 border-emerald-600/30 text-emerald-700 dark:text-emerald-400"
          >
            <a href={mobileWhatsApp} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </Button>
          <TestDriveDialog
            carId={car.id}
            carTitle={title}
            carPrice={car.price}
            carCurrency={car.currency}
            sellerPhone={sellerPhone}
            adminPhone={adminPhone}
            disabled={car.is_sold}
            trigger={
              <Button size="sm" variant="secondary" disabled={car.is_sold} className="h-10 gap-1.5">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                <span>Test Drive</span>
              </Button>
            }
          />
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState
        title="Vehicle not found"
        description="This listing may have been removed or sold. Browse the current inventory instead."
        action={
          <Button asChild>
            <Link to="/cars">Browse inventory</Link>
          </Button>
        }
      />
    </div>
  );
}
