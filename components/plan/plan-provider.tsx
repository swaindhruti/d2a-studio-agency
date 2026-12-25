"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PlaceId } from "@/lib/places";
import { PlanSheet, type PlanDraft, type PlanTrip } from "./plan-sheet";

interface OpenPlanOptions {
  /** Ask about the trip on this page instead of a destination. */
  forTrip?: boolean;
  when?: string;
  guests?: number;
}

const PlanContext = createContext<((options?: OpenPlanOptions) => void) | null>(
  null,
);

export function usePlan() {
  const openPlan = useContext(PlanContext);
  if (!openPlan) throw new Error("usePlan must be used inside PlanProvider");
  return openPlan;
}

/** Gives a page its planning sheet, which any control inside it can open. */
export function PlanProvider({
  place,
  trip,
  children,
}: {
  place?: PlaceId;
  trip?: PlanTrip;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState(false);
  const [draft, setDraft] = useState<PlanDraft>({
    forTrip: false,
    place: place ?? "unsure",
    when: "",
    guests: 2,
    name: "",
    email: "",
    note: "",
  });

  const openPlan = useCallback(
    ({ forTrip = false, when, guests }: OpenPlanOptions = {}) => {
      setSent(false);
      setDraft((current) => ({
        ...current,
        forTrip,
        place: place ?? "unsure",
        when: when ?? (forTrip === current.forTrip ? current.when : ""),
        guests: guests ?? current.guests,
      }));
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) {
        dialog.showModal();
        dialog.scrollTop = 0;
      }
    },
    [place],
  );

  // Next.js keeps visited pages mounted but hidden, so close the sheet on leave.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  const update = useMemo(
    () => (patch: Partial<PlanDraft>) =>
      setDraft((current) => ({ ...current, ...patch })),
    [],
  );

  return (
    <PlanContext value={openPlan}>
      {children}
      <PlanSheet
        ref={dialogRef}
        draft={draft}
        trip={draft.forTrip ? trip : undefined}
        sent={sent}
        onChange={update}
        onSubmit={() => {
          // TODO: send the request to a backend. Nothing leaves the browser yet.
          setSent(true);
          if (dialogRef.current) dialogRef.current.scrollTop = 0;
        }}
      />
    </PlanContext>
  );
}
