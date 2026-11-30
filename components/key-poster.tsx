export function KeyPoster({
  src,
  mobileSrc,
  alt,
  className = "",
  priority = false,
  fill = false,
}: {
  src: string;
  mobileSrc: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  /** Cover the nearest relative parent. Otherwise the landscape frame is full width. */
  fill?: boolean;
}) {
  const frame = fill ? "absolute inset-0 h-full w-full object-cover object-center" : "h-auto w-full object-cover object-center";
  return (
    <picture className={fill ? "absolute inset-0 block" : "block w-full"}>
      {mobileSrc ? <source media="(max-width: 767px)" srcSet={mobileSrc} /> : null}
      <img
        src={src}
        alt={alt}
        width={fill ? undefined : 3200}
        height={fill ? undefined : 1440}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`${frame} ${className}`}
      />
    </picture>
  );
}
