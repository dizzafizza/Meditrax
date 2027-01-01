import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PREMIUM_PRICING, formatCad, isPremiumEnabled } from "@/config/premium";
import { clearStoredLicenceKey, getPremiumEntitlement, saveLicenceKey } from "@/lib/entitlement";
import { PREMIUM } from "@/constants/testIds";
import { KeyRound, ShieldCheck } from "lucide-react";

export default function PremiumUnlock({ onChange } = {}) {
  const [licence, setLicence] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isPremiumEnabled()) return undefined;
    let cancelled = false;
    getPremiumEntitlement().then((ent) => {
      if (!cancelled) setUnlocked(!!ent.unlocked);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isPremiumEnabled()) return null;

  async function unlock(e) {
    e?.preventDefault?.();
    setBusy(true);
    try {
      await saveLicenceKey(licence);
      setUnlocked(true);
      setLicence("");
      onChange?.();
      toast.success("Premium unlocked on this device");
    } catch (err) {
      toast.error(err?.message || "That licence key could not be verified");
    } finally {
      setBusy(false);
    }
  }

  async function removeKey() {
    await clearStoredLicenceKey();
    setUnlocked(false);
    onChange?.();
    toast.success("Licence key removed from this device");
  }

  return (
    <div className="card-soft p-4 space-y-3" data-testid={PREMIUM.settingsCard}>
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-primary" />
        <p className="font-semibold">Premium</p>
      </div>
      <p className="text-xs text-muted-foreground">
        One-time unlock, {formatCad(PREMIUM_PRICING.listPriceCad)} (test band {formatCad(PREMIUM_PRICING.testMinCad)}–{formatCad(PREMIUM_PRICING.testMaxCad)}).
        Paste a signed licence key. Verification happens on this device and works offline. No account is created.
      </p>
      {unlocked ? (
        <div className="space-y-3">
          <p className="text-sm flex items-center gap-2" data-testid={PREMIUM.unlockedStatus}>
            <ShieldCheck className="h-4 w-4 text-primary" />
            Premium is unlocked on this device.
          </p>
          <Button variant="secondary" className="w-full rounded-xl" onClick={removeKey} data-testid={PREMIUM.removeButton}>
            Remove licence key
          </Button>
        </div>
      ) : (
        <form onSubmit={unlock} className="space-y-3">
          <div>
            <Label htmlFor="premium-licence-input" className="text-xs text-muted-foreground">Licence key</Label>
            <Input
              id="premium-licence-input"
              data-testid={PREMIUM.licenceInput}
              value={licence}
              onChange={(e) => setLicence(e.target.value)}
              placeholder="MTX1.…"
              className="h-11 rounded-xl mt-1 font-mono text-sm"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <Button type="submit" className="w-full rounded-xl" disabled={busy || !licence.trim()} data-testid={PREMIUM.unlockButton}>
            {busy ? "Checking…" : "Unlock Premium"}
          </Button>
        </form>
      )}
    </div>
  );
}
