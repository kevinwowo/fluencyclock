import { Link } from '@/core/i18n/navigation';
import { languagePageHref } from '@/data/language-page-links';

export function LanguagePageLink({
  code,
  name,
  className,
}: {
  code: string;
  name: string;
  className?: string;
}) {
  const href = languagePageHref(code);
  return href ? (
    <Link href={href} className={className}>
      {name}
    </Link>
  ) : (
    <span>{name}</span>
  );
}
