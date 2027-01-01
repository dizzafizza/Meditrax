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

import * as db from "../localdb";

describe("notification privacy defaults", () => {
  test("detailed lock-screen notifications are off by default", async () => {
    const settings = await db.getSettings();
    expect(settings.notifications.detailed).toBe(false);
  });

  test("opting in persists without dropping lead time", async () => {
    await db.updateSettings({ notifications: { lead_minutes: 10 } });
    await db.updateSettings({ notifications: { detailed: true } });
    const settings = await db.getSettings();
    expect(settings.notifications.detailed).toBe(true);
    expect(settings.notifications.lead_minutes).toBe(10);
  });
});
