type ImageName = "wide" | "tall" | "home" | "detail" | "phone";

/** Widths of the AVIF files in /public/work/<slug>, e.g. home-1400.avif */
const WIDTHS: Record<ImageName, number[]> = {
  wide: [1600, 3000],
  tall: [1200],
  home: [1400, 2800],
  detail: [1000, 2000],
  phone: [900],
};

/** Below this shape, the title sits on tall.* instead of wide.* */
export const TALL_SCREEN = "(max-aspect-ratio: 1/1)";

export const avifSet = (slug: string, name: ImageName) =>
  WIDTHS[name]
    .map((width) => `/work/${slug}/${name}-${width}.avif ${width}w`)
    .join(", ");

/** For browsers without AVIF */
export const webp = (slug: string, name: ImageName) =>
  `/work/${slug}/${name}.webp`;

/** 1200x630, for link previews */
export const shareImage = (slug: string) => `/work/${slug}/share.jpg`;

/** Give up waiting for a slow image, and show the project's colours instead */
const PATIENCE = 1500;
const loading = new Map<string, Promise<void>>();

/**
 * Loads and decodes the image behind a project's title, so it can be shown
 * without a stutter. Resolves when it's ready, or when it takes too long.
 */
export function loadCover(slug: string): Promise<void> {
  const known = loading.get(slug);
  if (known) return known;

  // The same sources as CaseMedia, so the browser picks the same file
  const picture = document.createElement("picture");
  const source = (name: ImageName, media?: string) => {
    const el = document.createElement("source");
    el.type = "image/avif";
    el.srcset = avifSet(slug, name);
    el.sizes = "100vw";
    if (media) el.media = media;
    return el;
  };
  const img = document.createElement("img");
  picture.append(source("tall", TALL_SCREEN), source("wide"), img);
  img.src = webp(slug, "wide");

  const ready = Promise.race([
    // Keeping `img` in here also keeps the decoded picture in memory
    img.decode().catch(() => void img),
    new Promise<void>((resolve) => setTimeout(resolve, PATIENCE)),
  ]);
  loading.set(slug, ready);
  return ready;
}
