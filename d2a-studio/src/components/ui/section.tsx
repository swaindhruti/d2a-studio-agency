import type { ReactNode } from "react";

type SectionProps = { id: string; heading: string; children: ReactNode };

/** A one-screen section: a small centred heading with its content below. */
export function Section({ id, heading, children }: SectionProps) {
  return (
    <section
      id={id}
      className="screen relative flex flex-col justify-center px-(--gutter) py-[clamp(3rem,9vh,7.5rem)]"
    >
      <div className="mx-auto flex w-full max-w-(--container) flex-col items-center text-center">
        <h2 className="reveal relative z-10 mb-[clamp(2.5rem,8vh,6rem)] text-[clamp(1.375rem,min(2.8vw,4.4vh),2.5rem)] leading-[1.15] font-normal tracking-[-0.03em]">
          {heading}
        </h2>
        {children}
      </div>
    </section>
  );
}
