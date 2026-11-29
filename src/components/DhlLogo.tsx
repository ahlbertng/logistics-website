export function DhlLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center select-none whitespace-nowrap shrink-0 ${className}`}>
      <span className="inline-flex items-center bg-[#FFCC00] px-3 py-1 rounded-sm">
        <svg
          width="88"
          height="22"
          viewBox="0 0 110 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="DHL"
          className="block"
        >
          {/* Speed lines left */}
          <path d="M2 10H15L13.5 13H0.5L2 10Z" fill="#D40511" />
          <path d="M0.5 15H13L11.5 18H-1L0.5 15Z" fill="#D40511" />
          <path d="M-1 20H11L9.5 23H-2.5L-1 20Z" fill="#D40511" />
          {/* Bold italic DHL wordmark */}
          <text
            x="18"
            y="22.5"
            fill="#D40511"
            fontFamily="Plus Jakarta Sans, Arial Black, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="23"
            letterSpacing="-0.5"
          >
            DHL
          </text>
          {/* Speed lines right */}
          <path d="M91 10H108L106.5 13H89.5L91 10Z" fill="#D40511" />
          <path d="M89.5 15H106L104.5 18H88L89.5 15Z" fill="#D40511" />
          <path d="M88 20H104L102.5 23H86.5L88 20Z" fill="#D40511" />
        </svg>
      </span>
    </span>
  );
}
