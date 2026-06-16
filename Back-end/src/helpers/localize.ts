// src/helpers/localize.ts
/** Helper to extract language‑specific fields from a document.
 *  It walks the object recursively and, for any property that is an object
 *  with keys `vi` and `en`, returns the value for the requested language.
 *  If the structure does not match, the original value is returned.
 */
export function localize<T>(doc: T, lang: 'vi' | 'en'): T {
  const isObject = (val: any) => val && typeof val === 'object' && !Array.isArray(val);

  const walk = (obj: any): any => {
    if (Array.isArray(obj)) {
      return obj.map(item => walk(item));
    }
    if (!isObject(obj)) return obj;
    // Detect a localized field { vi: ..., en: ... }
    if ('vi' in obj && 'en' in obj) {
      return (obj as any)[lang] ?? (obj as any).vi;
    }
    // Otherwise recurse through each property
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = walk(value);
    }
    return result;
  };

  return walk(doc) as T;
}

export default localize;
