export function StepHeading({
  children,
  intro,
}: {
  children: React.ReactNode;
  intro?: string;
}) {
  return (
    <>
      <h2
        tabIndex={-1}
        data-step-heading
        className="font-serif text-[clamp(34px,4vw,54px)] leading-[1.02] tracking-[-0.01em] text-balance outline-none"
      >
        {children}
      </h2>
      {intro && <p className="mt-3 max-w-[62ch] text-muted">{intro}</p>}
    </>
  );
}
