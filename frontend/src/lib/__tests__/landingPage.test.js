const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "../../../public");
const welcomeHtml = fs.readFileSync(path.join(publicDir, "welcome.html"), "utf8");
const welcomeCss = fs.readFileSync(path.join(publicDir, "welcome.css"), "utf8");
const welcomeJs = fs.readFileSync(path.join(publicDir, "welcome.js"), "utf8");
const swJs = fs.readFileSync(path.join(publicDir, "sw.js"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, "manifest.json"), "utf8"));
const privacyHtml = fs.readFileSync(path.join(publicDir, "privacy.html"), "utf8");
const termsHtml = fs.readFileSync(path.join(publicDir, "terms.html"), "utf8");
const disclaimerHtml = fs.readFileSync(path.join(publicDir, "disclaimer.html"), "utf8");

const APPROVED = [
  "No account, no server, your data stays on your device.*",
  "Meditrax is an offline medication tracker for logging doses, seeing estimated refill dates and recording your mood.",
  "*AI is off unless you opt in. If you do, AI sends your messages and relevant app data to OpenRouter and the model provider. Your data also leaves if you export or share it.",
  "Open Meditrax",
  "Join the waitlist for updates",
  "Free to start, optional one-time Premium unlock. Works in your browser. Add it to your home screen to open it like an app.",
  "Log doses with one tap",
  "See today's scheduled and as-needed medications, and mark doses as you take them. Undo a mistake, or add and edit an earlier entry.",
  "See estimated refill dates",
  "Track how much you have on hand. Meditrax estimates when a medication may run out and when to get a refill, based on your logs and schedule. Estimates can differ from actual use.",
  "Record mood and effects",
  "Check in on mood, energy, sleep, pain and anxiety. Add notes to individual doses and compare entries over time. Estimated dose-effect curves are not medical measurements.",
  "Track a taper plan",
  "View a taper schedule and the dose planned for each day. Plans are illustrations to discuss with your clinician. Always follow your prescriber, and don't change a prescribed dose without checking with them.",
  "Keep separate profiles",
  "Track medications for more than one person on the same device. Get the other person's permission before recording their information.",
  "Optional AI assistant",
  "AI stays off until you choose to turn it on after reading the in-app disclosure. It needs your own OpenRouter API key and an internet connection. It sends your messages and relevant app data to OpenRouter and the model provider, and OpenRouter bills you for usage. You can turn AI off at any time in Settings. AI answers can be wrong.",
  "No account, no server, your data stays on your device.* Your medications, logs and check-ins are saved in your browser. Meditrax has no analytics, ads or third-party CDN.",
  "By default, the app only contacts its own site to load app files and self-hosted fonts and to check for updates. If you opt in to AI, it sends your messages and relevant app data to OpenRouter and the model provider. You can also export a backup or share an image yourself. Default backups don't include your API key. The separate waitlist uses Tally and doesn't give Tally access to your app records.",
  "Read the privacy policy: ",
  "Free to start, optional one-time Premium unlock. Pay once for Premium; there's no subscription.",
  "Does Meditrax work without internet?",
  "Yes, once the app has loaded and saved itself to your device. Optional AI features need a connection.",
  "Can I use it on my phone?",
  "Yes. Open it in your phone's browser and add it to your home screen. On iPhone, use Share, then Add to Home Screen in Safari. Meditrax isn't currently a native App Store or Google Play app.",
  "Will reminders work when the app is closed?",
  "Not always. Reminders depend on your device and browser and may not appear when Meditrax is closed, especially on iPhone. Keep a backup way to remember important doses.",
  "Can I sync between devices?",
  "No. Export a backup file and import it on the other device.",
  "What happens if I clear my browser data?",
  "Your local records can be deleted. Export a backup from Settings regularly and store it somewhere secure. Default backups don't include your OpenRouter API key. An optional password-encrypted export can include it.",
  "Is the AI required?",
  "No. AI stays off until you opt in, and the core tracker works without it. If you turn it on, you need your own OpenRouter account and API key. You can turn AI off in Settings.",
  "How much does it cost?",
  "Free to start, optional one-time Premium unlock. Premium is a single purchase, not a subscription. The final Premium price hasn't been announced. Optional AI usage is billed separately by OpenRouter.",
  "How do I send feedback or ask a question?",
  "Please don't include personal health details.",
  "Can Meditrax tell me how to taper?",
  "It can display an illustrative taper plan to discuss with your clinician. Always follow your prescriber.",
  "Get Meditrax launch news",
  "No account, no server, your data stays on your device.* You can use Meditrax now. Join our separate update list to hear about the launch and new features. Free to start, optional one-time Premium unlock.",
  "Join the Meditrax waitlist",
  "The form collects your email through Tally. We won't sell your information, and you can unsubscribe or ask us to delete your signup at any time. Privacy policy: ",
  "Meditrax is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Always follow your prescriber and check with your doctor or pharmacist before starting, stopping or changing a medication. In an emergency in Canada, call 911. For suicide crisis support in Canada, call or text 988.",
];

describe("welcome landing page", () => {
  test("uses the approved launch copy", () => {
    for (const line of APPROVED) {
      expect(welcomeHtml).toContain(line);
    }
    expect(welcomeHtml).toContain("https://meditrax.ca/privacy.html");
    expect(welcomeHtml).not.toMatch(/\[feedback\/contact form link\]/);
    expect(welcomeHtml).not.toMatch(/\[Tally waitlist form link\]/);
    expect(welcomeHtml).not.toMatch(/Core launch copy/);
    expect(welcomeHtml).not.toMatch(/See the footnotes under/);
  });

  test("is a static document with no third-party scripts or analytics", () => {
    expect(welcomeHtml).toMatch(/<html lang="en"/);
    expect(welcomeHtml).toMatch(/<h1[\s>]/);
    expect(welcomeHtml).toMatch(/<script src="\/welcome\.js" defer><\/script>/);
    expect(welcomeHtml).not.toMatch(/<script[^>]+src="https?:/i);
    expect(welcomeHtml).not.toMatch(/googletagmanager|google-analytics|gtag\(|plausible|segment\.com|hotjar/i);
    expect(welcomeCss).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
    expect(welcomeCss).toMatch(/\/fonts\/fraunces-latin-opsz-normal\.woff2/);
    expect(welcomeCss).toMatch(/\/fonts\/manrope-latin-wght-normal\.woff2/);
  });

  test("allows zoom and ships a self-only CSP", () => {
    const viewport = welcomeHtml.match(/<meta name="viewport" content="([^"]+)"/);
    expect(viewport).toBeTruthy();
    expect(viewport[1]).toMatch(/width=device-width/);
    expect(viewport[1]).not.toMatch(/maximum-scale/);
    expect(viewport[1]).not.toMatch(/user-scalable\s*=\s*no/);
    const csp = welcomeHtml.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
    expect(csp).toBeTruthy();
    expect(csp[1]).toMatch(/default-src 'self'/);
    expect(csp[1]).toMatch(/script-src 'self'/);
    expect(csp[1]).not.toMatch(/unsafe-inline/);
    expect(csp[1]).not.toMatch(/https:\/\//);
  });

  test("includes title, description, and social preview tags", () => {
    expect(welcomeHtml).toMatch(/<title>Meditrax/);
    expect(welcomeHtml).toMatch(/name="description"/);
    expect(welcomeHtml).toMatch(/property="og:title"/);
    expect(welcomeHtml).toMatch(/property="og:image" content="https:\/\/www\.meditrax\.ca\/og-welcome\.png"/);
    expect(welcomeHtml).toMatch(/name="twitter:card" content="summary_large_image"/);
    expect(fs.existsSync(path.join(publicDir, "og-welcome.png"))).toBe(true);
  });

  test("opens the app at the root and the waitlist in a new tab", () => {
    expect(welcomeHtml).toMatch(/href="\/"[^>]*>Open Meditrax</);
    expect(welcomeHtml).toMatch(/data-waitlist-form-url="https:\/\/tally\.so\/r\/rDVbXN"/);
    expect(welcomeHtml).toMatch(/href="https:\/\/tally\.so\/r\/rDVbXN"[^>]*target="_blank"[^>]*rel="noopener"/);
    expect(welcomeHtml).toMatch(/Join the waitlist for updates/);
    expect(welcomeHtml).toMatch(/Join the Meditrax waitlist/);
    expect(welcomeJs).toMatch(/data-waitlist-form-url/);
    expect(welcomeHtml).toMatch(/https:\/\/github\.com\/dizzafizza\/Meditrax\/issues\/new/);
  });

  test("does not change the installed app start URL", () => {
    expect(manifest.start_url).toBe("/");
  });
});

describe("service worker landing and legal documents", () => {
  test("precaches the welcome page and does not treat it as the SPA shell", () => {
    expect(swJs).toMatch(/\/welcome\.html/);
    expect(swJs).toMatch(/\/welcome\.css/);
    expect(swJs).toMatch(/staticDocumentFor/);
    expect(swJs).toMatch(/"\/welcome": "\/welcome\.html"/);
    expect(swJs).toMatch(/if \(staticDoc\)/);
    expect(swJs).toMatch(/VERSION = "v5"/);
  });
});

describe("legal page footers", () => {
  test("link to the welcome landing page", () => {
    expect(privacyHtml).toMatch(/href="\/welcome"/);
    expect(termsHtml).toMatch(/href="\/welcome"/);
    expect(disclaimerHtml).toMatch(/href="\/welcome"/);
  });
});
