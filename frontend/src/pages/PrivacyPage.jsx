import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Cookie,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Plate, Badge, SectionEyebrow, Button } from "../components/ui/Primitives";

const POLICY_VERSION = "1.0";
const LAST_UPDATED = "June 2026";

const TLDR_CARDS = [
  {
    icon: EyeOff,
    accent: "emerald",
    title: "No data selling",
    desc: "We never sell, rent, or trade your profile data or coding history with advertisers or brokers.",
  },
  {
    icon: Lock,
    accent: "cobalt",
    title: "Read-only GitHub OAuth",
    desc: "We only read public repositories, commits, and languages. Private repository contents are never requested.",
  },
  {
    icon: Cookie,
    accent: "coral",
    title: "Strictly session cookies",
    desc: "Only HttpOnly authentication cookies are used to keep you signed in — zero ad or cross-site trackers.",
  },
];

const sections = [
  {
    id: 1,
    title: "Introduction",
    content: [
      'Welcome to CodeLens ("we", "our", or "us"). CodeLens is an independent, open-source project maintained by an individual developer. We are committed to protecting your personal information and your right to privacy. This Privacy Policy governs the privacy policies and practices of our official website, application, and all associated services (collectively, the "Service").',
      "By accessing or using CodeLens, you agree to the collection and use of information in accordance with this Privacy Policy. If you do not agree with the terms of this Privacy Policy, please do not access the Service.",
      "Self-Hosting Disclaimer: Please note that this Privacy Policy applies exclusively to the official, primary hosted instance of CodeLens (e.g., codelensx.vercel.app). If you choose to fork, deploy, or self-host your own instance of the CodeLens open-source repository, you act as the data controller for your instance and are solely responsible for managing user data, maintaining your own privacy policy, and ensuring legal compliance.",
    ],
  },
  {
    id: 2,
    title: "Information We Collect",
    intro:
      "We collect several different types of information for various purposes to provide and improve our Service to you.",
    subsections: [
      {
        title: "2.1 Personal Data",
        items: [
          "Account Credentials: Email address and encrypted passwords.",
          "Profile Information: Your chosen display name, avatar, and optional biographical information.",
        ],
      },
      {
        title: "2.2 Third-Party Integrations Data",
        items: [
          "Codeforces Data: Your public competitive programming history, including submission verdicts, algorithmic tags, contest history, and rating changes.",
          "GitHub Data: When you authenticate via GitHub OAuth, we receive your GitHub User ID, public profile information, and a read-only token. We use this to fetch your public repositories, commit history, contribution graph, and language usage. We do not request, access, or store data from your private repositories.",
        ],
      },
      {
        title: "2.3 User-Generated Content",
        items: [
          "APEX AI Interactions: We collect and store the chat messages, prompts, and context data you send to our APEX AI coach, as well as the AI-generated responses, to maintain your conversation history.",
        ],
      },
      {
        title: "2.4 Usage and Log Data",
        items: [
          "When you access the Service, our hosting providers (Vercel and Render) may automatically collect standard log data. This Usage Data may include information such as your device's Internet Protocol (IP) address, browser type, browser version, the pages of our Service that you visit, the time and date of your visit, and other diagnostic data.",
        ],
      },
    ],
  },
  {
    id: 3,
    title: "How We Use Your Information",
    content: [
      "To Provide and Maintain the Service: Ensuring your dashboard loads correctly with your latest statistics.",
      "To Manage Your Account: Verifying your identity and securing your login session.",
      "To Personalize the Experience: Compiling your Codeforces and GitHub data to calculate proprietary metrics like Skill Decay and Consistency Scores.",
      "To Power APEX AI: Supplying your real-time performance metrics to the Google Gemini AI model so it can act as a highly contextualized coding coach.",
      "To Communicate With You: Sending transactional emails, such as One-Time Passwords (OTPs) for registration and password resets. We do not use your email for marketing spam.",
    ],
  },
  {
    id: 4,
    title: "Cookies and Session Management",
    content: [
      "We use strict, privacy-first cookie practices. We do not use tracking, advertising, or third-party marketing cookies.",
      "Authentication Cookies: We use HttpOnly, Secure, and SameSite configured cookies exclusively for maintaining your login session. Because these are HttpOnly, they cannot be accessed by malicious client-side scripts, protecting you from Cross-Site Scripting (XSS) attacks.",
      "Necessity: Because these cookies are strictly necessary for the authentication and security of the Service, they cannot be declined if you wish to use a registered account.",
    ],
  },
  {
    id: 5,
    title: "Disclosure of Data to Third Parties",
    content: [
      "We do not sell, rent, or trade your personal information to third parties.",
      "However, to operate the Service, we share necessary data with trusted service providers under strict data processing agreements:",
      "Google Gemini API: To provide AI coaching, your chat inputs and a compiled summary of your coding metrics are processed by Google's Gemini models.",
      "MongoDB Atlas: Your user data, integration data, and chat history are securely hosted on MongoDB's cloud database infrastructure.",
      "Render & Vercel: Our backend application and frontend interfaces are hosted on these platforms, which process web traffic routing.",
      "Brevo Transactional Email API: Used exclusively for routing transactional authentication and contest reminder emails to your inbox.",
    ],
  },
  {
    id: 6,
    title: "Data Security",
    content: [
      "The security of your data is important to us, but remember that no method of transmission over the Internet or method of electronic storage is 100% secure.",
      "While we strive to use commercially acceptable means to protect your Personal Data (including bcrypt password hashing, hashed OTPs, and HTTPS encryption in transit), we cannot guarantee its absolute security. You use the Service at your own risk.",
    ],
  },
  {
    id: 7,
    title: "Data Retention",
    content: [
      "We will retain your Personal Data only for as long as is necessary for the purposes set out in this Privacy Policy.",
      "Active Accounts: Your profile data, synced statistics, and chat logs are retained as long as your account remains active.",
      "OTPs: Security codes are automatically purged from our database after 10 minutes.",
      "Server Logs: Standard access and error logs collected by our hosting infrastructure (Vercel/Render) are strictly retained for a short period (typically 30 days) solely for debugging, monitoring, and security purposes before being automatically deleted.",
    ],
  },
  {
    id: 8,
    title: "Your Data Protection Rights",
    content: [
      "Depending on your region, you may have certain data protection rights. We aim to take reasonable steps to allow you to correct, amend, delete, or limit the use of your Personal Data.",
      "Access and Update: You can review and update your profile information directly within the Account Center.",
      "Revoke Access: You can disconnect your GitHub or Codeforces integrations at any time from your dashboard, which will stop future data syncing.",
      "Account Deletion: If you wish to be completely removed from our systems, please contact us. Upon request, we will permanently delete your account, including all synced metrics and chat history. All requested account and data deletions will be completed within 30 days of the request.",
    ],
  },
  {
    id: 9,
    title: "Children's Privacy",
    content: [
      "Our Service does not address anyone under the age of 13.",
      "We do not knowingly collect personally identifiable information from anyone under the age of 13.",
      "If you are a parent or guardian and you are aware that your child has provided us with Personal Data, please contact us so we can take steps to remove that information from our servers.",
    ],
  },
  {
    id: 10,
    title: "Changes to This Privacy Policy",
    content: [
      "We may update our Privacy Policy from time to time.",
      'We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Effective Date" at the top.',
      "You are advised to review this Privacy Policy periodically for any changes.",
    ],
  },
  {
    id: 11,
    title: "Contact Us",
    content: [
      "If you have any questions, concerns, or requests regarding this Privacy Policy, please contact the repository maintainer via GitHub issues or email:",
      "support@codelens.dev (or via GitHub Issues)",
    ],
  },
];

export default function PrivacyPage() {
  const [openIds, setOpenIds] = useState(() => new Set([1]));

  const allExpanded = openIds.size === sections.length;

  const toggleSection = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(sections.map((s) => s.id)));
    }
  };

  return (
    <div className="w-full bg-white text-[#111317]">
      {/* Header */}
      <section className="bg-white border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto text-center">
          <SectionEyebrow dotColor="#10B981" className="justify-center mb-4">
            Legal &amp; Trust
          </SectionEyebrow>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#111317] mb-4">
            Privacy Policy
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-sm text-[#525866]">
            <Badge tone="neutral" className="font-mono">
              Version {POLICY_VERSION}
            </Badge>
            <Badge tone="emerald">
              <ShieldCheck className="h-3.5 w-3.5" />
              Last updated: {LAST_UPDATED}
            </Badge>
          </div>
          <p className="mt-4 text-sm text-[#6E7685]">
            Effective Date: June 2026
          </p>
        </div>

        {/* Plain-English TL;DR — Flush 3-Cell Horizontal Spec Strip */}
        <div className="max-w-4xl mx-auto mt-10">
          <p className="text-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E7685] mb-4">
            Plain-English TL;DR
          </p>
          <div className="border-y border-stone-200/90 bg-[#F7F5F0]/50 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/90">
            {TLDR_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="p-5 sm:p-6">
                  <div className="h-9 w-9 rounded-none bg-white border border-stone-200 flex items-center justify-center text-[#111317] mb-3">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-sm font-bold text-[#111317] mb-1">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[#525866] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Accordion Sections */}
      <section className="px-6 sm:px-10 lg:px-16 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#525866]">
            Showing{" "}
            <span className="font-mono font-semibold text-[#111317]">
              {sections.length}
            </span>{" "}
            policy sections — expand all to search with Cmd/Ctrl+F.
          </p>
          <button
            type="button"
            onClick={handleToggleAll}
            className="inline-flex items-center gap-1.5 rounded-none border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111317] hover:bg-[#F7F5F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5 text-[#525866]" />
                Collapse all
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5 text-[#525866]" />
                Expand all
              </>
            )}
          </button>
        </div>

        <div className="max-w-4xl mx-auto rounded-none border border-stone-200/90 bg-white divide-y divide-stone-200/90">
          {sections.map((section) => {
            const isOpen = openIds.has(section.id);
            const buttonId = `privacy-button-${section.id}`;
            const panelId = `privacy-panel-${section.id}`;

            return (
              <div key={section.id} className="rounded-none bg-white overflow-hidden">
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left transition-colors hover:bg-[#F7F5F0]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15A29]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-semibold text-[#F15A29] shrink-0">
                      {String(section.id).padStart(2, "0")}
                    </span>
                    <span className="font-display text-base sm:text-lg font-bold text-[#111317]">
                      {section.title}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-[#525866] shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#111317]" : ""
                    }`}
                  />
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-stone-200/80 text-sm sm:text-[15px] leading-relaxed text-[#525866]">
                      {section.subsections ? (
                        <div className="space-y-5">
                          <p className="text-[#111317] font-medium">{section.intro}</p>
                          {section.subsections.map((sub) => (
                            <div
                              key={sub.title}
                              className="rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-4"
                            >
                              <h3 className="font-display text-sm font-bold text-[#111317] mb-2">
                                {sub.title}
                              </h3>
                              <ul className="list-disc ml-5 space-y-1.5 text-sm text-[#525866]">
                                {sub.items.map((item) => (
                                  <li key={item}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <ul className="space-y-2.5 list-disc ml-5">
                          {section.content.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="max-w-4xl mx-auto mt-10">
          <Plate variant="paper" padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#525866]">
              By using CodeLens, you acknowledge that you have read and understood this Privacy Policy.
            </p>
            <Button as={Link} to="/terms" variant="secondary" size="sm">
              Read Terms of Service
            </Button>
          </Plate>
        </div>
      </section>
    </div>
  );
}
