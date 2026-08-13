import { getImage, creditLine } from '@/data/images';

/**
 * A public-domain artefact with its licence attached.
 *
 * Renders nothing when the id is unknown rather than throwing — a missing
 * image should not take a page down, and the absence is visible in review.
 *
 * `loading="lazy"` and explicit dimensions are not optional here. This site
 * ships no JavaScript and no images anywhere else; one unsized photograph
 * would be the only thing on it capable of shifting layout.
 */
export function Artefact({ id }: { id: string }) {
  const image = getImage(id);
  if (!image) return null;

  return (
    <figure className="my-10">
      <img
        src={image.file}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className="w-full rounded-lg border border-border"
      />
      <figcaption className="mt-3 text-sm text-muted-foreground">
        {image.caption}{' '}
        <a
          href={image.sourceUrl}
          className="underline underline-offset-4"
          rel="noopener"
        >
          {creditLine(image)}
        </a>
        .
      </figcaption>
    </figure>
  );
}
