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

export function PrivacyPolicyContent() {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-foreground">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Privacy Policy · Kenya Data Protection Act, 2019
        </p>
        <p className="mt-1 font-bold text-sm sm:text-base">
          Simatei Motorworld — Privacy Notice
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Last updated: December 2026 · Applies to{" "}
          <a
            href="https://www.simateimotorworld.com"
            className="font-medium text-primary hover:underline"
          >
            www.simateimotorworld.com
          </a>{" "}
          and all vehicle enquiries, listings, and showroom services.
        </p>
      </div>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">1. Who We Are &amp; Contact Details</h3>
        <p>
          <strong className="text-foreground">Simatei Motorworld</strong> is the data controller
          responsible for personal data collected through our automotive marketplace, showroom
          enquiries, test-drive bookings, and vehicle sales in Kenya, in accordance with Section 24
          of the Kenya Data Protection Act, 2019 (Cap. 411C).
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-foreground">Registered Address:</strong> P.O. Box 181-00517,
            Police Dog Unit Road, Lang&apos;ata, Nairobi, Kenya
          </li>
          <li>
            <strong className="text-foreground">Phone / WhatsApp:</strong>{" "}
            <a
              href="tel:+254740892332"
              className="font-mono font-semibold text-primary hover:underline"
            >
              +254 740 892 332
            </a>
          </li>
          <li>
            <strong className="text-foreground">Privacy Email:</strong>{" "}
            <a
              href="mailto:simateimotorworld@gmail.com"
              className="font-medium text-primary hover:underline"
            >
              simateimotorworld@gmail.com
            </a>
          </li>
          <li>
            <strong className="text-foreground">Website:</strong>{" "}
            <a
              href="https://www.simateimotorworld.com"
              className="text-primary hover:underline"
            >
              https://www.simateimotorworld.com
            </a>
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">2. Personal Data We Collect</h3>
        <p>
          We collect only the personal data that are adequate, relevant, and necessary to deliver
          our marketplace and dealership services:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">Account &amp; Contact Details:</strong> Full name,
            email address, Kenyan phone/WhatsApp number, and residential or business address when
            voluntarily provided.
          </li>
          <li>
            <strong className="text-foreground">Listing &amp; Vehicle Details:</strong> Vehicle
            specifications, photographs, asking prices in KES, location, and seller contact numbers
            submitted when listing a vehicle.
          </li>
          <li>
            <strong className="text-foreground">Enquiries &amp; Test-Drive Bookings:</strong>{" "}
            Messages sent through our website, WhatsApp, email, or phone, plus preferred viewing and
            test-drive dates and times.
          </li>
          <li>
            <strong className="text-foreground">Transaction &amp; Verification Records:</strong>{" "}
            Invoices, sale agreements, payment references (including M-Pesa transaction IDs), and
            identification or KRA PIN documents where required for NTSA transfer, due diligence, or
            fraud prevention.
          </li>
          <li>
            <strong className="text-foreground">Technical &amp; Cookie Data:</strong> IP address,
            browser/device type, essential session cookies for login security, and optional
            analytics preferences.
          </li>
        </ul>
        <p>
          We do not collect sensitive personal data (such as health or biometric records) through
          our website.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">3. How &amp; Why We Use Your Data</h3>
        <p>
          In accordance with Sections 25 and 30 of the Data Protection Act, 2019, we process your
          information lawfully, fairly, and transparently for the following purposes:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">Contractual Necessity:</strong> Responding to
            vehicle enquiries, connecting buyers and sellers, scheduling test drives, completing
            vehicle sales/imports, issuing invoices, and processing payments.
          </li>
          <li>
            <strong className="text-foreground">Legal Obligations:</strong> Meeting statutory tax,
            KRA, NTSA, and corporate record-keeping requirements under Kenyan law.
          </li>
          <li>
            <strong className="text-foreground">Legitimate Interests:</strong> Securing user
            accounts, preventing fraudulent listings or spam, and improving site reliability and
            performance.
          </li>
          <li>
            <strong className="text-foreground">Your Consent:</strong> Sending promotional offers or
            vehicle alerts only when you have clearly opted in, and storing non-essential analytics
            cookies only when you accept them.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">4. Direct Marketing &amp; Opt-Out</h3>
        <p>
          We send promotional messages (such as new arrivals or financing offers) only with your
          affirmative opt-in. You can opt out at any time at no cost by replying to the message or
          contacting{" "}
          <a
            href="mailto:simateimotorworld@gmail.com"
            className="font-medium text-primary hover:underline"
          >
            simateimotorworld@gmail.com
          </a>
          , and we will stop marketing communications without delay in line with Section 37 of the
          Act.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">5. Cookies &amp; Site Preferences</h3>
        <p>
          We use strictly necessary session cookies to keep you signed in and protect your account,
          functional cookies to remember your search filters and saved vehicles, and optional
          analytics cookies to improve marketplace performance. You can accept, reject, or adjust
          non-essential cookies at any time using the{" "}
          <strong className="text-foreground">Cookie Settings</strong> link in our footer.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">6. Data Retention &amp; Secure Disposal</h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">Sales, Invoices &amp; Verification Records:</strong>{" "}
            Retained for <strong className="text-foreground">seven (7) years</strong> to meet KRA
            and statutory obligations under the Tax Procedures Act, 2015.
          </li>
          <li>
            <strong className="text-foreground">Enquiries &amp; Marketing Consent Records:</strong>{" "}
            Retained for <strong className="text-foreground">three (3) years</strong> from last
            contact or consent/objection, unless a vehicle transaction is completed.
          </li>
          <li>
            <strong className="text-foreground">Website Analytics &amp; Technical Logs:</strong>{" "}
            Retained for up to <strong className="text-foreground">twelve (12) months</strong>.
          </li>
        </ul>
        <p>
          Once retention periods expire, personal data are securely deleted, anonymised, or
          physically destroyed in line with Section 39 of the Data Protection Act.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">7. Data Sharing &amp; Cross-Border Transfers</h3>
        <p>
          We <strong className="text-foreground">never sell</strong> your phone number, email, or
          personal data to third-party marketers. We share information only with:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Relevant buyers, sellers, or Simatei showroom staff needed to complete your enquiry,
            viewing, or vehicle purchase.
          </li>
          <li>
            Trusted infrastructure, cloud hosting, image storage, and payment/M-Pesa service
            providers bound by confidentiality and data-processing obligations (Section 42).
          </li>
        </ul>
        <p>
          Where cloud infrastructure operates outside Kenya, we apply appropriate contractual and
          security safeguards required under Section 48 of the Data Protection Act, 2019 and the
          Data Protection (General) Regulations, 2021.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">8. Security Safeguards &amp; Breach Notification</h3>
        <p>
          We protect personal data using HTTPS encryption in transit, encrypted cloud storage,
          hashed passwords, role-based access controls, and ongoing security monitoring. If a
          confirmed personal data breach poses a risk to your rights and freedoms, we will notify
          the <strong className="text-foreground">Office of the Data Protection Commissioner (ODPC)</strong>{" "}
          within <strong className="text-foreground">72 hours</strong> (Section 43) and inform
          affected individuals without undue delay where high risk applies.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">9. Your Rights Under Kenya&apos;s Data Protection Act</h3>
        <p>Under Sections 26–40 of the Data Protection Act, 2019, you have the right to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">Access:</strong> Request confirmation and a free
            copy of your personal data (responded to within 7 days).
          </li>
          <li>
            <strong className="text-foreground">Rectification:</strong> Update your profile in My
            Account or request correction of inaccurate records (within 14 days).
          </li>
          <li>
            <strong className="text-foreground">Erasure &amp; Restriction:</strong> Request deletion
            or restriction of processing where data are no longer needed, subject to statutory
            retention rules (within 14 days).
          </li>
          <li>
            <strong className="text-foreground">Objection &amp; Portability:</strong> Object to
            legitimate-interest processing or direct marketing at any time, or request a
            machine-readable copy of your data (within 30 days).
          </li>
          <li>
            <strong className="text-foreground">Children&apos;s Privacy:</strong> Our services are
            intended for adults aged 18 and above. Any minor&apos;s data collected inadvertently
            without verifiable parental/guardian consent will be deleted promptly (Section 33).
          </li>
        </ul>
        <p>
          To exercise any of these rights, email{" "}
          <a
            href="mailto:simateimotorworld@gmail.com"
            className="font-medium text-primary hover:underline"
          >
            simateimotorworld@gmail.com
          </a>{" "}
          or call{" "}
          <a
            href="tel:+254740892332"
            className="font-mono font-semibold text-primary hover:underline"
          >
            +254 740 892 332
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">10. Regulatory Complaints (ODPC)</h3>
        <p>
          If you are not satisfied with how we handle a privacy concern, you have the right to lodge
          a complaint with the{" "}
          <strong className="text-foreground">
            Office of the Data Protection Commissioner (ODPC)
          </strong>
          :
        </p>
        <div className="rounded-lg border border-border bg-muted/40 p-3.5 space-y-1 text-xs">
          <p className="font-semibold text-foreground">
            Office of the Data Protection Commissioner (Kenya)
          </p>
          <p>Britam Tower, Upper Hill, P.O. Box 30057-00100, Nairobi</p>
          <p>
            Email:{" "}
            <a href="mailto:complaints@odpc.go.ke" className="text-primary hover:underline">
              complaints@odpc.go.ke
            </a>{" "}
            /{" "}
            <a href="mailto:info@odpc.go.ke" className="text-primary hover:underline">
              info@odpc.go.ke
            </a>
          </p>
          <p>
            Telephone:{" "}
            <a href="tel:+254796954269" className="font-mono text-primary hover:underline">
              +254 796 954 269
            </a>
            {" · "}Website:{" "}
            <a
              href="https://www.odpc.go.ke"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              www.odpc.go.ke
            </a>
          </p>
        </div>
      </section>
    </div>
  );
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
            <TabsContent value="privacy" className="mt-0">
              <PrivacyPolicyContent />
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
