export interface DemoCard {
  last4: string;
  approved: boolean;
  detail: string;
}

export const DEMO_CARDS: DemoCard[] = [
  { last4: "4242", approved: true, detail: "The payment goes through" },
  {
    last4: "0002",
    approved: false,
    detail: "The payment is declined, to show the error",
  },
];

/** A picture of the chosen demo card. Not a form: there is nothing to type. */
export function DemoCardFace({
  card,
  holder,
}: {
  card: DemoCard;
  holder: string;
}) {
  return (
    <div
      aria-hidden
      className="flex aspect-[1.586] w-full max-w-[300px] flex-col justify-between overflow-hidden rounded-[20px] bg-[linear-gradient(150deg,#2b68e2_0%,#163a68_52%,#0b2545_100%)] p-5 text-white shadow-[0_14px_34px_rgb(11_37_69/0.22)]"
    >
      <div className="flex items-start justify-between">
        <span className="font-serif text-[24px] leading-none tracking-[-0.02em]">
          Off<i>track</i>.
        </span>
        <span className="rounded-full bg-white/18 px-2.5 py-1 text-[11px] leading-none font-bold tracking-[0.14em] uppercase">
          Demo
        </span>
      </div>
      <div>
        <span className="block text-[17px] tracking-[0.12em] whitespace-nowrap tabular-nums">
          •••• •••• •••• {card.last4}
        </span>
        <span className="mt-1.5 block truncate text-[13px] text-white/80">
          {holder}
        </span>
      </div>
    </div>
  );
}
