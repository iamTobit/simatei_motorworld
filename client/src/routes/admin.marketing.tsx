import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, Loader2, Mail, Send, ShieldAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EmptyState, ErrorState, RowsSkeleton } from "@/components/common/states";
import * as adminApi from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/client";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/admin/marketing")({
  head: () => ({
    meta: [
      { title: "Marketing & Opt-In Emails — Simatei Motorworld admin" },
      {
        name: "description",
        content: "Send Resend email campaigns exclusively to users who opted in under Kenya DPA Section 37.",
      },
    ],
  }),
  component: AdminMarketingPage,
});

function AdminMarketingPage() {
  const [subject, setSubject] = useState("");
  const [headline, setHeadline] = useState("");
  const [message, setMessage] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Browse New Arrivals");
  const [ctaUrl, setCtaUrl] = useState("https://www.simateimotorworld.com/cars");
  const [lastResult, setLastResult] = useState<adminApi.MarketingBroadcastResult | null>(null);

  const query = useQuery({
    queryKey: ["admin", "marketing", "subscribers"],
    queryFn: adminApi.getMarketingSubscribers,
  });

  const broadcast = useMutation({
    mutationFn: () =>
      adminApi.sendMarketingBroadcast({
        subject: subject.trim(),
        headline: headline.trim(),
        message: message.trim(),
        ...(ctaLabel.trim() ? { cta_label: ctaLabel.trim() } : {}),
        ...(ctaUrl.trim() ? { cta_url: ctaUrl.trim() } : {}),
      }),
    onSuccess: (res) => {
      setLastResult(res);
      toast.success(res.message);
      setSubject("");
      setHeadline("");
      setMessage("");
    },
    onError: (err) => {
      toast.error(errorMessage(err));
    },
  });

  if (query.isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <RowsSkeleton rows={4} />
      </div>
    );
  }
  if (query.isError) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const data = query.data;
  const subscribers = data.subscribers ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold heading-xl">Opt-In Email Campaigns (Resend)</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Emails are sent strictly to users who affirmatively opted in, with a 1-click
            unsubscribe link in every message (Kenya DPA Section 37).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={data.resend_configured ? "default" : "destructive"}>
            {data.resend_configured ? "Resend Connected" : "RESEND_API_KEY Missing"}
          </Badge>
          <Badge variant="secondary">
            {data.opted_in_count} / {data.total_users} opted in
          </Badge>
        </div>
      </div>

      {!data.resend_configured ? (
        <Alert variant="destructive">
          <ShieldAlert className="size-4" aria-hidden="true" />
          <AlertDescription>
            Add <code className="font-mono font-semibold">RESEND_API_KEY</code> (and optionally{" "}
            <code className="font-mono font-semibold">RESEND_FROM_EMAIL</code>) in Railway Variables
            to send live campaigns.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <Mail className="size-5 text-primary" aria-hidden="true" />
            <h3 className="text-lg font-semibold">Compose Promotional Email</h3>
          </div>

          {lastResult ? (
            <Alert className="mt-4">
              <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
              <AlertDescription>
                {lastResult.message}
                {lastResult.errors.length > 0 ? ` (${lastResult.errors.join("; ")})` : ""}
              </AlertDescription>
            </Alert>
          ) : null}

          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              broadcast.mutate();
            }}
          >
            <div>
              <Label htmlFor="mkt-subject">Email Subject</Label>
              <Input
                id="mkt-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="New Ex-Japan Arrivals in Nairobi — December Stock"
                className="mt-1.5"
                required
              />
            </div>

            <div>
              <Label htmlFor="mkt-headline">Headline</Label>
              <Input
                id="mkt-headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Fresh Verified Vehicles Just Landed"
                className="mt-1.5"
                required
              />
            </div>

            <div>
              <Label htmlFor="mkt-message">Message</Label>
              <Textarea
                id="mkt-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details on new arrivals, transparent KES pricing, or financing options..."
                className="mt-1.5"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="mkt-cta-label">Button Label (optional)</Label>
                <Input
                  id="mkt-cta-label"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="mkt-cta-url">Button Link (optional)</Label>
                <Input
                  id="mkt-cta-url"
                  type="url"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={
                broadcast.isPending ||
                !data.resend_configured ||
                data.opted_in_count === 0 ||
                subject.trim().length < 3 ||
                headline.trim().length < 3 ||
                message.trim().length < 10
              }
              className="w-full"
            >
              {broadcast.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              Send to {data.opted_in_count} Opted-In{" "}
              {data.opted_in_count === 1 ? "Subscriber" : "Subscribers"}
            </Button>
          </form>
        </section>

        <aside className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Opted-In Subscribers</h3>
            <span className="text-xs text-muted-foreground">{subscribers.length} active</span>
          </div>

          {subscribers.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={<Users className="size-7" aria-hidden="true" />}
                title="No opted-in subscribers yet"
                description="Users who check the opt-in box at signup or enable promotional emails in My Account will appear here."
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border/60 text-sm">
              {subscribers.map((sub) => (
                <li key={sub.id} className="py-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{sub.name}</p>
                    <p className="text-xs text-muted-foreground break-all">{sub.email}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {sub.marketing_consent_updated_at
                      ? formatDate(sub.marketing_consent_updated_at)
                      : "Opted in"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
