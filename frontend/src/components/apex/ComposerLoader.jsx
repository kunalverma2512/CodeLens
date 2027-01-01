/**
 * Wraps the pill composer with a traveling iridescent rim-light arc while
 * an AI response is thinking or streaming (inspired by BoardUI's free Composer Loader).
 */
export default function ComposerLoader({ active = false, className = "", children }) {
  return (
    <div className={`relative rounded-[28px] p-[1.5px] ${className}`}>
      {/* Soft diffused outer bloom */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[2px] rounded-[30px] overflow-hidden blur-[8px] transition-opacity duration-500 ${
          active ? "opacity-55" : "opacity-0"
        }`}
      >
        <div className="apex-rim-ring absolute inset-0" />
      </div>

      {/* Crisp traveling rim line */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[28px] overflow-hidden transition-opacity duration-400 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="apex-rim-ring absolute inset-0" />
      </div>

      {/* Subtle resting hairline border when idle */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[28px] border border-black/[0.08] transition-opacity duration-300 ${
          active ? "opacity-0" : "opacity-100"
        }`}
      />

      <div className="relative z-10 rounded-[26.5px] bg-white">{children}</div>
    </div>
  );
}
