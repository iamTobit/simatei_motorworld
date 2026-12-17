import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrivacyPolicyContent } from "@/components/common/LegalDialog";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Simatei Motorworld" },
      {
        name: "description",
        content:
          "Privacy Policy for Simatei Motorworld under the Kenya Data Protection Act, 2019 (Cap. 411C).",
      },
      { property: "og:title", content: "Privacy Policy — Simatei Motorworld" },
      {
        property: "og:description",
        content:
          "Privacy Policy for Simatei Motorworld under the Kenya Data Protection Act, 2019 (Cap. 411C).",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to home
        </Link>
      </Button>

      <header className="mt-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="eyebrow">Kenya Data Protection Act, 2019</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold heading-xl">Privacy Policy</h1>
        </div>
      </header>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8 text-sm leading-relaxed text-muted-foreground">
        <PrivacyPolicyContent />
      </div>
    </div>
  );
}
