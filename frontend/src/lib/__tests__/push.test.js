import {
  notificationsAreDetailed,
  doseReminderCopy,
  customReminderCopy,
  digestNotificationCopy,
} from "../push";

describe("lock-screen notification copy", () => {
  const dose = { name: "Sertraline", strength: 50, unit: "mg", effective_dose: 50 };

  test("details stay off unless the setting is explicitly opted in", () => {
    expect(notificationsAreDetailed(undefined)).toBe(false);
    expect(notificationsAreDetailed({})).toBe(false);
    expect(notificationsAreDetailed({ notifications: {} })).toBe(false);
    expect(notificationsAreDetailed({ notifications: { detailed: false } })).toBe(false);
    expect(notificationsAreDetailed({ notifications: { detailed: true } })).toBe(true);
  });

  test("dose reminders hide the medication name and amount by default", () => {
    const copy = doseReminderCopy(dose, false);
    expect(copy.title).toBe("Time for your medication");
    expect(copy.body).not.toMatch(/Sertraline/i);
    expect(copy.body).not.toMatch(/50/);
    expect(copy.body).toMatch(/Open Meditrax/);
  });

  test("dose reminders include name and amount only when detailed is on", () => {
    expect(doseReminderCopy(dose, true)).toEqual({
      title: "Time for your medication",
      body: "Sertraline · 50 mg",
    });
  });

  test("custom reminders hide the medication name by default", () => {
    const copy = customReminderCopy({ name: "Sertraline" }, false);
    expect(copy.body).not.toMatch(/Sertraline/i);
    expect(customReminderCopy({ name: "Sertraline" }, true).body).toBe("Sertraline");
  });

  test("digest notifications hide AI summary text by default", () => {
    const text = "## This week\nSertraline adherence was 92% and mood improved.";
    const hidden = digestNotificationCopy(text, false);
    expect(hidden.body).not.toMatch(/Sertraline/i);
    expect(hidden.body).not.toMatch(/92%/);
    expect(hidden.body).toMatch(/digest is ready/i);

    const shown = digestNotificationCopy(text, true);
    expect(shown.body).toBe("This week");
  });
});
