/** Isotipo: documento con visto bueno. */
export function Marca({ className = "size-9" }: { className?: string }) {
  return (
    <span aria-hidden className={`inline-flex items-center justify-center rounded-xl bg-blue-700 text-white ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" strokeLinejoin="round" />
        <path d="M14 3v5h5" strokeLinejoin="round" />
        <path d="m9 14.5 2.2 2.2L15.5 12" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
