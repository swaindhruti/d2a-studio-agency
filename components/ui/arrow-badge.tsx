const SIZES = {
  sm: "size-[38px] text-[18px]",
  md: "size-10 text-[18px] font-semibold",
  lg: "size-[42px] text-[18px]",
};

/** The blue arrow disc that ends every primary call to action. */
export function ArrowBadge({ size = "sm" }: { size?: keyof typeof SIZES }) {
  return (
    <span
      aria-hidden
      className={`flex items-center justify-center rounded-full bg-brand text-white ${SIZES[size]}`}
    >
      →
    </span>
  );
}
