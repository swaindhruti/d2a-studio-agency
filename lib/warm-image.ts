import { getImageProps, type ImageProps } from "next/image";

// Holding on to the images keeps them ready until the visitor clicks through.
const warmed = new Map<string, HTMLImageElement>();

/**
 * Loads a picture of the next page before the visitor goes there. Pass the
 * same size props as its <Image>, or the browser fetches a different file.
 */
export function warmImage(props: Omit<ImageProps, "alt"> & { src: string }) {
  if (warmed.has(props.src)) return;
  const { sizes, srcSet, src } = getImageProps({ ...props, alt: "" }).props;
  const image = new Image();
  warmed.set(props.src, image);
  image.sizes = sizes ?? "";
  image.srcset = srcSet ?? "";
  image.src = src;
  // If this fails, the next page simply loads the picture itself.
  image.decode().catch(() => warmed.delete(props.src));
}
