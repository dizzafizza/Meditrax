import { useParams, Link, Navigate } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import { ShieldCheck, FileText, Stethoscope } from "lucide-react";
import { EFFECTIVE_DATE, ISSUES_PRIVACY_NOTE, ISSUES_URL, LEGAL_DOCS, PUBLIC_DISCLAIMER_URL, PUBLIC_PRIVACY_URL, PUBLIC_TERMS_URL } from "@/lib/legalDocs";
import { MEDICAL_CHANGE_REMINDER, MEDICAL_DEVICE_DISCLAIMER } from "@/lib/medicalCopy";

const ICONS = { privacy: ShieldCheck, terms: FileText, disclaimer: Stethoscope };
const PUBLIC_URLS = { privacy: PUBLIC_PRIVACY_URL, terms: PUBLIC_TERMS_URL, disclaimer: PUBLIC_DISCLAIMER_URL };

export default function Legal({ doc: docProp }) {
  const { doc: docParam } = useParams();
  const doc = docProp || docParam;
  const d = LEGAL_DOCS[doc];
  if (!d) return <Navigate to="/legal/privacy" replace />;
  const Icon = ICONS[doc] || ShieldCheck;

  return (
    <div>
      <PageHeader back title={d.title} subtitle={`Effective ${EFFECTIVE_DATE}`} />
      <div className="px-4 pb-8 space-y-4">
        <div className="card-soft p-4 flex gap-3 items-start">
          <Icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              {MEDICAL_DEVICE_DISCLAIMER} {MEDICAL_CHANGE_REMINDER}
            </p>
            <p className="text-sm text-muted-foreground">
              Meditrax stores your health records on this device. Optional AI sends request data to OpenRouter only after you turn AI on.
            </p>
            <a href={PUBLIC_URLS[doc]} className="text-xs text-primary underline underline-offset-2" data-testid={`legal-public-${doc}`}>
              Open this document as a public web page
            </a>
            {doc === "privacy" && (
              <p className="text-xs text-muted-foreground">
                Privacy questions:{" "}
                <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2" data-testid="legal-issues-link">
                  GitHub Issues
                </a>
                . {ISSUES_PRIVACY_NOTE}
              </p>
            )}
          </div>
        </div>

        {d.sections.map((s) => (
          <section key={s.h} className="card-soft p-4">
            <h2 className="font-semibold mb-2">{s.h}</h2>
            {s.p.map((t, i) => (
              <p key={i} className="text-sm text-muted-foreground mt-2 first:mt-0">{t}</p>
            ))}
          </section>
        ))}

        <div className="flex flex-wrap gap-2 justify-center pt-2">
          {Object.entries(LEGAL_DOCS).filter(([k]) => k !== doc).map(([k, v]) => (
            <Link key={k} to={`/legal/${k}`} className="text-xs rounded-full border border-border px-3 py-1.5 text-primary" data-testid={`legal-link-${k}`}>
              {v.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
