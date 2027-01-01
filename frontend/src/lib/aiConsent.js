// Explicit opt-in for every OpenRouter (or other AI provider) request.
// A saved API key is not consent: existing users who already stored a key
// must still see this disclosure once before any further AI call, including
// background work such as suggested questions and digests.

export const AI_CONSENT_VERSION = 1;

export const AI_CONSENT_TITLE = "Turn on AI features?";

export const AI_CONSENT_POINTS = [
  "AI is optional and stays off until you turn it on.",
  "When AI is on, your prompts and any included data — such as your profile name, medication list, dose logs, mood check-ins, and related summaries — are sent from this device to OpenRouter and then to the model provider OpenRouter selects or that you chose.",
  "Those providers are likely to process the data outside Canada, commonly in the United States.",
  "Meditrax does not operate an AI server and cannot see these requests. OpenRouter and the model provider handle them under their own terms and privacy policies.",
  "Background AI calls (suggested questions, insight narratives, and scheduled digests) also send data, and only after you turn AI on.",
  "You can turn AI off at any time in Settings. Turning it off stops further AI requests. Data already sent to OpenRouter or a model provider is governed by their policies, not by Meditrax.",
];

export function hasAiConsent(config) {
  return config?.aiConsent?.granted === true && Number(config?.aiConsent?.version) >= AI_CONSENT_VERSION;
}

export function canUseAi(config) {
  const key = (config?.apiKeys?.openrouter || "").trim();
  return !!key && hasAiConsent(config);
}

export function assertAiAllowed(config) {
  const key = (config?.apiKeys?.openrouter || "").trim();
  if (!key) throw new Error("No OpenRouter API key set. Add one in Settings.");
  if (!hasAiConsent(config)) {
    throw new Error("AI is off until you review the disclosure and turn AI on.");
  }
  return key;
}

export function grantAiConsentPatch() {
  return {
    aiConsent: {
      granted: true,
      version: AI_CONSENT_VERSION,
      grantedAt: new Date().toISOString(),
    },
  };
}

export function withdrawAiConsentPatch() {
  return {
    aiConsent: {
      granted: false,
      version: AI_CONSENT_VERSION,
      grantedAt: null,
      withdrawnAt: new Date().toISOString(),
    },
  };
}
