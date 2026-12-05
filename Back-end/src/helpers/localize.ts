// src/helpers/localize.ts
/** Helper to extract language‑specific fields from a document.
 *  It walks the object recursively and, for any property that is an object
 *  with keys `vi` and `en`, returns the value for the requested language.
 *  Non-plain objects (ObjectId, Date, Buffer...) are returned untouched so
 *  they still serialize correctly (ObjectId → hex string, Date → ISO string).
 */
const isPlainObject = (val: unknown): val is Record<string, unknown> => {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
};

export function localize<T>(doc: T, lang: 'vi' | 'en'): T {
  const walk = (obj: any): any => {
    if (Array.isArray(obj)) return obj.map(walk);
    if (!isPlainObject(obj)) return obj;
    // Detect a localized field { vi: ..., en: ... }
    if ('vi' in obj && 'en' in obj) {
      return (obj as any)[lang] || (obj as any).vi;
    }
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = walk(value);
    }
    return result;
  };

  return walk(doc) as T;
}

export default localize;
