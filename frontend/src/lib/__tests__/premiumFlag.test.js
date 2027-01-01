// Flag-off behaviour: the shipping default must leave every feature available.

jest.mock("localforage", () => {
  const stores = new Map();
  return {
    createInstance: () => ({
      getItem: async (k) => (stores.has(k) ? stores.get(k) : null),
      setItem: async (k, v) => { stores.set(k, v); return v; },
      removeItem: async (k) => { stores.delete(k); },
    }),
  };
});

import { isPremiumEnabled, PREMIUM_FEATURE_IDS, PREMIUM_PRICING } from "../../config/premium";
import { canUseFeature, isFeatureLocked } from "../entitlement";

describe("premium feature flag", () => {
  const original = process.env.REACT_APP_PREMIUM_ENABLED;

  afterEach(() => {
    if (original === undefined) delete process.env.REACT_APP_PREMIUM_ENABLED;
    else process.env.REACT_APP_PREMIUM_ENABLED = original;
  });

  test("is off unless the build-time env is exactly true", () => {
    delete process.env.REACT_APP_PREMIUM_ENABLED;
    expect(isPremiumEnabled()).toBe(false);
    process.env.REACT_APP_PREMIUM_ENABLED = "false";
    expect(isPremiumEnabled()).toBe(false);
    process.env.REACT_APP_PREMIUM_ENABLED = "1";
    expect(isPremiumEnabled()).toBe(false);
  });

  test("with the flag off, proposed Premium features stay unlocked", async () => {
    delete process.env.REACT_APP_PREMIUM_ENABLED;
    expect(isPremiumEnabled()).toBe(false);
    for (const id of PREMIUM_FEATURE_IDS) {
      expect(await canUseFeature(id)).toBe(true);
      expect(await isFeatureLocked(id)).toBe(false);
    }
  });

  test("CAD test prices stay in the approved band", () => {
    expect(PREMIUM_PRICING.currency).toBe("CAD");
    expect(PREMIUM_PRICING.testMinCad).toBe(29);
    expect(PREMIUM_PRICING.testMaxCad).toBe(49);
    expect(PREMIUM_PRICING.listPriceCad).toBeGreaterThanOrEqual(29);
    expect(PREMIUM_PRICING.listPriceCad).toBeLessThanOrEqual(49);
  });

  test("with the flag on and no licence, Premium features lock and free features do not", async () => {
    process.env.REACT_APP_PREMIUM_ENABLED = "true";
    expect(isPremiumEnabled()).toBe(true);
    expect(await isFeatureLocked("aiAssistant")).toBe(true);
    expect(await canUseFeature("reminders")).toBe(true);
  });
});
