import { useEffect, useState } from "react";
import { FileText, PhoneCall, Scale, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export type LegalTab = "privacy" | "terms";

const OPEN_LEGAL_EVENT = "simatei:open-legal-dialog";

export function openLegalDialog(tab: LegalTab = "privacy") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<LegalTab>(OPEN_LEGAL_EVENT, { detail: tab }));
}

export function LegalDialog() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<LegalTab>("privacy");

  useEffect(() => {
    function handleOpen(event: Event) {
      const custom = event as CustomEvent<LegalTab>;
      setTab(custom.detail === "terms" ? "terms" : "privacy");
      setOpen(true);
    }

    window.addEventListener(OPEN_LEGAL_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_LEGAL_EVENT, handleOpen);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <div className="border-b border-border px-6 pt-6 pb-4">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Scale className="size-4" aria-hidden="true" />
              </span>
              <DialogTitle className="text-xl">Legal, Privacy &amp; Terms</DialogTitle>
            </div>
            <DialogDescription className="text-xs sm:text-sm">
              Aligned with Kenya&apos;s Data Protection Act, 2019 (Cap. 411C) and consumer
              protection standards.
            </DialogDescription>
          </DialogHeader>
        </div>

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as LegalTab)}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="px-6 pt-3">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="privacy" className="gap-1.5 text-xs sm:text-sm">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                <span>Privacy Policy (Kenya DPA)</span>
              </TabsTrigger>
              <TabsTrigger value="terms" className="gap-1.5 text-xs sm:text-sm">
                <FileText className="size-3.5" aria-hidden="true" />
                <span>Terms of Service</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 text-xs sm:text-sm leading-relaxed text-muted-foreground space-y-4">
            <TabsContent value="privacy" className="mt-0 space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-foreground">
                <p className="font-semibold text-xs sm:text-sm">
                  Data Controller: Simatei Motorworld (Kenya)
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Effective Date: 2026 · Contact our Data Protection &amp; Concierge Desk at{" "}
                  <a href="tel:+254740892332" className="font-mono font-semibold text-primary hover:underline">
                    +254 740 892 332
                  </a>
                  .
                </p>
              </div>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">1. Personal Data We Collect</h3>
                <p>
                  When you register an account, list a vehicle, submit an enquiry, or book a test
                  drive on Simatei Motorworld, we collect only the information necessary to deliver
                  the service:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Identity &amp; contact details: Full name, email address, and Kenyan phone/WhatsApp number.</li>
                  <li>Listing data: Vehicle specifications, photos, asking price in KES, and location.</li>
                  <li>Booking &amp; enquiry records: Preferred test-drive date/time and enquiry messages.</li>
                  <li>Essential session cookies used for authentication and your chosen cookie preferences.</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">2. Lawful Basis &amp; How We Use Your Data</h3>
                <p>
                  In accordance with Section 30 of the <strong>Kenya Data Protection Act, 2019</strong>,
                  we process your personal data based on your explicit consent and contractual
                  necessity to:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Connect you directly with verified vehicle sellers or our Simatei Admin Concierge.</li>
                  <li>Schedule, confirm, and manage vehicle viewings and test-drive appointments.</li>
                  <li>Prevent fraudulent listings, spam, and unauthorized account access.</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">3. Sharing &amp; Storage</h3>
                <p>
                  We <strong>never sell</strong> your phone number or email address to third-party
                  marketers. When you enquire about a vehicle or publish a listing, your relevant
                  contact information is shared solely with the counterparty or Simatei support staff
                  to complete the viewing or transaction. Data is stored securely on encrypted cloud
                  infrastructure with strict access controls.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">
                  4. Your Rights Under the Kenya Data Protection Act, 2019
                </h3>
                <p>As a data subject in Kenya (Sections 26–40), you have the right to:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Be informed of the use to which your personal data is put.</li>
                  <li>Access, update, or correct your profile and phone number at any time via My Account.</li>
                  <li>Request deletion/erasure of your account, listings, enquiries, or phone records.</li>
                  <li>Object to non-essential analytics cookies via Cookie Settings.</li>
                  <li>
                    Lodge a complaint with the{" "}
                    <strong className="text-foreground">
                      Office of the Data Protection Commissioner (ODPC) Kenya
                    </strong>{" "}
                    if you believe your privacy rights have been infringed.
                  </li>
                </ul>
              </section>
            </TabsContent>

            <TabsContent value="terms" className="mt-0 space-y-4">
              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">1. Marketplace Role</h3>
                <p>
                  Simatei Motorworld operates an online automotive marketplace connecting vehicle
                  buyers and sellers across Kenya. Unless expressly noted as a Simatei Showroom
                  direct sale, individual listings are published by their respective sellers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">2. Buyer Verification &amp; NTSA Guidance</h3>
                <p>
                  We encourage all buyers to conduct a physical mechanical inspection, verify
                  ownership records via the official <strong>NTSA TIMS</strong> portal (logbook
                  search), and never send cash deposits before inspecting the vehicle. You can
                  contact Simatei Admin Concierge at{" "}
                  <a href="tel:+254740892332" className="font-mono font-semibold text-primary hover:underline">
                    +254 740 892 332
                  </a>{" "}
                  for assisted inspection and safe transfer support.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">3. Seller Obligations</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Provide accurate vehicle specifications (year, mileage, engine CC, condition, and KES price).</li>
                  <li>Upload only genuine photographs of the actual vehicle offered for sale.</li>
                  <li>Promptly update listing status to Reserved or Sold once a deal is closed.</li>
                  <li>Fraudulent, misleading, or stolen vehicle listings are removed immediately and accounts blocked.</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-foreground">4. Test-Drive Appointments</h3>
                <p>
                  Test drives are scheduled during business hours (Monday – Saturday, 08:00 – 18:00
                  EAT) and require a valid Kenyan driving licence presented at the time of the
                  appointment.
                </p>
              </section>
            </TabsContent>
          </div>
        </Tabs>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-6 py-3.5">
          <a
            href="tel:+254740892332"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
          >
            <PhoneCall className="size-3.5" aria-hidden="true" />
            <span>Questions? Call +254 740 892 332</span>
          </a>
          <Button size="sm" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
