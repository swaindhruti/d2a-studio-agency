"use client";

import { useSearchParams } from "next/navigation";
import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useOptimistic,
  useRef,
  useState,
} from "react";
import {
  blankTraveller,
  isTravellerComplete,
  MAX_GUESTS,
  resolveSelection,
  type BookableTrip,
  type Traveller,
} from "@/lib/booking";
import { BookingSteps, type StepId } from "./booking-steps";
import { BookingSummary } from "./booking-summary";
import { CheckoutStep, type PaymentPlan } from "./checkout-step";
import { Confirmation, type ConfirmedBooking } from "./confirmation";
import { TravellersStep } from "./travellers-step";
import { TripStep, type RoomId } from "./trip-step";

const blankParty = () =>
  Array.from({ length: MAX_GUESTS }, (_, index) => blankTraveller(index));

const updateUrl = (patch: Record<string, string>, addToHistory = false) => {
  const next = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(patch)) next.set(key, value);
  window.history[addToHistory ? "pushState" : "replaceState"](
    null,
    "",
    `?${next}`,
  );
};

/**
 * The demo booking journey. The step, date and party size live in the URL, so
 * the back button and shared links work. Personal details stay in memory only.
 */
export function BookingFlow({ trip }: { trip: BookableTrip }) {
  const params = useSearchParams();
  // URL updates land a moment late, so show each choice straight away.
  const [choice, setChoice] = useOptimistic(
    { when: params.get("when"), guests: params.get("guests") },
    (current, patch: { when?: string; guests?: string }) => ({
      ...current,
      ...patch,
    }),
  );
  const selection = resolveSelection(trip, choice.when, choice.guests);

  // Holds a full party, so details survive lowering and raising the count.
  const [party, setParty] = useState<Traveller[]>(blankParty);
  const [room, setRoom] = useState<RoomId>("either");
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("deposit");
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const travellers = party.slice(0, selection.guests);
  const reachable: StepId[] = ["trip"];
  if (selection.when) {
    reachable.push("travellers");
    if (travellers.every((person, i) => isTravellerComplete(person, i === 0))) {
      reachable.push("checkout");
    }
  }
  const requested = params.get("step");
  const step =
    reachable.find((id) => id === requested) ??
    (requested ? reachable[reachable.length - 1] : "trip");

  const goTo = (id: StepId) => updateUrl({ step: id }, true);
  const choose = (patch: { when?: string; guests?: string }) =>
    startTransition(() => {
      setChoice(patch);
      updateUrl(patch);
    });
  const setGuests = (guests: number) => choose({ guests: String(guests) });

  // A link can ask for a step that isn't ready. Record the one shown instead,
  // or filling in the last field would jump ahead mid-typing.
  useEffect(() => {
    if (requested && requested !== step) updateUrl({ step });
  }, [requested, step]);

  // Each new step starts at its heading, for sighted and screen reader users.
  const topRef = useRef<HTMLDivElement>(null);
  const screen = confirmed ? "confirmed" : step;
  const previousScreen = useRef(screen);
  useEffect(() => {
    if (previousScreen.current === screen) return;
    previousScreen.current = screen;
    const top = topRef.current;
    if (!top) return;
    window.scrollTo(0, top.getBoundingClientRect().top + window.scrollY - 24);
    top
      .querySelector<HTMLElement>("[data-step-heading]")
      ?.focus({ preventScroll: true });
  }, [screen]);

  // Next.js keeps visited pages alive, so clear a finished booking on leave.
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!finished.current) return;
      finished.current = false;
      setConfirmed(null);
      setParty(blankParty());
    },
    [],
  );

  if (confirmed) {
    return (
      <div ref={topRef}>
        <Confirmation trip={trip} booking={confirmed} />
      </div>
    );
  }

  return (
    <div ref={topRef}>
      <BookingSteps current={step} reachable={reachable} onSelect={goTo} />
      <div className="mt-[clamp(32px,4vw,56px)] grid grid-cols-1 items-start gap-[clamp(36px,6vw,92px)] min-[1061px]:grid-cols-[minmax(0,1fr)_372px]">
        <div className="min-w-0">
          {step === "trip" && (
            <TripStep
              trip={trip}
              selection={selection}
              room={room}
              onWhen={(when) => choose({ when })}
              onGuests={setGuests}
              onRoom={setRoom}
              onContinue={() => goTo("travellers")}
            />
          )}
          {step === "travellers" && (
            <TravellersStep
              travellers={travellers}
              maxGuests={selection.maxGuests}
              onChange={(id, patch) =>
                setParty((current) =>
                  current.map((person) =>
                    person.id === id ? { ...person, ...patch } : person,
                  ),
                )
              }
              onAdd={() => setGuests(selection.guests + 1)}
              onRemove={(id) => {
                setParty((current) => [
                  ...current.filter((person) => person.id !== id),
                  blankTraveller(Math.max(...current.map((p) => p.id)) + 1),
                ]);
                setGuests(selection.guests - 1);
              }}
              onContinue={() => goTo("checkout")}
            />
          )}
          {step === "checkout" && (
            <CheckoutStep
              selection={selection}
              travellers={travellers}
              room={room}
              plan={paymentPlan}
              onPlan={setPaymentPlan}
              onEdit={goTo}
              onPaid={({ reference, amount }) => {
                finished.current = true;
                setConfirmed({
                  reference,
                  amount,
                  total: selection.total,
                  when: selection.whenLabel,
                  travellers,
                });
              }}
            />
          )}
        </div>
        <BookingSummary
          trip={trip}
          selection={selection}
          dueToday={
            step === "checkout" && paymentPlan === "deposit"
              ? selection.deposit
              : undefined
          }
        />
      </div>
    </div>
  );
}
