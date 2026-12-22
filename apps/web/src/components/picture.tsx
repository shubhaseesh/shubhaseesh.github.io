/** Screenshots are saved at 1280 x 800, so the space is reserved before they load. */
export function Picture({ src, alt }: { src: string; alt: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: a static export has no image server
    <img
      src={src}
      alt={alt}
      width={1280}
      height={800}
      loading="lazy"
      className="h-auto w-full rounded-md"
    />
  );
}
