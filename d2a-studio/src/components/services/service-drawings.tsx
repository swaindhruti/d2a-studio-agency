import { UNITS } from "@/lib/service-shapes";

const cream = "#FBF7F2";
/** The panel's own colour, to cut gaps into a picture (services.css) */
const panel = "var(--base)";

function WebApp() {
  return (
    <g fill={cream}>
      <circle cx={-68} cy={13} r={1.7} />
      <circle cx={-62} cy={13} r={1.7} />
      <circle cx={-56} cy={13} r={1.7} />
      <rect x={-38} y={9.5} width={76} height={7} rx={3.5} opacity={0.35} />
      <rect x={-68} y={32} width={62} height={9} rx={1.5} />
      <rect x={-68} y={45} width={44} height={9} rx={1.5} />
      <rect x={-68} y={60} width={52} height={2.4} rx={1.2} opacity={0.55} />
      <rect x={-68} y={65} width={40} height={2.4} rx={1.2} opacity={0.55} />
      <rect x={-68} y={75} width={24} height={10} rx={2} />
      <rect x={10} y={30} width={58} height={55} rx={3} opacity={0.24} />
    </g>
  );
}

function MobileApp() {
  return (
    <g fill={cream}>
      <rect x={-6} y={5.5} width={12} height={3.2} rx={1.6} opacity={0.8} />
      <rect x={-17} y={17} width={34} height={22} rx={3} opacity={0.28} />
      {[50, 61, 72].map((y) => (
        <g key={y}>
          <circle cx={-13.5} cy={y} r={3.2} opacity={0.85} />
          <rect x={-7} y={y - 2.8} width={22} height={2.2} rx={1.1} />
          <rect x={-7} y={y + 1} width={14} height={2} rx={1} opacity={0.55} />
        </g>
      ))}
      <rect x={-17} y={83} width={34} height={8.5} rx={2.4} />
    </g>
  );
}

function Backend() {
  return (
    <g>
      <rect x={-57.5} y={32} width={115} height={4} fill={panel} />
      <rect x={-57.5} y={64} width={115} height={4} fill={panel} />
      {[17, 50, 83].map((y) => (
        <g key={y} fill={cream}>
          <circle cx={-44} cy={y} r={2} />
          <circle cx={-36.5} cy={y} r={2} opacity={0.6} />
          <circle cx={-29} cy={y} r={2} opacity={0.35} />
          {[0, 7, 14, 21, 28, 35, 42].map((x) => (
            <rect
              key={x}
              x={x}
              y={y - 6}
              width={2}
              height={12}
              rx={1}
              opacity={0.6}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

function Dashboard() {
  return (
    <g>
      <path
        d="M-74 64 C-58 52 -50 50 -38 53 S-14 48 0 38 S24 34 38 30 S58 16 70 9"
        fill="none"
        stroke={cream}
        strokeWidth={1.1}
        strokeLinecap="round"
      />
      <circle cx={70} cy={9} r={2.6} fill={cream} />
    </g>
  );
}

function Automation() {
  const icon = {
    fill: "none",
    stroke: cream,
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <g>
      {/* A lightning bolt starts it, the loop does the work, the tick ends it */}
      <path {...icon} d="M-61 40 L-67 52 H-57 L-63 61" />
      <path {...icon} d="M8 44 A10 10 0 1 0 10 51 M8.6 37.5 V44.4 H1.8" />
      <path {...icon} d="M55 51 L60 56 L70 44" />
      <circle className="sv-pulse" cy={50} r={2.2} fill={cream} />
    </g>
  );
}

/** In the same order as the services in content/site.ts */
const drawings = [WebApp, MobileApp, Backend, null, Dashboard, Automation];

/** Line drawing that turns a service's bars into a picture. */
export function ServiceDrawing({ index }: { index: number }) {
  const Drawing = drawings[index];
  if (!Drawing) return null;

  return (
    <svg
      className="sv-drawing"
      viewBox={`${-UNITS.width / 2} 0 ${UNITS.width} ${UNITS.height}`}
      aria-hidden="true"
    >
      <Drawing />
    </svg>
  );
}
