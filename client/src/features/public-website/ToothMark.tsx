/** The clinic's small tooth symbol, used where the page needs a quiet full stop. */
export function ToothMark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`tooth-mark ${className}`} viewBox="6 6 36 36">
      <path d="M24 11c-4-3.200-11-3.600-14 2-2.600 5 0 10 1.500 14.500S12.500 38 16.500 38.500 20 30 24 30s3.500 9 7.500 8.500 3.500-6.500 5-11 4.100-9.500 1.500-14.500c-3-5.600-10-5.200-14-2Z" />
    </svg>
  );
}
