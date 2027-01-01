import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getSettings, updateSettings } from "@/lib/api";
import { downloadDefaultBackup } from "@/lib/backupDownload";
import { toast } from "sonner";
import { Download } from "lucide-react";

export default function BackupPrompt() {
  const qc = useQueryClient();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  if (!settings || settings.backup_prompt_dismissed || !settings.seen_onboarding) return null;

  async function exportNow() {
    try {
      await downloadDefaultBackup();
      await updateSettings({ backup_prompt_dismissed: true });
      qc.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Backup downloaded");
    } catch {
      toast.error("Could not export backup");
    }
  }

  async function dismiss() {
    await updateSettings({ backup_prompt_dismissed: true });
    qc.invalidateQueries({ queryKey: ["settings"] });
  }

  return (
    <div className="card-soft p-4" data-testid="backup-prompt">
      <p className="font-semibold text-sm">Your data lives only on this device</p>
      <p className="text-xs text-muted-foreground mt-1">
        There is no account and no server copy. Export a backup so clearing the browser or losing this device does not erase your records.
      </p>
      <div className="flex flex-wrap gap-2 mt-3">
        <Button size="sm" className="rounded-xl" onClick={exportNow} data-testid="backup-prompt-export">
          <Download className="h-4 w-4 mr-1" />Export backup
        </Button>
        <Button size="sm" variant="secondary" className="rounded-xl" onClick={dismiss} data-testid="backup-prompt-dismiss">Not now</Button>
        <Link to="/settings" className="text-xs text-primary underline underline-offset-2 self-center">Open Settings</Link>
      </div>
    </div>
  );
}
