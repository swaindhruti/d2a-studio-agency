/**
 * The services sculpture: vertical bars that rearrange into a picture of each
 * service. Shapes use units where the picture is 180 wide and 100 tall, with
 * x = 0 in the middle, so they line up with the SVG drawings on top.
 */
export const UNITS = { width: 180, height: 100 } as const;
export const BAR_COUNT = 96;
/** Which service has the bars moving like a voice */
export const VOICE = 3;

/** Thickness, in pixels, of the line that unused bars form */
const LINE = 2;

type Span = readonly [top: number, bottom: number];
type Bar = { x: number; i: number; width: number };
type Shape = {
  /** Height of the line running through the picture */
  line: number;
  /** The part of the picture this bar fills, or null to join the line */
  span: (bar: Bar) => Span | null;
};

const within = (x: number, center: number, halfWidth: number) =>
  Math.abs(x - center) < halfWidth;

/** In the same order as the services in content/site.ts */
const shapes: Shape[] = [
  // Web apps: a browser window
  { line: 50, span: ({ x }) => (within(x, 0, 80) ? [3, 97] : null) },
  // Mobile apps: a phone
  { line: 50, span: ({ x }) => (within(x, 0, 26) ? [0, 100] : null) },
  // Backends: a server rack (the drawing cuts it into three)
  { line: 50, span: ({ x }) => (within(x, 0, 58) ? [2, 98] : null) },
  // AI agents: a voice
  {
    line: 50,
    span: ({ x, i }) => {
      if (!within(x, 0, 86)) return null;
      const envelope = Math.exp(-((x / 52) ** 2));
      const wobble =
        Math.abs(Math.sin(i * 1.9) + 0.5 * Math.sin(i * 0.7)) / 1.5;
      const reach = 1.5 + 47 * envelope * (0.3 + 0.7 * wobble);
      return [50 - reach, 50 + reach];
    },
  },
  // Dashboards: a rising bar chart
  {
    line: 98,
    span: ({ i, width }) => {
      const perColumn = Math.max(3, Math.round(20 / width));
      const gap = Math.max(1, Math.round(perColumn * 0.28));
      const columns = Math.max(2, Math.floor(160 / (perColumn * width)));
      const first = Math.round((BAR_COUNT - columns * perColumn + gap) / 2);
      const column = Math.floor((i - first) / perColumn);
      const inGap = (i - first) % perColumn >= perColumn - gap;
      if (i < first || column >= columns || inGap) return null;
      const height =
        20 + 52 * (column / (columns - 1)) + 8 * Math.sin(column * 2.1);
      return [98 - height, 98];
    },
  },
  // Automations: three steps joined by the line
  {
    line: 50,
    span: ({ x }) => {
      if (within(x, 0, 19)) return [16, 84];
      return within(x, -62, 16) || within(x, 62, 16) ? [27, 73] : null;
    },
  },
];

/** Where each bar goes for a service, as transforms on a full-height bar. */
export function layoutBars(
  index: number,
  stageWidth: number,
  stageHeight: number,
  { flat = false } = {},
) {
  const { line, span } = shapes[index];
  // Matches how the SVG drawing fits itself into the stage
  const unit = Math.min(stageWidth / UNITS.width, stageHeight / UNITS.height);
  const top = (stageHeight - UNITS.height * unit) / 2;
  const barWidth = stageWidth / BAR_COUNT;

  return Array.from({ length: BAR_COUNT }, (_, i) => {
    const x = ((i + 0.5) * barWidth - stageWidth / 2) / unit;
    const filled = flat ? null : span({ x, i, width: barWidth / unit });
    if (!filled) {
      return { y: top + line * unit - LINE / 2, scaleY: LINE / stageHeight };
    }
    return {
      y: top + filled[0] * unit,
      scaleY: ((filled[1] - filled[0]) * unit) / stageHeight,
    };
  });
}
