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
          ODPC-Compliant Privacy Policy
        </p>
        <p className="mt-1 font-bold text-sm sm:text-base">
          Privacy Notice — Simatei Motorworld Internal
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Effective date: 26 November 2026 · Audit Ref: 4f6be1d5 · Kenya Data Protection Act, 2019
        </p>
      </div>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">1. Controller Identity &amp; Scope</h3>
        <p>
          <strong className="text-foreground">1.1 Data controller</strong> – Simatei Motorworld
          Internal (the &ldquo;Company&rdquo;) is the data controller within the meaning of Section
          24 of the Data Protection Act, 2019.
        </p>
        <p>
          <strong className="text-foreground">1.2 Registered address</strong> – Nairobi, Kenya
          (Registered Physical Address).
        </p>
        <p>
          <strong className="text-foreground">1.3 Contact details</strong> – Telephone/WhatsApp:{" "}
          <a
            href="tel:+254740892332"
            className="font-mono font-semibold text-primary hover:underline"
          >
            +254 740 892 332
          </a>
          {" · "}Email (privacy-compliance channel):{" "}
          <a
            href="mailto:simateimotorworld@gmail.com"
            className="font-medium text-primary hover:underline"
          >
            simateimotorworld@gmail.com
          </a>
        </p>
        <p>
          <strong className="text-foreground">1.4 Website</strong> –{" "}
          <a
            href="https://www.simateimotorworldinternal.co.ke"
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            https://www.simateimotorworldinternal.co.ke
          </a>
        </p>
        <p>
          <strong className="text-foreground">1.5 Privacy enquiries</strong> – All privacy-related
          enquiries are managed via the dedicated privacy-compliance channel above (or a designated
          Data Protection Officer where the Company is later required to appoint one under Section
          24).
        </p>
        <p>
          <strong className="text-foreground">1.6 Scope</strong> – This notice applies to personal
          data processed in connection with client enquiries, service contracts, billing, and the
          Company&apos;s website analytics.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">2. Data Protection Principles</h3>
        <p>
          The Company processes personal data in strict compliance with the eight principles set out
          in Section 25 of the Data Protection Act, 2019 and Article 31(c)–(d) of the Constitution
          of Kenya, 2010:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">2.1 Lawful, fair and transparent processing</strong>{" "}
            – All processing is carried out lawfully, fairly and in a transparent manner (Section
            25(b)).
          </li>
          <li>
            <strong className="text-foreground">2.2 Purpose limitation</strong> – Personal data are
            collected for specified, explicit and legitimate purposes and are not further processed
            in a manner incompatible with those purposes (Section 25(c)).
          </li>
          <li>
            <strong className="text-foreground">2.3 Data minimisation</strong> – Only data that are
            adequate, relevant and necessary for the intended purposes are collected (Section
            25(d)).
          </li>
          <li>
            <strong className="text-foreground">2.4 Accuracy</strong> – Reasonable steps are taken
            to ensure that personal data are accurate and, where necessary, kept up-to-date (Section
            25(e)).
          </li>
          <li>
            <strong className="text-foreground">2.5 Storage limitation</strong> – Data are retained
            only for as long as necessary for the purposes for which they were collected, in
            accordance with the retention schedule set out in Section 7 of this notice (Section
            25(f)).
          </li>
          <li>
            <strong className="text-foreground">2.6 Integrity and confidentiality</strong> –
            Appropriate technical and organisational safeguards are applied to protect data against
            unauthorised access, loss, destruction or damage (Section 25(g)).
          </li>
          <li>
            <strong className="text-foreground">2.7 Accountability</strong> – The Company maintains
            records of processing activities, consents, risk assessments and staff training to
            demonstrate compliance (Section 25(h)).
          </li>
          <li>
            <strong className="text-foreground">2.8 Respect for family and private affairs</strong>{" "}
            – Where personal data relate to family or private affairs, the Company ensures a valid
            explanation for the processing is provided (Section 25(e)-related).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">3. Categories of Personal Data Collected</h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">3.1 Identification data</strong> – Name, residential
            or business address, telephone number, email address, and government-issued
            identification numbers (e.g., National ID, passport) supplied voluntarily by prospects
            or customers.
          </li>
          <li>
            <strong className="text-foreground">3.2 Transactional data</strong> – Contractual
            documents, invoices, payment references (including M-Pesa transaction IDs), vehicle
            specifications, delivery details and banking information required to effect payment.
          </li>
          <li>
            <strong className="text-foreground">3.3 Communication data</strong> – Records of
            enquiries made via the website, WhatsApp, email or telephone, including the content of
            messages and any attached documents.
          </li>
          <li>
            <strong className="text-foreground">3.4 Verification documents</strong> – Copies of
            identification, tax registration (KRA PIN), and business registration documents
            submitted for due-diligence or fraud-prevention purposes.
          </li>
          <li>
            <strong className="text-foreground">3.5 Technical data</strong> – IP addresses, device
            identifiers, browser type, cookie identifiers and analytics data collected automatically
            when users interact with the Company&apos;s website.
          </li>
          <li>
            <strong className="text-foreground">3.6 Marketing preferences</strong> – Records of
            consent or objection to direct marketing communications.
          </li>
        </ul>
        <p>
          No special categories of sensitive personal data (e.g., health, biometric) are processed
          by the Company.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">4. Purposes &amp; Lawful Bases for Processing</h3>
        <p className="text-xs font-medium text-foreground">Purpose — Lawful basis (Section 30(1))</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">4.1</strong> Respond to enquiries, provide
            quotations and negotiate contracts: <em>Contractual necessity</em> – Section 30(1)(b)(i).
          </li>
          <li>
            <strong className="text-foreground">4.2</strong> Perform sale, import and delivery of
            motor vehicles, issue invoices and collect payments (including M-Pesa):{" "}
            <em>Contractual necessity</em> – Section 30(1)(b)(i).
          </li>
          <li>
            <strong className="text-foreground">4.3</strong> Comply with statutory obligations (tax,
            KRA reporting, SHA deductions, NSSF, etc.): <em>Legal obligation</em> – Section
            30(1)(b)(ii).
          </li>
          <li>
            <strong className="text-foreground">4.4</strong> Protect legitimate business interests
            (fraud prevention, security of IT systems): <em>Legitimate interests</em> – Section
            30(1)(b)(vii).
          </li>
          <li>
            <strong className="text-foreground">4.5</strong> Send direct marketing communications
            where the data subject has opted-in: <em>Consent</em> – Section 30(1)(a) together with
            Section 32.
          </li>
          <li>
            <strong className="text-foreground">4.6</strong> Analyse website usage for performance
            optimisation and security monitoring: <em>Legitimate interests</em> – Section
            30(1)(b)(vii).
          </li>
          <li>
            <strong className="text-foreground">4.7</strong> Retain records for statutory retention
            periods (tax, employment, corporate): <em>Legal obligation</em> – Section 30(1)(b)(ii).
          </li>
          <li>
            <strong className="text-foreground">4.8</strong> Transfer data to overseas service
            providers for cloud hosting or specialised analytics (where required):{" "}
            <em>Legitimate interests or Consent</em> where the data are not sensitive, in compliance
            with Section 48 and Part VII (Regulations 40–48) of the General Regulations.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">5. Direct Marketing &amp; Communications</h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">5.1</strong> The Company may send promotional
            material (e.g., new vehicle launches, special financing offers) only to individuals who
            have provided a <strong className="text-foreground">clear, affirmative opt-in</strong>.
          </li>
          <li>
            <strong className="text-foreground">5.2</strong> Each marketing message contains a
            simple, cost-free mechanism to <strong className="text-foreground">opt-out</strong>{" "}
            within forty-eight (48) hours of receipt.
          </li>
          <li>
            <strong className="text-foreground">5.3</strong> Where a data subject objects to direct
            marketing, the Company will cease all such communications without delay, in accordance
            with Section 37 of the Data Protection Act, 2019 and Regulations 15–17 of the General
            Regulations.
          </li>
          <li>
            <strong className="text-foreground">5.4</strong> Marketing consents are recorded and
            retained for a period of three (3) years to evidence compliance.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">6. Digital Portals, Cookies &amp; Analytics</h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">6.1</strong> The Company&apos;s website uses session
            cookies to maintain user authentication and functional cookies for essential services
            (e.g., shopping-cart-like vehicle-selection tools).
          </li>
          <li>
            <strong className="text-foreground">6.2</strong> Analytical cookies (e.g., Google
            Analytics) are employed to monitor traffic, improve user experience and detect security
            incidents.
          </li>
          <li>
            <strong className="text-foreground">6.3</strong> Users are presented with a{" "}
            <strong className="text-foreground">cookie consent banner</strong> on first visit,
            allowing them to <strong className="text-foreground">accept or reject</strong>{" "}
            non-essential cookies.
          </li>
          <li>
            <strong className="text-foreground">6.4</strong> All cookie-related processing complies
            with Regulation 9 of the General Regulations (access) and Regulation 11 (restriction)
            where users withdraw consent.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">7. Data Retention Schedule &amp; Secure Disposal</h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">7.1 Customer and transaction records</strong> –
            Retained for <strong className="text-foreground">seven (7) years</strong> to satisfy KRA
            tax obligations under Section 23(1) of the Tax Procedures Act, 2015, after which they
            are securely destroyed or anonymised.
          </li>
          <li>
            <strong className="text-foreground">7.2 Prospect and enquiry data</strong> – Retained
            for <strong className="text-foreground">three (3) years</strong> from the date of last
            contact, unless a contract is concluded, in which case the retention period of Section
            7.1 applies.
          </li>
          <li>
            <strong className="text-foreground">7.3 Verification documents</strong> – Retained for{" "}
            <strong className="text-foreground">seven (7) years</strong> to comply with anti-fraud
            and statutory verification requirements.
          </li>
          <li>
            <strong className="text-foreground">7.4 Website analytics and cookie logs</strong> –
            Retained for <strong className="text-foreground">twelve (12) months</strong> for
            performance monitoring; aggregated data may be kept longer for statistical purposes.
          </li>
          <li>
            <strong className="text-foreground">7.5 Marketing consent records</strong> – Retained
            for <strong className="text-foreground">three (3) years</strong> from the date of
            consent or objection.
          </li>
          <li>
            <strong className="text-foreground">7.6</strong> All disposals are performed using
            industry-standard secure deletion methods or physical shredding where paper records are
            involved, in line with Section 39 of the Data Protection Act and Part VII (Regulations
            40–48) of the General Regulations.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">8. Third Parties &amp; Cross-Border Transfers</h3>
        <p>
          <strong className="text-foreground">8.1</strong> The Company engages the following
          categories of third-party service providers:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Cloud hosting and data-storage providers</li>
          <li>Payment-gateway operators (including M-Pesa aggregators)</li>
          <li>Email-marketing platforms</li>
          <li>Analytics and cookie-management services</li>
        </ul>
        <p>
          <strong className="text-foreground">8.2</strong> Each processor is bound by a{" "}
          <strong className="text-foreground">written data-processing agreement</strong> that
          incorporates the obligations set out in Section 42 of the Data Protection Act and the
          relevant provisions of the General Regulations.
        </p>
        <p>
          <strong className="text-foreground">8.3</strong> Where personal data are transferred
          outside Kenya (e.g., to cloud providers located in the European Economic Area or United
          States), the Company ensures{" "}
          <strong className="text-foreground">appropriate safeguards</strong> by:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            entering into <strong className="text-foreground">binding contractual clauses</strong>{" "}
            that meet the requirements of Section 48 and Part VII (Regulations 40–48) of the General
            Regulations, or
          </li>
          <li>
            relying on an <strong className="text-foreground">adequacy decision</strong> issued by
            the Data Commissioner, or
          </li>
          <li>
            obtaining <strong className="text-foreground">explicit consent</strong> from the data
            subject where the transfer is not otherwise covered (Section 49(1)).
          </li>
        </ul>
        <p>
          <strong className="text-foreground">8.4</strong> No sensitive personal data are
          transferred abroad without the data subject&apos;s explicit consent and documented
          authorisation by the Data Commissioner, as required by Section 49(1).
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">9. Security Safeguards &amp; 72-Hour Breach Notice</h3>
        <p>
          <strong className="text-foreground">9.1</strong> The Company implements{" "}
          <strong className="text-foreground">technical safeguards</strong> such as encryption at
          rest and in transit, firewalls, intrusion-detection systems, and regular vulnerability
          assessments.
        </p>
        <p>
          <strong className="text-foreground">9.2 Organisational safeguards</strong> include
          role-based access controls, staff training on data-privacy obligations, and a documented
          incident-response plan.
        </p>
        <p>
          <strong className="text-foreground">9.3</strong> In the event of a confirmed personal-data
          breach that is likely to result in a risk to the rights and freedoms of data subjects, the
          Company shall:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-foreground">
              Notify the Office of the Data Protection Commissioner (ODPC)
            </strong>{" "}
            within <strong className="text-foreground">seventy-two (72) hours</strong> of becoming
            aware of the breach, in accordance with Section 43 of the Data Protection Act and the
            Computer Misuse and Cybercrimes Act, 2018.
          </li>
          <li>
            <strong className="text-foreground">Inform affected data subjects</strong> without undue
            delay where the breach is likely to result in a high risk to their interests, providing
            clear information on the nature of the breach and remedial steps.
          </li>
        </ul>
        <p>
          <strong className="text-foreground">9.4</strong> All breach-related documentation is
          retained for a minimum of <strong className="text-foreground">two (2) years</strong> for
          regulatory review.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">
          10. Statutory Data Subject Rights &amp; Child Protection
        </h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-foreground">10.1 Right of Access</strong> – You may request
            confirmation of whether the Company processes your personal data and obtain a copy of
            such data <strong className="text-foreground">free of charge within seven (7) days</strong>{" "}
            (Section 26(b) &amp; Regulation 9).
          </li>
          <li>
            <strong className="text-foreground">10.2 Right to Rectification</strong> – If any of
            your personal data are inaccurate or incomplete, you may request correction{" "}
            <strong className="text-foreground">within fourteen (14) days</strong> (Section 40 &amp;
            Regulation 10).
          </li>
          <li>
            <strong className="text-foreground">
              10.3 Right to Erasure (&ldquo;Right to be Forgotten&rdquo;)
            </strong>{" "}
            – You may request deletion of your personal data where the processing is no longer
            necessary for the purposes for which it was collected, subject to statutory retention
            obligations, <strong className="text-foreground">within fourteen (14) days</strong>{" "}
            (Section 40 &amp; Regulation 12).
          </li>
          <li>
            <strong className="text-foreground">10.4 Right to Restrict Processing</strong> – You may
            ask the Company to limit the processing of your data{" "}
            <strong className="text-foreground">within fourteen (14) days</strong> (Section 34 &amp;
            Regulation 11).
          </li>
          <li>
            <strong className="text-foreground">10.5 Right to Object</strong> – You may object, on
            grounds relating to your particular situation, to processing that is based on legitimate
            interests or direct marketing (Section 36).
          </li>
          <li>
            <strong className="text-foreground">10.6 Automated Decision-Making &amp; Profiling</strong>{" "}
            – Where decisions are made solely by automated means that produce legal or similarly
            significant effects, you have the right to obtain human intervention, express your point
            of view and contest the decision (Section 35).
          </li>
          <li>
            <strong className="text-foreground">10.7 Direct Marketing</strong> – You may object to
            direct marketing at any time; the Company will cease such communications without delay
            (Section 37 &amp; Regulations 15–17).
          </li>
          <li>
            <strong className="text-foreground">10.8 Data Portability</strong> – Upon request, you
            may receive a structured, commonly used and machine-readable copy of your personal data{" "}
            <strong className="text-foreground">within thirty (30) days</strong> (Section 38 &amp;
            Regulation 13).
          </li>
          <li>
            <strong className="text-foreground">10.9 Children&apos;s Personal Data</strong> – The
            Company&apos;s services are{" "}
            <strong className="text-foreground">
              not directed at persons under the age of eighteen (18)
            </strong>
            . Where a minor&apos;s personal data are inadvertently collected, the Company will
            delete such data unless a{" "}
            <strong className="text-foreground">verifiable parental or guardian consent</strong> is
            obtained in accordance with Section 33 of the Data Protection Act.
          </li>
        </ul>
        <p>
          All requests should be directed to the privacy-compliance contact channel set out in
          Section 1.3. The Company will respond in accordance with the statutory timelines without
          charging a fee, except where the request is manifestly unfounded or excessive.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="font-bold text-foreground">11. Regulatory Recourse &amp; ODPC Complaints</h3>
        <p>
          <strong className="text-foreground">11.1</strong> If you consider that the Company has
          breached the Data Protection Act, 2019, you may lodge a complaint with the{" "}
          <strong className="text-foreground">
            Office of the Data Protection Commissioner (ODPC)
          </strong>
          .
        </p>
        <div className="rounded-lg border border-border bg-muted/40 p-3.5 space-y-1 text-xs">
          <p className="font-semibold text-foreground">
            11.2 ODPC Contact Details (Section 56 &amp; Complaints Handling Regulations, 2021, Reg. 4)
          </p>
          <p>Office of the Data Protection Commissioner</p>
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
          </p>
          <p>
            Website:{" "}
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
        <p>
          <strong className="text-foreground">11.3</strong> The ODPC may impose administrative
          penalties of up to <strong className="text-foreground">KES 5,000,000</strong> or{" "}
          <strong className="text-foreground">1% of the preceding financial year&apos;s turnover</strong>
          , whichever is lower (Sections 62–63), as well as civil compensation (Section 65) and
          criminal liability where applicable (Sections 72–73).
        </p>
        <p>
          <strong className="text-foreground">11.4</strong> The Company will cooperate fully with
          any ODPC investigation and will take remedial action as required.
        </p>
      </section>

      <div className="rounded-lg border border-border/80 bg-muted/30 p-3 text-[11px] leading-relaxed text-muted-foreground">
        <p>
          <strong className="text-foreground">Legal Disclaimer:</strong> This privacy notice is
          aligned with the Kenya Data Protection Act, 2019 and the Data Protection (General)
          Regulations, 2021 (Audit Ref: 4f6be1d5). It does not constitute formal legal advice or
          representation under the Advocates Act (Cap 16, Laws of Kenya).
        </p>
      </div>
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
