/**
 * Search-parameter parsing that round-trips native HTML forms.
 *
 * The default serialiser JSON-encodes arrays, so a form with two checkboxes
 * of the same name submits `?known=es&known=fr` and the router immediately
 * 307s to `?known=%5B%22es%22%2C%22fr%22%5D`. That works and costs a redirect
 * on the site's primary interaction — the calculator's "languages you already
 * speak" is a checkbox group, so two boxes ticked is the ordinary case, not an
 * edge one. It also produces a shared URL nobody can read.
 *
 * Every form on this site is a plain GET form by design (no JavaScript), so
 * the serialiser should speak the encoding those forms actually emit:
 * repeated keys, not JSON.
 *
 * Scalars keep JSON semantics so numbers and booleans survive the round trip,
 * and a JSON-encoded array is still accepted on the way in — links produced
 * before this existed continue to resolve.
 */

export type SearchValue = string | number | boolean | string[] | unknown;

/** `?a=1&b=x&b=y` → `{ a: 1, b: ['x', 'y'] }` */
export function parseSearch(searchStr: string): Record<string, unknown> {
  const params = new URLSearchParams(
    searchStr.startsWith('?') ? searchStr.slice(1) : searchStr
  );
  const out: Record<string, unknown> = {};

  for (const key of new Set(params.keys())) {
    const values = params.getAll(key);
    if (values.length > 1) {
      out[key] = values;
      continue;
    }
    out[key] = coerce(values[0]);
  }
  return out;
}

/**
 * A lone value keeps JSON semantics — `?n=3` should arrive as a number, and a
 * route that encoded an array or object before this module existed should
 * still parse. Anything that is not valid JSON stays the string it was, which
 * is the common case and must never throw.
 */
function coerce(value: string): unknown {
  if (value === '') return '';
  const first = value[0];
  const looksStructured =
    first === '[' || first === '{' || first === '"' ||
    first === '-' || (first >= '0' && first <= '9') ||
    value === 'true' || value === 'false' || value === 'null';
  if (!looksStructured) return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/** `{ a: 1, b: ['x', 'y'] }` → `?a=1&b=x&b=y` */
export function stringifySearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(search)) {
    if (value === undefined) continue;

    if (Array.isArray(value)) {
      // Repeated keys, so a link this produces can be pasted back into a form
      // and submitted unchanged.
      for (const item of value) params.append(key, String(item));
      continue;
    }
    if (typeof value === 'string') {
      params.append(key, value);
      continue;
    }
    if (value === null || typeof value === 'object') {
      params.append(key, JSON.stringify(value));
      continue;
    }
    params.append(key, String(value));
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}
