import { listSources } from '@/data/sources';

/**
 * The sources block.
 *
 * Outbound links, deliberately followed. Most affiliate sites `nofollow`
 * everything on reflex; citing an authority and then telling Google not to
 * count the link is the behaviour of a site that does not want to be
 * associated with what it cites. We do.
 *
 * `supports` is shown rather than hidden. A bare link list is decoration —
 * saying which claim each source backs is the part a reader can check.
 */
export function Sources({
  ids,
  heading = 'Sources',
  intro,
}: {
  ids: string[];
  heading?: string;
  intro?: string;
}) {
  const sources = listSources(ids);
  if (!sources.length) return null;

  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="font-serif text-xl">{heading}</h2>
      {intro && <p className="mt-2 text-sm text-muted-foreground">{intro}</p>}
      <ol className="mt-5 space-y-4 text-sm">
        {sources.map((s) => (
          <li key={s.id}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener"
              className="font-medium underline underline-offset-4"
            >
              {s.title}
            </a>
            <span className="text-muted-foreground"> — {s.publisher}</span>
            <p className="mt-1 text-muted-foreground">{s.supports}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
