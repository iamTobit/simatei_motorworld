import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2, MessageCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ApiError, errorMessage } from "@/lib/api/client";
import { toWhatsAppUrl } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CarCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border/75 bg-card shadow-card">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-4 sm:p-5">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-7 w-1/2" />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3.5">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function CarGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <CarCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function RowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-16 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
      <div className="mb-4 text-muted-foreground">
        {icon ?? <Inbox className="size-8" aria-hidden="true" />}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}) {
  const isNetworkOrColdStart =
    error instanceof ApiError && (error.status === 0 || error.status >= 502);

  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border p-6 sm:p-8 text-center",
        isNetworkOrColdStart
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-destructive/40 bg-destructive/10",
        className,
      )}
    >
      <AlertTriangle
        className={cn(
          "mx-auto mb-3 size-7",
          isNetworkOrColdStart ? "text-amber-600" : "text-destructive",
        )}
        aria-hidden="true"
      />
      <h3 className="text-base font-bold text-foreground">
        {isNetworkOrColdStart
          ? "Showroom inventory is waking up"
          : "Unable to load this section right now"}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
        {isNetworkOrColdStart
          ? "Our live vehicle database took a moment to respond. Tap retry to load our latest stock, or chat with our showroom team directly on WhatsApp."
          : errorMessage(error)}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {onRetry ? (
          <Button variant="default" size="sm" onClick={onRetry} className="gap-1.5">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>Retry now</span>
          </Button>
        ) : null}
        <Button
          asChild
          variant="outline"
          size="sm"
          className="gap-1.5 border-emerald-600/30 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400"
        >
          <a
            href={toWhatsAppUrl(
              "+254740892332",
              "Hi Simatei Motorworld, please share your currently available vehicles.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-3.5" aria-hidden="true" />
            <span>WhatsApp Showroom</span>
          </a>
        </Button>
      </div>
    </div>
  );
}

export function FullPageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function FieldError({ messages }: { messages?: string[] | undefined }) {
  if (!messages || messages.length === 0) return null;
  return <p className="mt-1.5 text-xs font-medium text-destructive">{messages.join(" ")}</p>;
}
