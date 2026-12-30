type Palette = {
  /** The screen's colours, from left to right */
  body: readonly [string, string, string];
  /** The light on the strips that rise ahead of it */
  glow: readonly [string, string, string];
};

/**
 * One palette per question. Cream text sits on the body colours, so they stay
 * deep enough to read on (at least 4.5:1).
 */
const PALETTES: readonly Palette[] = [
  // Violet, magenta, ember
  {
    body: ["#4a2bb0", "#a02374", "#b03a1c"],
    glow: ["#f08cc0", "#ff9a6b", "#ffd27a"],
  },
  // Teal, blue, violet
  {
    body: ["#0b6462", "#1f55b5", "#6a30b0"],
    glow: ["#a5efc4", "#8fdcff", "#f3a6e0"],
  },
  // Plum, red, amber
  {
    body: ["#7a2482", "#b02a45", "#94500c"],
    glow: ["#ff9ec4", "#ffb27a", "#ffe08a"],
  },
  // Blue, violet, rose
  {
    body: ["#1a58a8", "#5636b8", "#a8286a"],
    glow: ["#8fe3f0", "#d3a8ff", "#ffae8f"],
  },
  // Green, teal, indigo
  {
    body: ["#2c6636", "#0c6272", "#4338b0"],
    glow: ["#f0e58a", "#96efc8", "#a9c4ff"],
  },
  // Ember, magenta, indigo
  {
    body: ["#ac3f16", "#a6246c", "#4530b0"],
    glow: ["#ffd27a", "#ff9e9e", "#c4a8ff"],
  },
  // Indigo, teal, green
  {
    body: ["#3d3ab4", "#0d6078", "#3a6428"],
    glow: ["#b9b0ff", "#8feee0", "#f4ea86"],
  },
  // Rose, violet, teal
  {
    body: ["#a82a52", "#6a30a8", "#0c6070"],
    glow: ["#ffc08a", "#f0a4e4", "#9af0d0"],
  },
];

/** The colours of a question as CSS variables, for faq.css */
export function faqColors(question: number): Record<string, string> {
  const { body, glow } = PALETTES[question % PALETTES.length];
  return {
    "--b1": body[0],
    "--b2": body[1],
    "--b3": body[2],
    "--g1": glow[0],
    "--g2": glow[1],
    "--g3": glow[2],
  };
}
