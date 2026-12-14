import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { CalendarClock, CheckCircle2, Loader2, LogIn, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FieldError } from "./states";
import { openLegalDialog } from "./LegalDialog";
import * as testDrivesApi from "@/lib/api/testDrives";
import { ApiError, errorMessage, fieldErrorsOf } from "@/lib/api/client";
import {
  businessHourSlots,
  formatDate,
  formatPhoneDisplay,
  formatPrice,
  formatTime,
  normalizeKenyaPhone,
  todayIso,
  toWhatsAppUrl,
} from "@/lib/format";
import { useAuth } from "@/lib/auth";

const SLOTS = businessHourSlots(30);
const ADMIN_PHONE = "+254740892332";

export function TestDriveDialog({
  carId,
  carTitle,
  carPrice,
  carCurrency = "KES",
  sellerPhone,
  adminPhone = ADMIN_PHONE,
  disabled = false,
  trigger,
}: {
  carId: number;
  carTitle: string;
  carPrice?: number;
  carCurrency?: string;
  sellerPhone?: string | null;
  adminPhone?: string | null;
  disabled?: boolean;
  trigger?: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const href = useRouterState({ select: (state) => state.location.href });
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState(SLOTS[2] ?? "09:00");
  const [error, setError] = useState<unknown>(null);
  const [confirmed, setConfirmed] = useState<{ date: string; time: string } | null>(null);

  const effectiveAdmin = adminPhone || ADMIN_PHONE;
  const preferredContact = sellerPhone || effectiveAdmin;
  const priceLabel = carPrice ? ` (${formatPrice(carPrice, carCurrency)})` : "";
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const whatsappBookingText = `Hi Simatei Motorworld, I would like to book a test drive for the ${carTitle}${priceLabel} on ${formatDate(date)} at ${formatTime(time)}.${currentUrl ? ` Listing: ${currentUrl}` : ""}`;
  const whatsappBookingUrl = toWhatsAppUrl(preferredContact, whatsappBookingText);

  const mutation = useMutation({
    mutationFn: () =>
      testDrivesApi.createTestDrive({ car_id: carId, preferred_date: date, preferred_time: time }),
    onSuccess: (response) => {
      setError(null);
      setConfirmed({
        date: response.test_drive.preferred_date,
        time: response.test_drive.preferred_time,
      });
      toast.success("Test drive requested");
      void queryClient.invalidateQueries({ queryKey: ["test-drives"] });
    },
    onError: (caught) => {
      setError(caught);
      toast.error(errorMessage(caught));
    },
  });

  const fieldErrors = fieldErrorsOf(error);
  const status = error instanceof ApiError ? error.status : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setError(null);
          setConfirmed(null);
        }
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="secondary" disabled={disabled} className="w-full gap-2">
            <CalendarClock className="size-4" aria-hidden="true" />
            <span>{disabled ? "Sold — test drive unavailable" : "Book a test drive"}</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="size-5 text-primary" aria-hidden="true" />
            <span>Book a test drive</span>
          </DialogTitle>
          <DialogDescription>
            {carTitle}
            {priceLabel} · Mon – Sat, 08:00 – 18:00 EAT.
          </DialogDescription>
        </DialogHeader>

        {confirmed ? (
          <div className="space-y-4">
            <Alert className="border-emerald-600/30 bg-emerald-500/10">
              <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
              <AlertDescription className="text-foreground">
                Test drive requested for <strong>{formatDate(confirmed.date)}</strong> at{" "}
                <strong>{formatTime(confirmed.time)}</strong>. Track updates in your account or
                confirm instantly via WhatsApp.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-2">
              <Button
                asChild
                variant="outline"
                className="gap-1.5 border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400"
              >
                <a href={whatsappBookingUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </Button>
              <Button asChild variant="outline" className="gap-1.5">
                <a href={`tel:${normalizeKenyaPhone(effectiveAdmin)}`}>
                  <Phone className="size-4" aria-hidden="true" />
                  <span>Call Admin</span>
                </a>
              </Button>
            </div>

            <Button className="w-full" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form
            className="space-y-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!isAuthenticated) {
                setOpen(false);
                void navigate({ to: "/login", search: { redirect: href } });
                return;
              }
              const local: Record<string, string[]> = {};
              if (!date) local["preferred_date"] = ["Choose a date"];
              else if (date < todayIso())
                local["preferred_date"] = ["Choose today or a later date"];
              if (!time) local["preferred_time"] = ["Choose a time"];
              if (Object.keys(local).length > 0) {
                setError(new ApiError("Please fix the highlighted fields.", 400, local));
                return;
              }
              setError(null);
              mutation.mutate();
            }}
          >
            {error ? (
              <Alert variant="destructive">
                <AlertDescription>
                  {status === 409
                    ? "That slot is already taken. Please choose another date or time."
                    : errorMessage(error)}
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="td-date">Preferred date</Label>
                <Input
                  id="td-date"
                  type="date"
                  min={todayIso()}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="mt-1.5"
                />
                <FieldError messages={fieldErrors["preferred_date"]} />
              </div>

              <div>
                <Label htmlFor="td-time">Preferred time</Label>
                <Select value={time} onValueChange={setTime}>
                  <SelectTrigger id="td-time" className="mt-1.5 w-full">
                    <SelectValue placeholder="Select a time" />
                  </SelectTrigger>
                  <SelectContent>
                    {SLOTS.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {formatTime(slot)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError messages={fieldErrors["preferred_time"]} />
              </div>
            </div>

            {isAuthenticated ? (
              <Button type="submit" className="w-full gap-2" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CalendarClock className="size-4" aria-hidden="true" />
                )}
                <span>Confirm test-drive request</span>
              </Button>
            ) : (
              <div className="space-y-2.5">
                <Button
                  asChild
                  className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <a href={whatsappBookingUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>1-Tap Book via WhatsApp</span>
                  </a>
                </Button>
                <Button type="submit" variant="outline" className="w-full gap-2">
                  <LogIn className="size-4" aria-hidden="true" />
                  <span>Sign in to track booking in dashboard</span>
                </Button>
              </div>
            )}

            <div className="rounded-lg border border-border/70 bg-muted/30 p-3 flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Prefer a quick call? Simatei Admin:
              </span>
              <a
                href={`tel:${normalizeKenyaPhone(effectiveAdmin)}`}
                className="inline-flex items-center gap-1 font-mono font-bold text-primary hover:underline shrink-0"
              >
                <Phone className="size-3" aria-hidden="true" />
                {formatPhoneDisplay(effectiveAdmin)}
              </a>
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Your contact details are protected under Kenya&apos;s Data Protection Act, 2019.{" "}
              <button
                type="button"
                onClick={() => openLegalDialog("privacy")}
                className="underline hover:text-primary cursor-pointer"
              >
                Privacy Policy
              </button>
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
