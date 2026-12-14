import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Car, EnquiryStatus, TestDriveStatus } from "@/lib/api/types";

const tone = {
  success: "border-transparent bg-emerald-600/15 text-emerald-700 dark:text-emerald-400",
  warning: "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300",
  danger: "border-transparent bg-destructive/15 text-destructive",
  neutral: "border-transparent bg-muted text-muted-foreground",
  accent: "border-transparent bg-primary/15 text-primary",
} as const;

const overlayTone = {
  success: "border-white/15 bg-emerald-600/95 text-white shadow-sm backdrop-blur-md",
  warning: "border-white/15 bg-amber-500/95 text-slate-950 shadow-sm backdrop-blur-md",
  danger: "border-white/15 bg-red-600/95 text-white shadow-sm backdrop-blur-md",
} as const;

export function AvailabilityBadge({
  car,
  overlay = false,
}: {
  car: Pick<Car, "is_sold" | "is_available">;
  overlay?: boolean;
}) {
  if (car.is_sold) {
    return (
      <Badge className={cn("font-semibold", overlay ? overlayTone.danger : tone.danger)}>
        Sold
      </Badge>
    );
  }
  if (!car.is_available) {
    return (
      <Badge className={cn("font-semibold", overlay ? overlayTone.warning : tone.warning)}>
        Reserved
      </Badge>
    );
  }
  return (
    <Badge className={cn("font-semibold", overlay ? overlayTone.success : tone.success)}>
      Available
    </Badge>
  );
}

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const map: Record<EnquiryStatus, keyof typeof tone> = {
    Pending: "warning",
    Replied: "accent",
    Closed: "neutral",
  };
  return <Badge className={cn(tone[map[status] ?? "neutral"])}>{status}</Badge>;
}

export function TestDriveStatusBadge({ status }: { status: TestDriveStatus }) {
  const map: Record<TestDriveStatus, keyof typeof tone> = {
    Requested: "warning",
    Confirmed: "success",
    Completed: "accent",
    Cancelled: "danger",
  };
  return <Badge className={cn(tone[map[status] ?? "neutral"])}>{status}</Badge>;
}
