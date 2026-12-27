import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X, ArrowUpRight } from "lucide-react";
import { LensCompanion } from "../illustrations/CodeLensArt";
import { Badge } from "./Primitives";

export default function ComingSoonModal({ isOpen, onClose, featureName }) {
  const closeButtonRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-[#111317]/50 backdrop-blur-[2px] flex items-center justify-center z-[60] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      aria-describedby="coming-soon-desc"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-md bg-white rounded-none border border-stone-200 popover-shadow p-7 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 w-9 h-9 rounded-none border border-stone-200 flex items-center justify-center text-stone-500 hover:text-[#111317] hover:bg-[#F7F5F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15A29]"
        >
          <X size={16} strokeWidth={2} />
        </button>

        <div className="mb-5 flex items-center gap-4">
          <LensCompanion className="w-14 h-14 shrink-0" />
          <div>
            <Badge tone="coral" className="mb-2">
              In Progress
            </Badge>
            <h2
              id="coming-soon-title"
              className="text-2xl font-bold tracking-tight text-[#111317] leading-tight"
            >
              {featureName}
            </h2>
          </div>
        </div>

        <p
          id="coming-soon-desc"
          className="text-sm text-[#525866] leading-relaxed mb-7"
        >
          We are crafting this thoughtfully. CodeLens unifies your competitive
          programming progress across GitHub, Codeforces, and AI coaching —
          with clear signal and zero noise.
        </p>

        <div className="border-t border-stone-200 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E7685] mb-3">
            In the meantime, explore
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { to: "/explore", label: "Explore" },
              { to: "/faq", label: "FAQ" },
              { to: "/about", label: "About" },
            ].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={onClose}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-none bg-[#F7F5F0] hover:bg-[#EFEBE2] text-sm font-medium text-[#111317] transition-colors"
              >
                {l.label}
                <ArrowUpRight size={14} className="text-[#525866]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
