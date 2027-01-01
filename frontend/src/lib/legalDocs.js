import { MEDICAL_CHANGE_REMINDER, MEDICAL_DEVICE_DISCLAIMER } from "./medicalCopy";

export const EFFECTIVE_DATE = "January 1, 2027";

export const PUBLIC_PRIVACY_URL = "/privacy.html";
export const PUBLIC_TERMS_URL = "/terms.html";
export const PUBLIC_DISCLAIMER_URL = "/disclaimer.html";

export const REPO_URL = "https://github.com/dizzafizza/Meditrax";
export const ISSUES_URL = "https://github.com/dizzafizza/Meditrax/issues";
export const ISSUES_PRIVACY_NOTE =
  "GitHub Issues are public. Do not post personal health information, medication lists, dose logs, API keys, or other private details.";

export const LEGAL_DOCS = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        h: "Who this policy covers",
        p: [
          "This Privacy Policy describes how Meditrax (the \"App\"), available at meditrax.ca, handles information. Meditrax is a privacy-first, offline-first medication tracker. There is no user account and no Meditrax-operated application server. Health records you enter are stored on your device.",
          `Questions about this policy can be raised by opening a GitHub Issue at ${ISSUES_URL}. ${ISSUES_PRIVACY_NOTE}`,
        ],
      },
      {
        h: "The short version",
        p: [
          "Your medications, dose logs, mood check-ins, health profile, and notes stay in your browser's local storage (IndexedDB) on this device. Meditrax does not receive, sell, or rent that data. The App still makes some network requests: loading the website and updates from the host, and — only after you turn AI on — calls to OpenRouter with your own API key.",
        ],
      },
      {
        h: "Launch waitlist",
        p: [
          "The launch waitlist is a separate form hosted by Tally (tally.so). It is not part of the App, and the App does not send waitlist data.",
          "The form collects an email address, optional first name, audience, and general tracking categories (not health records). Signups are stored by Tally (tally.so) and used only for launch news and updates.",
          "To delete a signup, reply to any Meditrax update email from the signup address. The signup is deleted within 30 days. Deletion is manual.",
          `GitHub Issues remain the general contact route at ${ISSUES_URL}. ${ISSUES_PRIVACY_NOTE}`,
        ],
      },
      {
        h: "What data the App stores locally",
        p: [
          "Medications and schedules, dose logs (including amounts, times, mood, effectiveness ratings and notes), mood check-ins, effect-tracking sessions and the per-medication timing models learned from them, inventory counts, taper and cyclic dosing records, family profiles and health details you enter (allergies, conditions, emergency contacts), app settings, AI assistant configuration (including your API key, stored only on this device), AI chat history, and cached AI insights. All of it stays in IndexedDB on this device.",
          "Because storage is local, clearing your browser data, uninstalling the App, or losing the device deletes your data unless you have a backup. Use Export to make your own backup. Default backups omit API keys. An optional password-encrypted export can include the key.",
        ],
      },
      {
        h: "Network requests the App makes",
        p: [
          "The App is a static website and Progressive Web App. The following network requests can occur:",
          "1. Hosting (meditrax.ca / GitHub Pages). When you open or update the App, your browser requests HTML, JavaScript, CSS, icons, the web manifest, and self-hosted font files from the site host. GitHub, as the hosting provider, receives standard request data such as your IP address, browser type, and the URL requested. Fonts are bundled with the App; they are not loaded from Google Fonts or another font CDN.",
          "2. Service worker. The service worker caches the App shell for offline use. It fetches same-origin files from the host, including /asset-manifest.json and /sw.js, when installing or checking for updates. While the App is open it may check for a new version on focus, when the tab becomes visible, and about once an hour. Those checks go to the same host. Cross-origin AI requests are not cached by the service worker.",
          "3. Optional AI (OpenRouter). No request is sent to OpenRouter or any AI provider until you explicitly turn AI on after reading the in-app disclosure. After that, the App may call https://openrouter.ai/api/v1/chat/completions (and, if a model list is requested, https://openrouter.ai/api/v1/models) using the API key you entered. Requests include your key, the app name, and the site origin (HTTP-Referer), plus the prompt and the data needed for that feature.",
          "4. Optional OpenRouter web search. If you also turn on Web access, OpenRouter may perform a web search for that chat request. That search is performed by OpenRouter, not by a Meditrax server.",
          "5. Links you choose to open. Tapping a link such as openrouter.ai or the GitHub repository leaves the App and loads that site under its own policy.",
          "The App does not include analytics, advertising, tracking pixels, or a Meditrax API. Sharing a summary image uses on-device rendering and your device's share sheet or a local download; that is not an upload to Meditrax.",
        ],
      },
      {
        h: "Optional AI features and consent",
        p: [
          "AI features (assistant chat, medication research, AI insights, suggested questions, and scheduled digests) stay off until you turn AI on. Saving an API key alone does not turn AI on. Existing users who already saved a key are asked for this consent once before any further AI call, including background calls.",
          "When you turn AI on, you consent to sending the prompts and included data for those features to OpenRouter and the model provider. Depending on the feature, that can include your profile name, medication names and strengths, adherence figures, refill projections, mood trends, usage-pattern signals, effects/tolerance summaries, chat messages, and a medication name you asked to look up. Free-text notes are left out of insight and digest summaries. Chat can include whatever you type and the app context needed to answer.",
          "Where reasonable, the App sends a compact summary rather than a full export of your records. You can withdraw consent at any time in Settings by turning AI off. Withdrawal stops further AI requests from the App. It does not delete data already received by OpenRouter or a model provider.",
        ],
      },
      {
        h: "Cross-border processing",
        p: [
          "If you turn AI on, OpenRouter and the chosen model provider are likely to process request data outside Canada, commonly in the United States. Loading the App from GitHub Pages may also involve processing outside Canada. Those transfers happen only for the requests described in this policy. Waitlist entries submitted to Tally may also be processed outside Canada.",
        ],
      },
      {
        h: "PIPEDA and British Columbia PIPA",
        p: [
          "If the Personal Information Protection and Electronic Documents Act (PIPEDA) or British Columbia's Personal Information Protection Act (BC PIPA) applies to the operator of Meditrax, this policy is intended to meet those laws' openness, consent, and access principles for the limited processing the operator can actually perform.",
          `Accountability. The operator is accountable for this policy and for the App's design. Contact: open a GitHub Issue at ${ISSUES_URL}. ${ISSUES_PRIVACY_NOTE}`,
          "Identifying purposes. Hosting delivers the App. Optional AI sends request data to OpenRouter and a model provider so the feature you turned on can run. Local storage keeps the tracker working on your device. The separate Tally waitlist collects an email address, optional first name, audience, and general tracking categories (not health records), only for launch news and updates.",
          "Consent. Using the App stores data on your device. AI processing requires a separate, informed opt-in. You may refuse AI and still use the tracker. You may withdraw AI consent later. Joining the waitlist is optional and separate from using the App.",
          "Limiting collection, use, disclosure, and retention. The operator does not collect App health records onto a Meditrax server. AI requests send only what that feature needs, and only after consent. Local data remains until you delete it or clear site data. Waitlist entries are kept only for launch news and updates. To delete a signup, reply to any Meditrax update email from the signup address; it is deleted within 30 days. Deletion is manual.",
          "Accuracy. You can edit records in the App.",
          "Safeguards. Health data stays on your device. The site uses HTTPS from the host. You are responsible for securing the device and any backup files you create.",
          "Openness. This policy is published as a normal web page at https://meditrax.ca/privacy.html and in the App.",
          "Access and correction. You already hold the copy of your App data. Export gives you a machine-readable copy. Edit records in the App. There is no separate server copy for the operator to retrieve.",
          `Challenging compliance. Open a GitHub Issue at ${ISSUES_URL}. ${ISSUES_PRIVACY_NOTE} You may also contact the Office of the Privacy Commissioner of Canada or, in British Columbia, the Office of the Information and Privacy Commissioner for British Columbia.`,
        ],
      },
      {
        h: "Notifications",
        p: [
          "Dose reminders use your device's local notification system. Reminder scheduling happens on your device; no reminder data is sent to a Meditrax server. By default, notifications (including the AI digest) do not show medication names, doses, or other health details on the lock screen. You can opt in to detailed notifications in Settings.",
        ],
      },
      {
        h: "Family profiles",
        p: [
          "If you track medications for family members, that data is also stored only on this device. You are responsible for having their permission to record their health information.",
        ],
      },
      {
        h: "Health information",
        p: [
          "Some information you choose to enter — medications, conditions, allergies, and usage-pattern signals — is sensitive health information. Because it is stored on your device and is not sent to a Meditrax server, you remain responsible for securing the device it lives on. If you turn AI on, the AI request data described above is sent to OpenRouter and the model provider.",
        ],
      },
      {
        h: "How to delete data",
        p: [
          "Delete a profile in the App, clear this site's data in your browser, or uninstall the App to remove local records. Export a backup first if you want to keep a copy. Because the operator does not hold your health records, there is no server-side file to delete. Data already sent to OpenRouter or a model provider must be addressed under those providers' policies.",
        ],
      },
      {
        h: "Backups",
        p: [
          "Data lives only on this device unless you export it. Settings → Export downloads a JSON backup. Default backups omit API keys. Encrypted export creates a password-protected file that can include the key. Store backups somewhere you control. Meditrax cannot recover a lost device or a forgotten backup password.",
        ],
      },
      {
        h: "Breach handling",
        p: [
          `The operator does not keep a server-side copy of your medications or logs, so a compromise of a Meditrax database is not part of this architecture. If the public website or hosting account were compromised, the risk would be to the App files themselves, not to a store of user health records. If you turn AI on, a breach at OpenRouter or a model provider would be handled under their incident processes; open a GitHub Issue at ${ISSUES_URL} if you need help understanding what the App sends. ${ISSUES_PRIVACY_NOTE} If you believe your device or a backup file was exposed, treat that as a local incident: revoke the OpenRouter key if it was included, and consider whether anyone else could open the device or file.`,
        ],
      },
      {
        h: "Children",
        p: [
          "Meditrax is not directed at children. You must be at least 16 years old to use the App on your own, or use it under the supervision of a parent or guardian. If a parent or guardian records a minor's medications using a family profile, that data stays on the same device under the adult's control.",
        ],
      },
      {
        h: "Other privacy laws",
        p: [
          "The same local-first design applies if you use the App from another country. Access, correction, export, and deletion are done in the App because the operator does not hold your health records. The App does not sell personal information and does not use it for targeted advertising.",
        ],
      },
      {
        h: "Changes",
        p: [
          "If this policy changes, the updated version is published with the App and the effective date above is revised. Material changes will be noted in the release notes. A new AI disclosure version may ask you to consent again before further AI calls.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    sections: [
      {
        h: "Agreement",
        p: [
          "By using Meditrax (the \"App\") you agree to these Terms of Use. If you do not agree, do not use the App.",
        ],
      },
      {
        h: "What Meditrax is — and is not",
        p: [
          MEDICAL_DEVICE_DISCLAIMER,
          "Meditrax is a personal logging and tracking tool. It does not provide medical advice, diagnosis, or treatment, and it is not a substitute for professional medical care. Refill projections, adherence statistics, usage-pattern signals, taper records, effects curves, and AI-generated content are informational estimates that can be wrong.",
          `${MEDICAL_CHANGE_REMINDER} Taper and cyclic schedules in the App are records you set up and keep yourself, to discuss with a clinician if you wish.`,
        ],
      },
      {
        h: "Your responsibilities",
        p: [
          "You are responsible for the accuracy of the data you enter, for verifying medication information against official sources (package inserts, your pharmacist), for backing up your data via Export, and for securing the device the data lives on. If you track medications for others (family profiles), you are responsible for having their consent.",
          "You must be at least 16 years old to use the App on your own, or use it under the supervision of a parent or guardian who controls the device and any family profiles on it.",
        ],
      },
      {
        h: "AI features",
        p: [
          "AI features stay off until you turn them on after the in-app disclosure. They require your own OpenRouter API key and are billed to you by OpenRouter under their terms. AI-generated content can be inaccurate, incomplete, or outdated — verify anything that matters with a professional source. You are responsible for your use of the AI features and for the costs they incur.",
        ],
      },
      {
        h: "Emergencies",
        p: [
          "The App is not for emergencies. If you experience an overdose, a severe reaction, or a mental-health crisis, contact your local emergency number immediately (911 in North America), or call or text 988 in Canada and the United States.",
        ],
      },
      {
        h: "No warranty",
        p: [
          "The App is provided \"as is\" and \"as available\", without warranties of any kind, express or implied, including fitness for a particular purpose, accuracy, or uninterrupted availability. Reminders may fail to fire (especially in the background on iOS); projections may be wrong; local data may be lost if your browser storage is cleared.",
        ],
      },
      {
        h: "Limitation of liability",
        p: [
          "To the maximum extent permitted by law, the developers and contributors of Meditrax shall not be liable for any indirect, incidental, special, consequential or exemplary damages — including harm arising from missed or incorrect doses, reliance on projections or AI output, or loss of data — arising from your use of, or inability to use, the App.",
        ],
      },
      {
        h: "Governing law",
        p: [
          "These Terms are intended to apply wherever you use the App. Nothing in these Terms limits or waives any statutory right that cannot lawfully be excluded under the law of your country or province of residence, including applicable Canadian consumer and privacy protections.",
        ],
      },
      {
        h: "Changes and termination",
        p: [
          "These terms may be updated with App updates. You can stop using the App at any time; since data is local, deleting the App and its site data removes the on-device copy.",
        ],
      },
    ],
  },
  disclaimer: {
    title: "Medical Disclaimer",
    sections: [
      {
        h: "Not a medical device",
        p: [
          MEDICAL_DEVICE_DISCLAIMER,
          MEDICAL_CHANGE_REMINDER,
        ],
      },
      {
        h: "Logging and tracking only",
        p: [
          "Meditrax helps you record medications, doses, mood, inventory, and schedules that you set up yourself. Taper plans, cyclic schedules, effects curves, refill projections, and usage-pattern signals are records and estimates based on what you enter. They are not instructions to change a dose, schedule, or treatment.",
        ],
      },
      {
        h: "Educational information only",
        p: [
          "All content in Meditrax — the medication knowledge base, AI-generated drug information, adherence analytics, refill projections, mood and usage-pattern insights, and taper records — is general information. It is not medical advice and does not create a clinician–patient relationship.",
        ],
      },
      {
        h: "Usage-pattern signals",
        p: [
          "The usage-pattern features compute statistical signals from your own logs. They cannot diagnose dependency, addiction, or any condition, and a high or low score means neither that you have nor that you don't have a problem. They exist to support self-awareness and conversations with a doctor or pharmacist.",
        ],
      },
      {
        h: "Talk to a professional before changing medication",
        p: [
          `${MEDICAL_CHANGE_REMINDER} Some medications (for example benzodiazepines, opioids, antidepressants, anticonvulsants and corticosteroids) can be dangerous to stop abruptly. If you keep a taper record in this App, review it with a doctor or pharmacist before following any change.`,
        ],
      },
      {
        h: "Accuracy limits",
        p: [
          "Drug information may be incomplete, region-specific, or out of date, and AI-generated entries can contain errors. Always confirm dosing, interactions and warnings with your pharmacist, prescriber, or the official product information.",
        ],
      },
      {
        h: "If you need help now",
        p: [
          "For overdose or severe reactions call your local emergency number (911 in Canada and the United States). If you feel unable to control your medication use, or you're in crisis: call or text 988 (Canada and the United States).",
        ],
      },
    ],
  },
};
