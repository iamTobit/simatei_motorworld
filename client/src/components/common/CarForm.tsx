import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CarPhoto } from "./CarPhoto";
import { openLegalDialog } from "./LegalDialog";
import { FieldError } from "./states";
import type { CarPayload } from "@/lib/api/cars";
import { ApiError, errorMessage, fieldErrorsOf } from "@/lib/api/client";
import { CONDITIONS, FUEL_TYPES, TRANSMISSIONS, type Car } from "@/lib/api/types";
import { formatConditionLabel, formatPrice, isValidKenyaPhone } from "@/lib/format";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB raw per file
const MAX_TOTAL_UPLOAD_BYTES = 4.2 * 1024 * 1024; // Keep safely under Vercel 4.5 MB limit
const ACCEPTED_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp"]);
const ACCEPTED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
]);

const KENYA_LOCATIONS = [
  "Nairobi",
  "Eldoret",
  "Mombasa",
  "Nakuru",
  "Kisumu",
  "Kiambu",
  "Thika",
  "Machakos",
  "Nyeri",
];

export type FormPhotoItem = {
  id: string;
  type: "existing" | "file";
  url: string;
  file?: File;
  name: string;
  sizeBytes?: number;
};

export type CarFormValues = {
  make: string;
  model: string;
  year: string;
  price: string;
  currency: string;
  mileage: string;
  engine_cc: string;
  condition: string;
  fuel_type: string;
  transmission: string;
  color: string;
  description: string;
  location: string;
  contact_phone: string;
  is_negotiable: boolean;
  photos: FormPhotoItem[];
  images?: string[];
  imageFiles?: File[];
};

export function emptyCarForm(defaultPhone = ""): CarFormValues {
  return {
    make: "",
    model: "",
    year: String(new Date().getFullYear()),
    price: "",
    currency: "KES",
    mileage: "",
    engine_cc: "",
    condition: "Foreign Used",
    fuel_type: "Petrol",
    transmission: "Automatic",
    color: "",
    description: "",
    location: "Nairobi",
    contact_phone: defaultPhone,
    is_negotiable: true,
    photos: [],
    images: [],
    imageFiles: [],
  };
}

function normalizeConditionForForm(condition: string): string {
  const lower = condition.trim().toLowerCase();
  if (lower === "used") return "Kenyan Used";
  if (lower === "new") return "Brand New";
  if (lower === "foreign used / ex-japan") return "Foreign Used";
  return condition;
}

export function carToForm(car: Car): CarFormValues {
  const ordered = [...(car.images ?? [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary),
  );
  const photos: FormPhotoItem[] = ordered.map((image, index) => ({
    id: `existing-${image.id || index}-${image.url}`,
    type: "existing",
    url: image.url,
    name: `Photo ${index + 1}`,
  }));

  return {
    make: car.make,
    model: car.model,
    year: String(car.year),
    price: String(car.price),
    currency: car.currency || "KES",
    mileage: car.mileage === null ? "" : String(car.mileage),
    engine_cc: car.engine_cc === null || car.engine_cc === undefined ? "" : String(car.engine_cc),
    condition: normalizeConditionForForm(car.condition),
    fuel_type: car.fuel_type,
    transmission: car.transmission,
    color: car.color ?? "",
    description: car.description ?? "",
    location: car.location ?? "",
    contact_phone: car.contact_phone ?? car.seller?.phone ?? "",
    is_negotiable: car.is_negotiable,
    photos,
    images: ordered.map((image) => image.url),
    imageFiles: [],
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Compress large JPEG/PNG/WebP photos client-side so multi-photo uploads are fast and stay under serverless body limits. */
async function optimizeImageFile(file: File): Promise<File> {
  if (typeof window === "undefined" || file.type === "image/gif" || file.size <= 450 * 1024) {
    return file;
  }

  return new Promise<File>((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.82,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function CarForm({
  values,
  onChange,
  onSubmit,
  submitting,
  uploadProgress = null,
  error,
  submitLabel,
  secondaryAction,
}: {
  values: CarFormValues;
  onChange: (values: CarFormValues) => void;
  onSubmit: (payload: CarPayload, imageFiles: File[], photoOrder: string[]) => void;
  submitting: boolean;
  uploadProgress?: number | null;
  error: unknown;
  submitLabel: string;
  secondaryAction?: React.ReactNode;
  uploadImages?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [localError, setLocalError] = useState<ApiError | null>(null);
  const [processingPhotos, setProcessingPhotos] = useState(false);

  const photos = values.photos ?? [];
  const totalNewBytes = photos.reduce((sum, p) => sum + (p.type === "file" ? p.sizeBytes ?? p.file?.size ?? 0 : 0), 0);

  // Cleanup object URLs when component unmounts
  useEffect(() => {
    return () => {
      photos.forEach((photo) => {
        if (photo.type === "file" && photo.url.startsWith("blob:")) {
          URL.revokeObjectURL(photo.url);
        }
      });
    };
  }, []);

  const fieldErrors = { ...fieldErrorsOf(localError), ...fieldErrorsOf(error) };

  function set<K extends keyof CarFormValues>(key: K, value: CarFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  async function addPhotosFromLibrary(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);

    if (photos.length + selected.length > 10) {
      setLocalError(
        new ApiError("Too many photos selected.", 400, {
          images: [`You can upload a maximum of 10 photos per vehicle (${10 - photos.length} remaining).`],
        }),
      );
      return;
    }

    const rejectedMessages: string[] = [];
    const validRaw: File[] = [];

    for (const file of selected) {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const validExt = Boolean(extension && ACCEPTED_EXTENSIONS.has(extension));
      const validMime = !file.type || ACCEPTED_MIME_TYPES.has(file.type.toLowerCase());

      if (!validExt || !validMime) {
        rejectedMessages.push(
          `"${file.name}" is not a supported image (use PNG, JPG, JPEG, WebP or GIF).`,
        );
        continue;
      }
      if (file.size === 0) {
        rejectedMessages.push(`"${file.name}" appears to be empty (0 bytes).`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        rejectedMessages.push(
          `"${file.name}" is ${formatFileSize(file.size)} (max 5 MB per photo).`,
        );
        continue;
      }
      validRaw.push(file);
    }

    if (validRaw.length === 0) {
      setLocalError(
        new ApiError("Please select valid vehicle photos.", 400, {
          images: rejectedMessages,
        }),
      );
      return;
    }

    setProcessingPhotos(true);
    try {
      const optimized = await Promise.all(validRaw.map((f) => optimizeImageFile(f)));
      const addedBytes = optimized.reduce((acc, f) => acc + f.size, 0);

      if (totalNewBytes + addedBytes > MAX_TOTAL_UPLOAD_BYTES) {
        rejectedMessages.push(
          `Total new photo upload size (${formatFileSize(totalNewBytes + addedBytes)}) exceeds the 4 MB batch limit. Please add fewer photos or save and add more when editing.`,
        );
        setLocalError(
          new ApiError("Combined photo upload size is too large.", 400, {
            images: rejectedMessages,
          }),
        );
        return;
      }

      const newItems: FormPhotoItem[] = optimized.map((file, i) => ({
        id: `file-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        type: "file",
        url: URL.createObjectURL(file),
        file,
        name: file.name,
        sizeBytes: file.size,
      }));

      const nextPhotos = [...photos, ...newItems];
      onChange({
        ...values,
        photos: nextPhotos,
        images: nextPhotos.map((p) => p.url),
        imageFiles: nextPhotos
          .filter((p): p is FormPhotoItem & { file: File } => p.type === "file" && !!p.file)
          .map((p) => p.file),
      });

      if (rejectedMessages.length > 0) {
        setLocalError(
          new ApiError("Some photos could not be added.", 400, {
            images: rejectedMessages,
          }),
        );
      } else {
        setLocalError(null);
      }
    } finally {
      setProcessingPhotos(false);
    }
  }

  function removePhoto(index: number) {
    const photo = photos[index];
    if (photo && photo.type === "file" && photo.url.startsWith("blob:")) {
      URL.revokeObjectURL(photo.url);
    }
    const nextPhotos = photos.filter((_, i) => i !== index);
    onChange({
      ...values,
      photos: nextPhotos,
      images: nextPhotos.map((p) => p.url),
      imageFiles: nextPhotos
        .filter((p): p is FormPhotoItem & { file: File } => p.type === "file" && !!p.file)
        .map((p) => p.file),
    });
  }

  function move(index: number, delta: number) {
    const next = [...photos];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const current = next[index]!;
    next[index] = next[target]!;
    next[target] = current;

    onChange({
      ...values,
      photos: next,
      images: next.map((p) => p.url),
      imageFiles: next
        .filter((p): p is FormPhotoItem & { file: File } => p.type === "file" && !!p.file)
        .map((p) => p.file),
    });
  }

  function makePrimary(index: number) {
    if (index === 0) return;
    const next = [...photos];
    const [picked] = next.splice(index, 1);
    if (picked) next.unshift(picked);

    onChange({
      ...values,
      photos: next,
      images: next.map((p) => p.url),
      imageFiles: next
        .filter((p): p is FormPhotoItem & { file: File } => p.type === "file" && !!p.file)
        .map((p) => p.file),
    });
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const problems: Record<string, string[]> = {};
    const maxYear = new Date().getFullYear() + 1;

    if (!values.make.trim()) problems["make"] = ["Enter the vehicle make (e.g., Toyota, Subaru)."];
    if (!values.model.trim()) problems["model"] = ["Enter the vehicle model (e.g., Harrier Hybrid)."];

    const year = Number(values.year);
    if (!Number.isInteger(year) || year < 1950 || year > maxYear) {
      problems["year"] = [`Enter a valid manufacture year between 1950 and ${maxYear}.`];
    }

    const price = Number(values.price.replace(/,/g, ""));
    if (!Number.isFinite(price) || price <= 0) {
      problems["price"] = ["Enter a valid asking price in KES above zero."];
    }

    if (!values.mileage.trim()) {
      problems["mileage"] = ["Enter the current mileage in kilometres (enter 0 for brand new)."];
    } else {
      const mileageNum = Number(values.mileage.replace(/,/g, ""));
      if (!Number.isFinite(mileageNum) || mileageNum < 0) {
        problems["mileage"] = ["Mileage must be 0 or greater."];
      }
    }

    if (values.engine_cc.trim()) {
      const ccNum = Number(values.engine_cc.replace(/,/g, ""));
      if (!Number.isInteger(ccNum) || ccNum < 50 || ccNum > 12000) {
        problems["engine_cc"] = ["Enter engine capacity in cc (e.g., 1500, 2000, 2800)."];
      }
    }

    if (!values.location.trim()) {
      problems["location"] = ["Enter the town or city where the vehicle is located (e.g., Nairobi, Eldoret)."];
    }

    if (!values.contact_phone.trim()) {
      problems["contact_phone"] = ["Enter a Kenyan phone/WhatsApp number so buyers can reach you (e.g., 0712 345 678)."];
    } else if (!isValidKenyaPhone(values.contact_phone)) {
      problems["contact_phone"] = ["Enter a valid Kenyan mobile number (e.g., 0712 345 678 or +254 712 345 678)."];
    }

    if (photos.length === 0) {
      problems["images"] = ["Please add at least one clear photo of the vehicle."];
    }

    if (Object.keys(problems).length > 0) {
      setLocalError(
        new ApiError(
          "Please review and complete the highlighted fields before publishing.",
          400,
          problems,
        ),
      );
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setLocalError(null);

    const imageFiles: File[] = [];
    const photoOrder: string[] = [];

    for (const photo of photos) {
      if (photo.type === "file" && photo.file) {
        const fileIdx = imageFiles.length;
        imageFiles.push(photo.file);
        photoOrder.push(`file:${fileIdx}`);
      } else if (photo.type === "existing") {
        photoOrder.push(`existing:${photo.url}`);
      }
    }

    onSubmit(
      {
        make: values.make.trim(),
        model: values.model.trim(),
        year,
        price,
        currency: values.currency.trim() || "KES",
        mileage: values.mileage.trim() ? Math.round(Number(values.mileage.replace(/,/g, ""))) : 0,
        engine_cc: values.engine_cc.trim()
          ? Math.round(Number(values.engine_cc.replace(/,/g, "")))
          : null,
        condition: values.condition,
        fuel_type: values.fuel_type,
        transmission: values.transmission,
        color: values.color.trim() ? values.color.trim() : null,
        description: values.description.trim() ? values.description.trim() : null,
        location: values.location.trim(),
        contact_phone: values.contact_phone.trim(),
        is_negotiable: values.is_negotiable,
        images: photos.map((p) => p.url),
      },
      imageFiles,
      photoOrder,
    );
  }

  const visibleError = error ?? localError;
  const parsedPrice = Number(values.price.replace(/,/g, ""));
  const showPricePreview = Number.isFinite(parsedPrice) && parsedPrice > 0;

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-8" noValidate>
      {visibleError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{errorMessage(visibleError)}</AlertDescription>
        </Alert>
      ) : null}

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
        <h2 className="text-lg heading-xl">Vehicle specifications</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Fields marked with <span className="text-destructive font-bold">*</span> are required for
          Kenyan marketplace buyers.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="car-make">
              Make <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-make"
              value={values.make}
              onChange={(event) => set("make", event.target.value)}
              aria-invalid={Boolean(fieldErrors["make"])}
              className="mt-1.5"
              placeholder="e.g., Toyota, Subaru, Mazda"
            />
            <FieldError messages={fieldErrors["make"]} />
          </div>

          <div>
            <Label htmlFor="car-model">
              Model <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-model"
              value={values.model}
              onChange={(event) => set("model", event.target.value)}
              aria-invalid={Boolean(fieldErrors["model"])}
              className="mt-1.5"
              placeholder="e.g., Harrier Hybrid, Land Cruiser Prado"
            />
            <FieldError messages={fieldErrors["model"]} />
          </div>

          <div>
            <Label htmlFor="car-year">
              Year of Manufacture <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-year"
              type="number"
              inputMode="numeric"
              value={values.year}
              onChange={(event) => set("year", event.target.value)}
              aria-invalid={Boolean(fieldErrors["year"])}
              className="mt-1.5"
              placeholder="2019"
            />
            <FieldError messages={fieldErrors["year"]} />
          </div>

          <div>
            <Label htmlFor="car-price">
              Price (KES) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-price"
              type="number"
              inputMode="numeric"
              value={values.price}
              onChange={(event) => set("price", event.target.value)}
              aria-invalid={Boolean(fieldErrors["price"])}
              className="mt-1.5"
              placeholder="3450000"
            />
            {showPricePreview ? (
              <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Displayed as {formatPrice(parsedPrice, values.currency || "KES")}
              </p>
            ) : null}
            <FieldError messages={fieldErrors["price"]} />
          </div>

          <div>
            <Label htmlFor="car-mileage">
              Mileage (km) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-mileage"
              type="number"
              inputMode="numeric"
              min={0}
              value={values.mileage}
              onChange={(event) => set("mileage", event.target.value)}
              aria-invalid={Boolean(fieldErrors["mileage"])}
              className="mt-1.5"
              placeholder="54000"
            />
            <FieldError messages={fieldErrors["mileage"]} />
          </div>

          <div>
            <Label htmlFor="car-engine-cc">
              Engine Capacity (cc) <span className="text-muted-foreground">(recommended)</span>
            </Label>
            <Input
              id="car-engine-cc"
              type="number"
              inputMode="numeric"
              min={50}
              max={12000}
              value={values.engine_cc}
              onChange={(event) => set("engine_cc", event.target.value)}
              aria-invalid={Boolean(fieldErrors["engine_cc"])}
              className="mt-1.5"
              placeholder="e.g., 2000 or 2500"
            />
            <FieldError messages={fieldErrors["engine_cc"]} />
          </div>

          <FormSelect
            id="car-condition"
            label="Condition *"
            value={values.condition}
            options={CONDITIONS.map((c) => ({ value: c, label: formatConditionLabel(c) }))}
            onChange={(value) => set("condition", value)}
            messages={fieldErrors["condition"]}
          />

          <FormSelect
            id="car-fuel"
            label="Fuel type *"
            value={values.fuel_type}
            options={FUEL_TYPES.map((f) => ({ value: f, label: f }))}
            onChange={(value) => set("fuel_type", value)}
            messages={fieldErrors["fuel_type"]}
          />

          <FormSelect
            id="car-transmission"
            label="Transmission *"
            value={values.transmission}
            options={TRANSMISSIONS.map((t) => ({ value: t, label: t }))}
            onChange={(value) => set("transmission", value)}
            messages={fieldErrors["transmission"]}
          />

          <div>
            <Label htmlFor="car-color">
              Exterior Colour <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="car-color"
              value={values.color}
              onChange={(event) => set("color", event.target.value)}
              className="mt-1.5"
              placeholder="e.g., Pearl White, Metallic Black"
            />
            <FieldError messages={fieldErrors["color"]} />
          </div>

          <div>
            <Label htmlFor="car-location">
              Location (Town / City) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-location"
              list="kenya-locations-list"
              value={values.location}
              onChange={(event) => set("location", event.target.value)}
              aria-invalid={Boolean(fieldErrors["location"])}
              className="mt-1.5"
              placeholder="e.g., Nairobi, Eldoret, Mombasa"
            />
            <datalist id="kenya-locations-list">
              {KENYA_LOCATIONS.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
            <FieldError messages={fieldErrors["location"]} />
          </div>

          <div>
            <Label htmlFor="car-contact-phone">
              Phone / WhatsApp Number <span className="text-destructive">*</span>
            </Label>
            <Input
              id="car-contact-phone"
              type="tel"
              value={values.contact_phone}
              onChange={(event) => set("contact_phone", event.target.value)}
              aria-invalid={Boolean(fieldErrors["contact_phone"])}
              className="mt-1.5"
              placeholder="0712 345 678 or +254 712 345 678"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Buyers will call or WhatsApp this number directly about your vehicle.
            </p>
            <FieldError messages={fieldErrors["contact_phone"]} />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4 sm:col-span-2">
            <div>
              <Label htmlFor="car-negotiable">Price is negotiable</Label>
              <p className="text-xs text-muted-foreground">
                Buyers will see a &ldquo;Negotiable&rdquo; badge on your listing.
              </p>
            </div>
            <Switch
              id="car-negotiable"
              checked={values.is_negotiable}
              onCheckedChange={(checked) => set("is_negotiable", checked)}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="car-description">
              Vehicle description &amp; highlights{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="car-description"
              rows={5}
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
              className="mt-1.5"
              placeholder="Mention duty-paid status, NTSA logbook readiness, service history, trim features (sunroof, leather, 360 camera, auction grade)..."
            />
            <FieldError messages={fieldErrors["description"]} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg heading-xl">
              Photos <span className="text-destructive">*</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Upload up to 10 clear photos (front, rear, interior, odometer). Large photos are
              automatically optimized for fast upload.
            </p>
          </div>
          <div className="text-right text-xs font-medium text-muted-foreground">
            <span>{photos.length} / 10 photos</span>
            {totalNewBytes > 0 ? (
              <span className="block text-[11px]">
                Upload size: {formatFileSize(totalNewBytes)} / 4 MB
              </span>
            ) : null}
          </div>
        </div>

        {/* Upload Button / Dropzone */}
        {photos.length < 10 ? (
          <label className="relative mt-5 flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 px-5 py-6 text-center transition-all hover:border-primary/50 hover:bg-muted/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring">
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.gif,.webp,image/png,image/jpeg,image/gif,image/webp"
              multiple
              disabled={processingPhotos || submitting}
              onChange={(event) => {
                void addPhotosFromLibrary(event.target.files);
                event.target.value = "";
              }}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Choose vehicle photos from your library"
            />
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary shadow-sm">
              {processingPhotos ? (
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="size-5" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm font-semibold text-foreground">
              {processingPhotos
                ? "Optimizing selected photos…"
                : photos.length === 0
                  ? "Choose photos from your device"
                  : "Add more photos"}
            </span>
            <span className="text-xs text-muted-foreground">
              PNG, JPG, JPEG, WebP or GIF · Max 5 MB per photo · First photo is cover image
            </span>
          </label>
        ) : null}

        <div className="mt-2">
          <FieldError messages={fieldErrors["images"]} />
        </div>

        {/* Photos grid */}
        {photos.length > 0 ? (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, index) => (
              <li
                key={photo.id}
                className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[16/10] bg-muted">
                  {photo.url ? (
                    <CarPhoto
                      url={photo.url}
                      alt={`Vehicle photo ${index + 1}`}
                      className="size-full"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <ImagePlus className="size-8" aria-hidden="true" />
                    </div>
                  )}

                  {index === 0 ? (
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground shadow-sm">
                      <Star className="size-3 fill-primary-foreground" aria-hidden="true" />
                      Main photo
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-1 p-2.5">
                  <span
                    className="min-w-0 truncate text-xs text-muted-foreground"
                    title={photo.name}
                  >
                    <span className="block font-medium text-foreground">
                      {index === 0 ? "Main photo" : `Photo ${index + 1}`}
                    </span>
                    <span className="block truncate">
                      {photo.name}
                      {photo.sizeBytes ? ` · ${formatFileSize(photo.sizeBytes)}` : ""}
                    </span>
                  </span>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`Make photo ${index + 1} the main photo`}
                      title="Set as main photo"
                      onClick={() => makePrimary(index)}
                      disabled={index === 0 || submitting}
                    >
                      <Star
                        className={`size-4 ${index === 0 ? "fill-amber-400 text-amber-500" : ""}`}
                        aria-hidden="true"
                      />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`Move photo ${index + 1} earlier`}
                      title="Move earlier"
                      onClick={() => move(index, -1)}
                      disabled={index === 0 || submitting}
                    >
                      <ArrowUp className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`Move photo ${index + 1} later`}
                      title="Move later"
                      onClick={() => move(index, 1)}
                      disabled={index === photos.length - 1 || submitting}
                    >
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove photo ${index + 1}`}
                      title="Remove photo"
                      disabled={submitting}
                      onClick={() => removePhoto(index)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* Upload Progress Bar during submission */}
      {submitting && uploadProgress !== null ? (
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span className="inline-flex items-center gap-2">
              {uploadProgress >= 100 ? (
                <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
              )}
              <span>
                {uploadProgress >= 100
                  ? "Finalizing your listing…"
                  : `Uploading photos & saving listing… ${uploadProgress}%`}
              </span>
            </span>
            <span className="font-mono text-primary">{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} className="h-2" />
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" disabled={submitting || processingPhotos}>
            {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {submitting ? "Publishing…" : submitLabel}
          </Button>
          {secondaryAction}
        </div>
        <p className="text-xs text-muted-foreground">
          By publishing a listing you agree to our{" "}
          <button
            type="button"
            onClick={() => openLegalDialog("terms")}
            className="underline hover:text-primary cursor-pointer"
          >
            Terms of Service
          </button>{" "}
          and{" "}
          <button
            type="button"
            onClick={() => openLegalDialog("privacy")}
            className="underline hover:text-primary cursor-pointer"
          >
            Privacy Policy (Kenya Data Protection Act, 2019)
          </button>
          .
        </p>
      </div>
    </form>
  );
}

function FormSelect({
  id,
  label,
  value,
  options,
  onChange,
  messages,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  messages?: string[] | undefined;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="mt-1.5 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError messages={messages} />
    </div>
  );
}
