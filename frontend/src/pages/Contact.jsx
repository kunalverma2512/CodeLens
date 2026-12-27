import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bug,
  Check,
  Copy,
  GitBranch,
  Mail,
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import { Plate, Button, SectionEyebrow } from "../components/ui/Primitives";
import { SpotlightCard } from "../components/plates/TactilePrimitives";

const communityLinks = [
  {
    name: "GitHub Repository",
    desc: "Source code, stars & pull requests",
    href: "https://github.com/kunalverma2512/CodeLens",
    accent: "neutral",
    icon: GitBranch,
  },
  {
    name: "GitHub Discussions",
    desc: "Questions, ideas & architecture feedback",
    href: "https://github.com/kunalverma2512/CodeLens/discussions",
    accent: "cobalt",
    icon: MessageSquare,
  },
  {
    name: "GitHub Issues",
    desc: "Track bugs and feature requests openly",
    href: "https://github.com/kunalverma2512/CodeLens/issues",
    accent: "coral",
    icon: Bug,
  },
  {
    name: "Discord Community",
    desc: "Chat directly with learners & contributors",
    href: "https://discord.com/invite/afd3zBsn",
    accent: "emerald",
    icon: MessageSquare,
  },
];

const inputClassName =
  "w-full rounded-none border border-stone-200 bg-white px-4 py-3 text-sm text-[#111317] placeholder:text-[#6E7685] transition-colors focus:border-[#111317] focus:outline-none focus:ring-2 focus:ring-[#F15A29]/25";

const labelClassName = "block text-xs font-semibold text-[#525866] mb-1.5";

const Contact = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    subject: "",
    message: "",
  });
  const [draftReady, setDraftReady] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setDraftReady(true);
  };

  const fullName = `${formData.firstName} ${formData.lastName}`.trim() || "Developer";
  const draftSubject = formData.subject.trim() || "Message for CodeLens maintainers";

  const formattedMessage = useMemo(() => {
    const lines = [
      `Subject: ${draftSubject}`,
      `From: ${fullName}${formData.email ? ` (${formData.email})` : ""}`,
      "",
      formData.message.trim() || "(No additional message body provided.)",
    ];
    return lines.join("\n");
  }, [draftSubject, fullName, formData.email, formData.message]);

  const discussionsUrl = useMemo(() => {
    const params = new URLSearchParams({
      category: "general",
      title: draftSubject,
      body: formattedMessage,
    });
    return `https://github.com/kunalverma2512/CodeLens/discussions/new?${params.toString()}`;
  }, [draftSubject, formattedMessage]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = formattedMessage;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="w-full bg-white text-[#111317]">
      <section className="bg-white border-b border-stone-200/80 px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left column */}
          <div className="lg:col-span-5 flex flex-col">
            <SectionEyebrow dotColor="#F15A29" className="mb-4">
              Get in touch
            </SectionEyebrow>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#111317] mb-5">
              Connect with the{" "}
              <span className="text-[#6E7685]">open-source</span>{" "}
              maintainers.
            </h1>

            <p className="text-base text-[#525866] leading-relaxed mb-8">
              CodeLens does not run a hidden contact inbox. Prepare your note
              here and share it directly in GitHub Discussions or reach the
              community channels below.
            </p>

            {/* Ruled Architectural Channel Ledger */}
            <div className="border border-stone-200/90 bg-white divide-y divide-stone-200/90">
              {communityLinks.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 px-4 sm:px-5 py-4 transition-colors hover:bg-[#F7F5F0]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F15A29]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-[#6E7685] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="h-9 w-9 rounded-none bg-[#F7F5F0] border border-stone-200 flex items-center justify-center shrink-0 text-[#111317] group-hover:bg-[#111317] group-hover:text-white group-hover:border-[#111317] transition-colors">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#111317] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#525866] truncate">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#6E7685] group-hover:text-[#F15A29] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Right column: Message composer + ready-to-send summary */}
          <div className="lg:col-span-7">
            <Plate variant="white" padding="lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-9 w-9 rounded-none bg-[#FFF3EE] border border-[#FCD6C8] flex items-center justify-center text-[#F15A29]">
                  <Mail className="h-4 w-4" />
                </div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#111317]">
                  Compose a message
                </h2>
              </div>
              <p className="text-sm text-[#525866] mb-6">
                Drafts stay in your browser — copy the formatted summary or open
                it straight on GitHub Discussions so nothing gets lost.
              </p>

              {draftReady ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="space-y-5"
                >
                  <SpotlightCard
                    variant="paper"
                    accent="emerald"
                    className="p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#047857]">
                          Ready to send
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#111317] mt-0.5">
                          {draftSubject}
                        </h3>
                      </div>
                      <Button
                        type="button"
                        onClick={() => setDraftReady(false)}
                        variant="ghost"
                        size="sm"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </div>

                    <pre className="rounded-none bg-white border border-stone-200 p-4 font-mono text-xs leading-relaxed text-[#111317] whitespace-pre-wrap overflow-x-auto">
                      {formattedMessage}
                    </pre>
                  </SpotlightCard>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                      type="button"
                      onClick={handleCopy}
                      variant="secondary"
                      size="lg"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#10B981]" />
                          Copied Message
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Message
                        </>
                      )}
                    </Button>

                    <Button
                      as="a"
                      href={discussionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="coral"
                      size="lg"
                    >
                      Open on GitHub Discussions
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-firstName" className={labelClassName}>
                        First name
                      </label>
                      <input
                        id="contact-firstName"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="Ada"
                        className={inputClassName}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-lastName" className={labelClassName}>
                        Last name
                      </label>
                      <input
                        id="contact-lastName"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Lovelace"
                        className={inputClassName}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-email" className={labelClassName}>
                      Email address <span className="text-[#F15A29]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className={labelClassName}>
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Feedback, partnership, or question"
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={labelClassName}>
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us what you have in mind..."
                      className={`${inputClassName} resize-y min-h-[130px]`}
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-[#6E7685]">
                      Reporting a bug?{" "}
                      <a
                        href="https://github.com/kunalverma2512/CodeLens/issues"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#111317] underline underline-offset-2 hover:text-[#F15A29]"
                      >
                        Open a GitHub issue
                      </a>
                    </p>
                    <Button type="submit" variant="coral" size="lg">
                      Prepare Message
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              )}
            </Plate>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
