import { canUseAi, hasAiConsent, assertAiAllowed, AI_CONSENT_VERSION, grantAiConsentPatch } from "../aiConsent";
import { completeText, runAssistantLoop, testConnection, completeJSON } from "../ai";

const KEYED = { apiKeys: { openrouter: "sk-test" }, autoRoute: true, personality: {} };
const CONSENTED = { ...KEYED, aiConsent: { granted: true, version: AI_CONSENT_VERSION } };

describe("AI consent helpers", () => {
  test("a saved key is not consent", () => {
    expect(hasAiConsent(KEYED)).toBe(false);
    expect(canUseAi(KEYED)).toBe(false);
  });

  test("consent without a key still cannot call AI", () => {
    expect(canUseAi({ aiConsent: { granted: true, version: AI_CONSENT_VERSION } })).toBe(false);
  });

  test("an older consent version is treated as missing", () => {
    expect(hasAiConsent({ ...KEYED, aiConsent: { granted: true, version: AI_CONSENT_VERSION - 1 } })).toBe(false);
  });

  test("grant patch records the current version", () => {
    const patch = grantAiConsentPatch();
    expect(patch.aiConsent.granted).toBe(true);
    expect(patch.aiConsent.version).toBe(AI_CONSENT_VERSION);
    expect(hasAiConsent({ ...KEYED, ...patch, aiConsent: patch.aiConsent })).toBe(true);
  });
});

describe("AI consent gate blocks every OpenRouter call", () => {
  afterEach(() => { delete global.fetch; });

  test("completeText does not fetch when a key exists without consent", async () => {
    global.fetch = jest.fn();
    await expect(completeText({ config: KEYED, system: "sys", user: "user" })).rejects.toThrow(/turn AI on/i);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("completeJSON does not fetch when a key exists without consent", async () => {
    global.fetch = jest.fn();
    await expect(completeJSON({ config: KEYED, system: "sys", user: "user" })).rejects.toThrow(/turn AI on/i);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("runAssistantLoop does not fetch when a key exists without consent", async () => {
    global.fetch = jest.fn();
    await expect(
      runAssistantLoop({ config: KEYED, messages: [{ role: "user", content: "hi" }], tools: [], executeTool: async () => ({}) })
    ).rejects.toThrow(/turn AI on/i);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("testConnection does not fetch when a key exists without consent", async () => {
    global.fetch = jest.fn();
    await expect(testConnection(KEYED)).rejects.toThrow(/turn AI on/i);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("completeText fetches only after consent", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ model: "mock/model", choices: [{ message: { content: "OK" } }] }) });
    const { text } = await completeText({ config: CONSENTED, system: "sys", user: "user" });
    expect(text).toBe("OK");
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(String(global.fetch.mock.calls[0][0])).toMatch(/openrouter\.ai/);
  });

  test("assertAiAllowed still requires a key after consent", () => {
    expect(() => assertAiAllowed({ aiConsent: { granted: true, version: AI_CONSENT_VERSION } })).toThrow(/API key/);
  });
});
