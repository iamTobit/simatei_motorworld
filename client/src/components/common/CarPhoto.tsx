import { useEffect, useState } from "react";
import { Car as CarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { API_BASE_URL } from "@/lib/api/client";

export function CarPhoto({
  url,
  alt,
  className,
}: {
  url: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  let imageUrl = url;
  if (
    url &&
    !url.startsWith("http://") &&
    !url.startsWith("https://") &&
    !url.startsWith("blob:") &&
    !url.startsWith("data:")
  ) {
    const cleanUrl = url.startsWith("/") ? url : `/${url}`;
    const staticPath = cleanUrl.startsWith("/static/") ? cleanUrl : `/static${cleanUrl}`;
    imageUrl = `${API_BASE_URL.replace(/\/api\/?$/, "")}${staticPath}`;
  }

  if (!imageUrl || failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-muted via-muted/80 to-muted/50 text-muted-foreground select-none",
          className,
        )}
        role="img"
        aria-label={`${alt} — photo placeholder`}
      >
        <CarIcon className="size-9 opacity-35" aria-hidden="true" />
        <span className="text-[11px] font-medium opacity-60">Simatei Motorworld</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
