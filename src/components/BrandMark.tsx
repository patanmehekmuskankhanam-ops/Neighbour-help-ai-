interface BrandMarkProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export function BrandMark({ size = 'md', showWordmark = true }: BrandMarkProps) {
  const iconDim = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <div
        className={`${iconDim} bg-gradient-to-br from-[#2563EB] to-[#6D28D9] flex items-center justify-center shadow-sm shadow-blue-600/20`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
          <path
            d="M4.5 11.2 12 4.8l7.5 6.4"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 10.6v7.1a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5v-7.1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.7 14.3a2.3 2.3 0 0 0 4.6 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-[#13172B] text-[17px] whitespace-nowrap">
          NeighbourHelp <span className="text-[#4F46E5]">AI</span>
        </span>
      )}
    </div>
  );
}
