import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { MEDICAL_CHANGE_REMINDER, MEDICAL_DEVICE_DISCLAIMER } from "@/lib/medicalCopy";
import { ISSUES_PRIVACY_NOTE, ISSUES_URL } from "@/lib/legalDocs";
import { downloadDefaultBackup } from "@/lib/backupDownload";
import { toast } from "sonner";
import { Download, ShieldCheck, Stethoscope } from "lucide-react";

export default function About() {
  async function exportNow() {
    try {
      await downloadDefaultBackup();
      toast.success("Backup downloaded");
    } catch {
      toast.error("Could not export backup");
    }
  }

  return (
    <div>
      <PageHeader back title="About Meditrax" subtitle="Tracking stays on this device" />
      <div className="px-4 pb-8 space-y-4">
        <div className="card-soft p-4 space-y-2">
          <div className="flex items-center gap-2"><Stethoscope className="h-4 w-4 text-primary" /><p className="font-semibold">Medical disclaimer</p></div>
          <p className="text-sm text-muted-foreground">{MEDICAL_DEVICE_DISCLAIMER}</p>
          <p className="text-sm text-muted-foreground">{MEDICAL_CHANGE_REMINDER}</p>
          <Link to="/legal/disclaimer" className="text-xs text-primary underline underline-offset-2">Read the full disclaimer</Link>
        </div>

        <div className="card-soft p-4 space-y-2">
          <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /><p className="font-semibold">Your data</p></div>
          <p className="text-sm text-muted-foreground">
            There is no account and no Meditrax server copy of your medications or logs. Records stay on this device unless you export a backup or turn AI on.
          </p>
          <Button className="rounded-xl" onClick={exportNow} data-testid="about-export-button">
            <Download className="h-4 w-4 mr-1" />Export a backup
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/legal/privacy" className="text-xs rounded-full border border-border px-3 py-1.5 text-primary">Privacy Policy</Link>
          <a href="/privacy.html" className="text-xs rounded-full border border-border px-3 py-1.5 text-primary">Public privacy page</a>
          <Link to="/legal/terms" className="text-xs rounded-full border border-border px-3 py-1.5 text-primary">Terms of Use</Link>
          <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="text-xs rounded-full border border-border px-3 py-1.5 text-primary" data-testid="about-issues-link">GitHub Issues</a>
        </div>
        <p className="text-xs text-muted-foreground">{ISSUES_PRIVACY_NOTE}</p>
      </div>
    </div>
  );
}
