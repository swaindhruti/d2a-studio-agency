"use client";

import { ArrowBadge } from "@/components/ui/arrow-badge";
import { usePlan } from "./plan-provider";

export function PlanButton({ className = "" }: { className?: string }) {
  const openPlan = usePlan();
  return (
    <button
      type="button"
      onClick={() => openPlan()}
      className={`flex cursor-pointer items-center gap-3.5 rounded-full bg-ink font-bold whitespace-nowrap text-white shadow-[0_14px_34px_rgb(11_37_69/0.22)] ${className}`}
    >
      Plan my trip
      <ArrowBadge />
    </button>
  );
}
