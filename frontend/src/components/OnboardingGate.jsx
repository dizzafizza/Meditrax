import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getSettings, updateSettings } from "@/lib/api";
import { downloadDefaultBackup } from "@/lib/backupDownload";
import { MEDICAL_CHANGE_REMINDER, MEDICAL_DEVICE_DISCLAIMER } from "@/lib/medicalCopy";
import { toast } from "sonner";

export default function OnboardingGate() {
  const qc = useQueryClient();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (settings && !settings.seen_onboarding) setOpen(true);
  }, [settings]);

  async function finish() {
    setBusy(true);
    try {
      await updateSettings({ seen_onboarding: true });
      qc.invalidateQueries({ queryKey: ["settings"] });
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  async function exportNow() {
    try {
      await downloadDefaultBackup();
      toast.success("Backup downloaded");
    } catch {
      toast.error("Could not export backup");
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) finish(); }}>
      <DialogContent className="max-w-md rounded-2xl max-h-[min(90dvh,calc(100dvh-2rem))] overflow-y-auto" data-testid="onboarding-dialog">
        <DialogHeader>
          <DialogTitle>Welcome to Meditrax</DialogTitle>
          <DialogDescription>
            A private medication log that stays on this device.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>{MEDICAL_DEVICE_DISCLAIMER}</p>
          <p>{MEDICAL_CHANGE_REMINDER}</p>
          <p>Your medications and logs are stored only on this device. There is no account and no Meditrax server copy. Export a backup so a lost phone or cleared browser does not erase your records.</p>
          <p>
            Optional AI stays off until you turn it on after a separate disclosure.
            {" "}<Link to="/legal/disclaimer" className="text-primary underline underline-offset-2">Medical disclaimer</Link>
            {" · "}
            <Link to="/about" className="text-primary underline underline-offset-2">About</Link>
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" className="rounded-xl" onClick={exportNow} data-testid="onboarding-export-button">Export backup</Button>
          <Button type="button" className="rounded-xl" onClick={finish} disabled={busy} data-testid="onboarding-continue-button">
            {busy ? "Saving…" : "Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
