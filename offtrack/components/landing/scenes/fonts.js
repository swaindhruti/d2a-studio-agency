// Canvas text can't read CSS variables, so resolve the next/font families once.
// These modules are only ever imported in the browser.
const family = (name, fallback) => {
  const list = getComputedStyle(document.documentElement).getPropertyValue(name);
  return list.split(',')[0].trim() || fallback;
};

export const SERIF = family('--font-instrument-serif', 'serif');
export const SANS = family('--font-bricolage-grotesque', 'sans-serif');
