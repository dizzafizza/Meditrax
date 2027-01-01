import { useState } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AI_CONSENT_POINTS, AI_CONSENT_TITLE } from "@/lib/aiConsent";

export default function AiConsentDialog({ open, onOpenChange, onConfirm, confirming = false }) {
  const [acked, setAcked] = useState(false);

  function handleOpenChange(next) {
    if (!next) setAcked(false);
    onOpenChange?.(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md rounded-2xl max-h-[min(90dvh,calc(100dvh-2rem))] overflow-y-auto" data-testid="ai-consent-dialog">
        <DialogHeader>
          <DialogTitle>{AI_CONSENT_TITLE}</DialogTitle>
          <DialogDescription>
            AI stays off until you agree. Read this before any request is sent.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-4">
          {AI_CONSENT_POINTS.map((point) => <li key={point}>{point}</li>)}
        </ul>
        <p className="text-xs text-muted-foreground">
          Details are in the <Link to="/legal/privacy" className="text-primary underline underline-offset-2">Privacy Policy</Link>
          {" "}and on the <a href="/privacy.html" className="text-primary underline underline-offset-2">public privacy page</a>.
        </p>
        <div className="flex items-start gap-2 text-sm">
          <Checkbox
            id="ai-consent-checkbox"
            checked={acked}
            onCheckedChange={(v) => setAcked(v === true)}
            data-testid="ai-consent-checkbox"
          />
          <label htmlFor="ai-consent-checkbox">I understand that turning AI on sends my prompts and included data to OpenRouter and the model provider, likely outside Canada.</label>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary" className="rounded-xl" onClick={() => handleOpenChange(false)}>Not now</Button>
          <Button
            type="button"
            className="rounded-xl"
            disabled={!acked || confirming}
            onClick={() => onConfirm?.()}
            data-testid="ai-consent-confirm"
          >
            {confirming ? "Turning on…" : "Turn AI on"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
