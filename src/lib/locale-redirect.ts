import { TRANSLATED_PATHS } from './urls';

/**
 * Do not serve English articles under /zh. Until a real translation exists,
 * send that URL to the English original so crawlers and readers see one copy.
 */
export function untranslatedLocaleRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/zh/')) return null;

  const sourcePath = url.pathname.slice(3) || '/';
  if (TRANSLATED_PATHS.has(sourcePath)) return null;

  url.pathname = sourcePath;
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString() },
  });
}
