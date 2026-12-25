"use client";

import Image from "next/image";
import { useState } from "react";
import { chipClass } from "@/components/ui/field";
import type { LabelSide } from "@/lib/trips";
import type { RouteMap } from "./route-map";

export interface ItineraryDay {
  badge: string;
  label: string;
  title: string;
  text: string;
  meals: string;
  night: string | null;
  stop: number;
  picture?: { src: string; alt: string };
}

const LABEL_SIDES: Record<LabelSide, string> = {
  t: "bottom-[15px] left-0 -translate-x-1/2",
  b: "top-[15px] left-0 -translate-x-1/2",
  l: "top-0 right-[15px] -translate-y-1/2",
  r: "top-0 left-[15px] -translate-y-1/2",
};

export function Itinerary({
  map,
  days,
}: {
  map: RouteMap;
  days: ItineraryDay[];
}) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]));
  const [stop, setStop] = useState(days[0].stop);
  const allOpen = open.size === days.length;

  const toggle = (index: number) => {
    setStop(days[index].stop);
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });
  };

  return (
    <>
      <Map map={map} activeStop={stop} />
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-muted">Open a day to see it on the map.</p>
        <button
          type="button"
          onClick={() => setOpen(new Set(allOpen ? [] : days.keys()))}
          className={chipClass}
        >
          {allOpen ? "Close all" : "Open all"}
        </button>
      </div>
      <ol className="mt-3">
        {days.map((day, index) => (
          <Day
            key={day.badge}
            day={day}
            open={open.has(index)}
            onToggle={() => toggle(index)}
          />
        ))}
      </ol>
    </>
  );
}

function Map({ map, activeStop }: { map: RouteMap; activeStop: number }) {
  return (
    <div
      role="img"
      aria-label={map.label}
      className="relative mt-7 aspect-[1000/520] overflow-hidden rounded-[28px] bg-[#e6f1fc] max-[700px]:-mx-2 max-[700px]:aspect-square"
    >
      <svg
        viewBox="0 0 1000 520"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        {map.river && (
          <path
            d={map.river}
            fill="none"
            stroke="#b9d9f7"
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {map.route && (
          <path
            d={map.route}
            fill="none"
            strokeWidth={3}
            strokeDasharray="2 11"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="stroke-brand"
          />
        )}
      </svg>
      {map.riverLabel && (
        <span
          style={{ left: map.riverLabel.left, top: map.riverLabel.top }}
          className="absolute -translate-1/2 font-serif text-[19px] whitespace-nowrap text-[#2a5a92] italic"
        >
          {map.riverLabel.name}
        </span>
      )}
      {map.pins.map((pin, index) => {
        const active = index === activeStop;
        return (
          <div
            key={pin.name}
            style={{ left: pin.left, top: pin.top }}
            className={`absolute size-0 ${active ? "z-2" : ""}`}
          >
            <span
              className={`absolute -top-2 -left-2 size-4 rounded-full border-3 border-white bg-brand shadow-[0_2px_8px_rgb(11_37_69/0.35)] transition-transform duration-300 motion-reduce:transition-none ${active ? "scale-140" : ""}`}
            />
            <b
              className={`absolute rounded-full px-3 py-[5px] text-[14px] font-semibold whitespace-nowrap shadow-[0_6px_16px_rgb(11_37_69/0.14)] transition-colors duration-250 max-[700px]:px-[9px] max-[700px]:py-[3px] max-[700px]:text-[12px] ${LABEL_SIDES[pin.side]} ${active ? "bg-ink text-white" : "bg-white"}`}
            >
              {pin.name}
            </b>
          </div>
        );
      })}
    </div>
  );
}

function Day({
  day,
  open,
  onToggle,
}: {
  day: ItineraryDay;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="relative pl-[78px] before:absolute before:inset-y-0 before:left-[25px] before:border-l-2 before:border-dashed before:border-[#a9c8ea] first:before:top-[34px] last:before:bottom-auto last:before:h-[34px] max-[700px]:pl-[66px]">
      <span
        aria-hidden
        className="absolute top-3.5 left-0 flex h-10 min-w-[52px] items-center justify-center rounded-full bg-ink px-[9px] text-[14px] font-bold whitespace-nowrap text-white"
      >
        {day.badge}
      </span>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-label={day.label}
          onClick={onToggle}
          className="flex min-h-[68px] w-full cursor-pointer items-center justify-between gap-5 py-2.5 text-left font-serif text-[clamp(25px,2.3vw,32px)] leading-[1.1] hover:text-brand"
        >
          <span>{day.title}</span>
          <span
            aria-hidden
            className="relative size-9 flex-none rounded-full bg-mist before:absolute before:top-[17px] before:left-[11px] before:h-0.5 before:w-3.5 before:bg-ink after:absolute after:top-[17px] after:left-[11px] after:h-0.5 after:w-3.5 after:rotate-90 after:bg-ink after:transition-transform after:duration-300 in-aria-expanded:after:rotate-0 motion-reduce:after:transition-none"
          />
        </button>
      </h3>
      {open && (
        <div className="pb-[30px]">
          <p className="max-w-[62ch]">{day.text}</p>
          {day.picture && (
            <Image
              src={day.picture.src}
              alt={day.picture.alt}
              width={1600}
              height={1067}
              sizes="(max-width: 1060px) 90vw, 660px"
              className="mt-5 mb-1 aspect-2/1 w-full rounded-[22px] bg-haze object-cover"
            />
          )}
          <div className="mt-3.5 flex flex-wrap gap-x-7 gap-y-1 text-[15px] text-muted">
            <span>
              <strong className="font-semibold text-ink">Meals:</strong>{" "}
              {day.meals}
            </span>
            {day.night && (
              <span>
                <strong className="font-semibold text-ink">Night:</strong>{" "}
                {day.night}
              </span>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
