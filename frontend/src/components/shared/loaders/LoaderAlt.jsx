const LoaderAlt = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] w-full flex flex-col items-center justify-center bg-white px-4"
    >
      <span className="sr-only">Loading, please wait...</span>
      <div className="flex items-center gap-2 mb-4">
        {[
          "bg-[#111317]",
          "bg-[#F15A29]",
          "bg-[#2563EB]",
        ].map((color, i) => (
          <span
            key={color}
            className={`w-2.5 h-2.5 rounded-full ${color} animate-cl-pulse`}
            style={{ animationDelay: `${i * 0.16}s` }}
          />
        ))}
      </div>
      <p className="text-xs font-medium tracking-wide text-[#6E7685]">
        Preparing workspace...
      </p>
    </div>
  );
};

export default LoaderAlt;
