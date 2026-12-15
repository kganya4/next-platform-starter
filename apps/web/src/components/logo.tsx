export function Logo({ className }: { className?: string }) {
  return (
    <span className={className}>
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        className="mr-1 inline-block align-[-5px]"
      >
        <path d="M4 20V9l8-5 8 5v11h-6v-6h-4v6H4Z" fill="currentColor" opacity=".9" />
      </svg>
      <span className="font-semibold tracking-tight">Twinlease</span>
    </span>
  );
}
