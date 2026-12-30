type IconProps = { size: number };

/** Icon sizes are design pixels, scaled with the text around them. */
const rem = (size: number) => `${size / 16}rem`;

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const solid = {
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
} as const;

export function PhoneIcon({ size }: IconProps) {
  return (
    <svg width={rem(size)} height={rem(size)} {...stroke}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}

export function PointerIcon({ size }: IconProps) {
  return (
    <svg width={rem(size)} height={rem(size)} {...solid}>
      <path d="M4.4 3.2a.8.8 0 0 1 1-.9l15 6.1a.8.8 0 0 1-.1 1.5l-6 1.6a2 2 0 0 0-1.4 1.4l-1.6 6a.8.8 0 0 1-1.5.1z" />
    </svg>
  );
}
