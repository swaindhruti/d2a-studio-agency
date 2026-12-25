const COUNT = 56;

/** The hero's gradient strips: a slice of the gradient each, slightly offset. */
export const strips = Array.from({ length: COUNT }, (_, i) => {
  const x = (i / (COUNT - 1)) * 100;
  const y = 50 + Math.sin(i * 1.7) * 20 + Math.sin(i * 0.37) * 8;
  const jitter = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);

  return {
    position: `${x.toFixed(3)}% ${y.toFixed(1)}%`,
    /** Seconds into the intro before the strip rises */
    riseAt: 0.15 + i * 0.014 + jitter * 0.12,
    waveDelay: `${(-i * 0.13).toFixed(2)}s`,
  };
});
