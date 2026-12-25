import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Offtrack home"
      className={`font-serif text-[30px] leading-[44px] tracking-[-0.02em] ${className}`}
    >
      Off<i>track</i>.
    </Link>
  );
}
