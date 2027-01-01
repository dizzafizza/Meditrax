import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { PREMIUM_FEATURES, PREMIUM_PRICING, formatCad, isPremiumEnabled } from "@/config/premium";
import { canUseFeature } from "@/lib/entitlement";
import { PREMIUM } from "@/constants/testIds";

export function PremiumLocked({ feature, compact = false }) {
  const meta = PREMIUM_FEATURES[feature] || { label: "Premium", summary: "This feature is part of Premium." };
  const card = (
    <div className="card-soft p-5 space-y-3" data-testid={PREMIUM.locked}>
      <div className="flex items-center gap-2">
        <Lock className="h-4 w-4 text-primary" />
        <p className="font-semibold">{meta.label} is Premium</p>
      </div>
      <p className="text-sm text-muted-foreground">{meta.summary}</p>
      <p className="text-sm text-muted-foreground">
        One-time unlock, {formatCad(PREMIUM_PRICING.listPriceCad)}. Safety, logging, reminders, and backups stay free.
      </p>
      <Button asChild className="rounded-xl">
        <Link to="/settings" data-testid={PREMIUM.unlockLink}>Unlock in Settings</Link>
      </Button>
    </div>
  );
  if (compact) return card;
  return (
    <div>
      <PageHeader back title={meta.label} />
      <div className="px-4 py-4">{card}</div>
    </div>
  );
}

export default function PremiumGate({ feature, children, compact = false }) {
  const enabled = isPremiumEnabled();
  const [allowed, setAllowed] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setAllowed(true);
      return undefined;
    }
    let cancelled = false;
    canUseFeature(feature).then((ok) => {
      if (!cancelled) setAllowed(ok);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, feature]);

  // Flag off: render children on the first paint, identical to today.
  if (!enabled) return children;
  if (!allowed) return <PremiumLocked feature={feature} compact={compact} />;
  return children;
}
