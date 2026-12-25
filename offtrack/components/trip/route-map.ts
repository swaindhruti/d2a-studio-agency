import { RIVERS, type LabelSide, type Trip } from "@/lib/trips";

const WIDTH = 1000;
const HEIGHT = 520;
// Leaves room for the labels around the outermost stops.
const PADDING_X = 190;
const PADDING_Y = 100;

interface Point {
  x: number;
  y: number;
}

export interface RouteMap {
  label: string;
  /** Dashed line between stops, for trips that travel. */
  route?: string;
  /** River outline, for trips that stay in one city. */
  river?: string;
  riverLabel?: { name: string; left: string; top: string };
  pins: { name: string; side: LabelSide; left: string; top: string }[];
}

/** Fits real coordinates to the map panel, scaled so every stop is visible. */
function projector(stops: Trip["stops"]) {
  const meanLatitude =
    stops.reduce((sum, stop) => sum + stop[2], 0) / stops.length;
  const squeeze = Math.cos((meanLatitude * Math.PI) / 180);
  const xs = stops.map((stop) => stop[1] * squeeze);
  const ys = stops.map((stop) => -stop[2]);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    (WIDTH - 2 * PADDING_X) / Math.max(1e-6, maxX - minX),
    (HEIGHT - 2 * PADDING_Y) / Math.max(1e-6, maxY - minY),
  );
  const offsetX = (WIDTH - (maxX - minX) * scale) / 2;
  const offsetY = (HEIGHT - (maxY - minY) * scale) / 2;
  return (longitude: number, latitude: number): Point => ({
    x: offsetX + (longitude * squeeze - minX) * scale,
    y: offsetY + (-latitude - minY) * scale,
  });
}

function smoothPath(points: Point[]) {
  const tension = 0.15;
  let path = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const before = points[Math.max(0, i - 1)];
    const from = points[i];
    const to = points[i + 1];
    const after = points[Math.min(points.length - 1, i + 2)];
    path += ` C${[
      from.x + (to.x - before.x) * tension,
      from.y + (to.y - before.y) * tension,
      to.x - (after.x - from.x) * tension,
      to.y - (after.y - from.y) * tension,
      to.x,
      to.y,
    ]
      .map((n) => n.toFixed(1))
      .join(" ")}`;
  }
  return path;
}

function position({ x, y }: Point) {
  return {
    left: `${((x / WIDTH) * 100).toFixed(2)}%`,
    top: `${((y / HEIGHT) * 100).toFixed(2)}%`,
  };
}

/** Side labels near the panel's edge would be cut off, so they move on top. */
function labelSide(side: LabelSide, { x }: Point): LabelSide {
  if (side === "r" && x > 760) return "t";
  if (side === "l" && x < 240) return "t";
  return side;
}

export function buildRouteMap(trip: Trip): RouteMap {
  const project = projector(trip.stops);
  const points = trip.stops.map((stop) => project(stop[1], stop[2]));
  const names = trip.stops.map((stop) => stop[0]).join(", ");
  const pins = trip.stops.map(([name, , , side], index) => ({
    name,
    side: labelSide(side, points[index]),
    ...position(points[index]),
  }));

  const river = trip.river && RIVERS[trip.river];
  if (!river) {
    return {
      label: `Map of the route: ${names}`,
      route: smoothPath(points),
      pins,
    };
  }

  const at = project(...(trip.riverAt ?? river.at));
  const labelFits = at.x > 60 && at.x < 940 && at.y > 30 && at.y < 490;
  return {
    label: `Map of the places: ${names}`,
    river: smoothPath(river.line.map((point) => project(...point))),
    riverLabel: labelFits ? { name: river.name, ...position(at) } : undefined,
    pins,
  };
}
