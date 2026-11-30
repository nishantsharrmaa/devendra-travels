import Post from '@/models/Post';
import { slugify } from '@/lib/slug-utils';

export { slugify } from '@/lib/slug-utils';

export async function createUniqueSlug(value: string, excludeId?: string): Promise<string> {
  const base = slugify(value) || 'travel-guide';
  let candidate = base;
  let suffix = 2;

  while (await Post.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    candidate = `${base.slice(0, 74 - String(suffix).length - 1)}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}
