const LoaderPrimary = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] w-full flex flex-col items-center justify-center bg-white px-4"
    >
      <span className="sr-only">Loading, please wait...</span>
      <div className="relative w-12 h-12 mb-5">
        <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#F15A29] border-r-[#111317] animate-cl-spin" />
        <div className="absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-[#111317] animate-cl-pulse" />
      </div>
      <p className="text-xs font-medium tracking-wide text-[#6E7685]">
        Loading CodeLens...
      </p>
    </div>
  );
};

export default LoaderPrimary;
