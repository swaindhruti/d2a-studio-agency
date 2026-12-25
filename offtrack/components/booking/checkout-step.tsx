"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowBadge } from "@/components/ui/arrow-badge";
import { primaryPillClass } from "@/components/ui/field";
import { RadioCard } from "@/components/ui/radio-card";
import type { Selection, Traveller } from "@/lib/booking";
import { euros } from "@/lib/format";
import type { StepId } from "./booking-steps";
import { DEMO_CARDS, DemoCardFace, type DemoCard } from "./demo-card";
import { StepHeading } from "./step-heading";
import { ROOMS, type RoomId } from "./trip-step";

export type PaymentPlan = "deposit" | "full";

const PROCESSING_TIME = 1400;

export function CheckoutStep({
  selection,
  travellers,
  room,
  plan,
  onPlan,
  onEdit,
  onPaid,
}: {
  selection: Selection;
  travellers: Traveller[];
  room: RoomId;
  plan: PaymentPlan;
  onPlan: (plan: PaymentPlan) => void;
  onEdit: (step: StepId) => void;
  onPaid: (payment: { reference: string; amount: number }) => void;
}) {
  const id = useId();
  const [card, setCard] = useState<DemoCard>(DEMO_CARDS[0]);
  const [status, setStatus] = useState<"idle" | "paying" | "declined">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const amount = plan === "deposit" ? selection.deposit : selection.total;
  const paying = status === "paying";

  // Leaving mid-payment cancels it.
  useLayoutEffect(
    () => () => {
      clearTimeout(timer.current);
      setStatus("idle");
    },
    [],
  );

  useEffect(() => {
    if (status === "declined") errorRef.current?.focus();
  }, [status]);

  // There is no payment provider: a timer stands in for the bank's answer.
  const pay = () => {
    setStatus("paying");
    timer.current = setTimeout(() => {
      if (card.approved) onPaid({ reference: demoReference(), amount });
      else setStatus("declined");
    }, PROCESSING_TIME);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!paying) pay();
      }}
    >
      <StepHeading>Check and pay</StepHeading>
      <p className="mt-6 rounded-[20px] bg-mist px-5 py-4">
        <strong className="font-bold">This is a demo checkout.</strong> No money
        moves and no trip is booked. There are no card details to enter:
        just pick one of the demo cards below.
      </p>

      <section className="mt-9">
        <ReviewRow title="Trip" onEdit={() => onEdit("trip")}>
          {selection.whenLabel}. Beds:{" "}
          {ROOMS.find((option) => option.id === room)?.name.toLowerCase()}.
        </ReviewRow>
        <ReviewRow title="Travellers" onEdit={() => onEdit("travellers")}>
          {travellers
            .map((person) => `${person.firstName} ${person.lastName}`)
            .join(", ")}
        </ReviewRow>
      </section>

      <fieldset disabled={paying} className="mt-10">
        <legend className="mb-4 font-serif text-[clamp(25px,2.3vw,32px)] leading-[1.1]">
          How much now?
        </legend>
        <div className="grid gap-2.5">
          <RadioCard
            name={`${id}-plan`}
            value="deposit"
            checked={plan === "deposit"}
            onSelect={() => onPlan("deposit")}
            title="Pay a 20% deposit"
            detail={`The other ${euros(selection.total - selection.deposit)} is due 60 days before you leave`}
            aside={euros(selection.deposit)}
          />
          <RadioCard
            name={`${id}-plan`}
            value="full"
            checked={plan === "full"}
            onSelect={() => onPlan("full")}
            title="Pay in full"
            detail="Nothing more to pay later"
            aside={euros(selection.total)}
          />
        </div>
      </fieldset>

      <fieldset disabled={paying} className="mt-10">
        <legend className="mb-4 font-serif text-[clamp(25px,2.3vw,32px)] leading-[1.1]">
          Pay with a demo card
        </legend>
        <div className="grid items-center gap-6 min-[701px]:grid-cols-[minmax(0,1fr)_260px]">
          <div className="grid gap-2.5">
            {DEMO_CARDS.map((option) => (
              <RadioCard
                key={option.last4}
                name={`${id}-card`}
                value={option.last4}
                checked={card.last4 === option.last4}
                onSelect={() => {
                  setCard(option);
                  setStatus("idle");
                }}
                title={`Demo card ending ${option.last4}`}
                detail={option.detail}
              />
            ))}
          </div>
          <DemoCardFace
            card={card}
            holder={`${travellers[0].firstName} ${travellers[0].lastName}`}
          />
        </div>
      </fieldset>

      <label className="mt-9 flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          required
          className="mt-0.5 size-5 flex-none cursor-pointer accent-brand"
        />
        I understand this is a demo and that nothing is booked or charged.
      </label>

      {status === "declined" && (
        <p
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="mt-6 rounded-[20px] bg-[#fdeceb] px-5 py-4 text-[#8f1d17] outline-none"
        >
          <strong className="font-bold">That card was declined.</strong> Pick
          the other demo card and try again.
        </p>
      )}

      <button
        type="submit"
        disabled={paying}
        className={`mt-8 max-w-[420px] ${primaryPillClass}`}
      >
        <span aria-live="polite">
          {paying ? "Checking the card…" : `Pay ${euros(amount)} (demo)`}
        </span>
        <ArrowBadge size="lg" />
      </button>
    </form>
  );
}

function ReviewRow({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-t border-ink/16 py-4 last:border-b">
      <div className="min-w-0">
        <h3 className="text-[15px] text-muted">{title}</h3>
        <p className="font-semibold wrap-anywhere">{children}</p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Change ${title.toLowerCase()}`}
        className="min-h-11 cursor-pointer rounded-full bg-mist px-[18px] text-[15px] font-semibold hover:bg-haze"
      >
        Change
      </button>
    </div>
  );
}

function demoReference() {
  // Leaves out letters and digits that are easy to misread.
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const picks = crypto.getRandomValues(new Uint8Array(6));
  return `DEMO-${Array.from(picks, (n) => alphabet[n % alphabet.length]).join("")}`;
}
