/* global process */
// Premium unlock configuration.
//
// The paywall is OFF unless REACT_APP_PREMIUM_ENABLED=true at build time.
// With the flag off, gating helpers treat every feature as available and
// Settings does not show the unlock screen.
//
// Prices are Canadian dollars for the one-time unlock test band.
// This file holds only the DEV/test *public* key. Never commit a production
// private key. The matching DEV private key lives only in unit tests.

export const PREMIUM_PRICING = {
  currency: "CAD",
  testMinCad: 29,
  testMaxCad: 49,
  // Mid-band display price while the owner tests CA$29–CA$49.
  listPriceCad: 39,
};

export const PREMIUM_FEATURES = {
  aiAssistant: {
    id: "aiAssistant",
    label: "AI Assistant",
    summary: "Chat and optional agent actions, using your own OpenRouter key.",
  },
  aiDigest: {
    id: "aiDigest",
    label: "AI Digest",
    summary: "Periodic AI summaries delivered in the Assistant.",
  },
  aiInsights: {
    id: "aiInsights",
    label: "AI insights",
    summary: "Optional AI narratives on the Insights page.",
  },
  aiKnowledge: {
    id: "aiKnowledge",
    label: "AI medication research",
    summary: "Look up medications that are not in the curated catalog.",
  },
  capsuleCalculator: {
    id: "capsuleCalculator",
    label: "Capsule Calculator",
    summary: "Fill capsules from bulk powder.",
  },
  effectsCurves: {
    id: "effectsCurves",
    label: "Personalized effects",
    summary: "Onset, peak, and wear-off tracking learned from your logs.",
  },
};

export const PREMIUM_FEATURE_IDS = Object.keys(PREMIUM_FEATURES);

// DEV/TEST Ed25519 public key (raw 32 bytes, base64). Not a production key.
export const DEV_LICENCE_PUBLIC_KEY_B64 = "3Ui6iyLc62LaHcqtlnGiPEAqLubtMSclOi17xfhhung=";
export const DEV_LICENCE_KEY_LABEL = "DEV/TEST";

export const LICENCE_PREFIX = "MTX1";
export const LICENCE_SKU = "premium";
export const LICENCE_VERSION = 1;

export function isPremiumEnabled() {
  return process.env.REACT_APP_PREMIUM_ENABLED === "true";
}

export function formatCad(amount) {
  return `CA$${Number(amount).toFixed(0)}`;
}
