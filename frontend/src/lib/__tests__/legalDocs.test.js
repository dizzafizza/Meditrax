import fs from "fs";
import path from "path";
import { LEGAL_DOCS, ISSUES_URL, ISSUES_PRIVACY_NOTE, EFFECTIVE_DATE } from "../legalDocs";
import { MEDICAL_DEVICE_DISCLAIMER, MEDICAL_CHANGE_REMINDER } from "../medicalCopy";

const privacyHtml = fs.readFileSync(path.join(__dirname, "../../../public/privacy.html"), "utf8");
const disclaimerHtml = fs.readFileSync(path.join(__dirname, "../../../public/disclaimer.html"), "utf8");

describe("privacy policy accuracy", () => {
  const text = LEGAL_DOCS.privacy.sections.flatMap((s) => s.p).join("\n");

  test("lists hosting, service worker, and OpenRouter requests", () => {
    expect(text).toMatch(/GitHub Pages/);
    expect(text).toMatch(/service worker/i);
    expect(text).toMatch(/openrouter\.ai/);
    expect(text).toMatch(/asset-manifest\.json/);
  });

  test("does not claim the app makes zero network requests", () => {
    expect(text).not.toMatch(/zero network requests/i);
    expect(text).not.toMatch(/nothing is ever transmitted anywhere/i);
  });

  test("covers PIPEDA, BC PIPA, consent, deletion, backups, and breach handling", () => {
    expect(text).toMatch(/PIPEDA/);
    expect(text).toMatch(/BC PIPA|Personal Information Protection Act/);
    expect(text).toMatch(/withdraw/i);
    expect(text).toMatch(/clear this site's data/i);
    expect(text).toMatch(/Export/);
    expect(text).toMatch(/Breach handling|breach/i);
    expect(text).toMatch(/outside Canada/);
  });

  test("uses GitHub Issues as the contact route and warns against posting health information", () => {
    expect(text).toContain(ISSUES_URL);
    expect(text).toContain(ISSUES_PRIVACY_NOTE);
    expect(privacyHtml).toContain(ISSUES_URL);
    expect(privacyHtml).toContain("Do not post personal health information");
    expect(text).not.toMatch(/PLACEHOLDER/);
    expect(privacyHtml).not.toMatch(/PLACEHOLDER/);
    expect(text).not.toMatch(/support email/i);
    expect(privacyHtml).not.toMatch(/support email/i);
    expect(text).not.toMatch(/mailto:/i);
    expect(privacyHtml).not.toMatch(/mailto:/i);
    expect(text).toMatch(/likely to process request data outside Canada, commonly in the United States/);
  });

  test("describes the Tally launch waitlist as separate from the app", () => {
    expect(LEGAL_DOCS.privacy.sections.some((s) => s.h === "Launch waitlist")).toBe(true);
    expect(text).toMatch(/launch waitlist/i);
    expect(text).toMatch(/tally\.so/);
    expect(text).toMatch(/not part of the App/);
    expect(text).toMatch(/email address/);
    expect(text).toMatch(/optional first name/);
    expect(text).toMatch(/audience/);
    expect(text).toMatch(/general tracking categories/);
    expect(text).toMatch(/not health records/);
    expect(text).toMatch(/stored by Tally/);
    expect(text).toMatch(/launch news and updates/);
    expect(text).toMatch(/reply to any Meditrax update email from the signup address/);
    expect(text).toMatch(/within 30 days/);
    expect(text).toMatch(/Deletion is manual/);
    expect(text).toMatch(/GitHub Issues remain the general contact route/);
    expect(privacyHtml).toMatch(/Launch waitlist/);
    expect(privacyHtml).toMatch(/tally\.so/);
    expect(privacyHtml).toMatch(/optional first name/);
    expect(privacyHtml).toMatch(/within 30 days/);
    expect(privacyHtml).toMatch(/Deletion is manual/);
    expect(text).not.toMatch(/optional fields the person chooses to fill in/);
    expect(privacyHtml).not.toMatch(/optional fields the person chooses to fill in/);
    expect(text).not.toMatch(/deleted on request/);
    expect(privacyHtml).not.toMatch(/deleted on request/);
  });

  test("public privacy page is a normal HTML document", () => {
    expect(privacyHtml).toMatch(/<html/i);
    expect(privacyHtml).toMatch(/Privacy Policy/);
    expect(privacyHtml).toMatch(/PIPEDA/);
    expect(privacyHtml).not.toMatch(/\.pdf/i);
    expect(EFFECTIVE_DATE).toBeTruthy();
  });
});

describe("medical disclaimer copy", () => {
  test("uses the required device and pharmacist wording", () => {
    const text = LEGAL_DOCS.disclaimer.sections.flatMap((s) => s.p).join("\n");
    expect(text).toContain(MEDICAL_DEVICE_DISCLAIMER);
    expect(text).toContain(MEDICAL_CHANGE_REMINDER);
    expect(disclaimerHtml).toContain(MEDICAL_DEVICE_DISCLAIMER);
    expect(disclaimerHtml).toContain(MEDICAL_CHANGE_REMINDER);
  });
});
