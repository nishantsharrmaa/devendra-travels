import dbConnect from '@/lib/mongodb';
import Post from '@/models/Post';

export interface PublishedPostQuery {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
}

function publishedFilter() {
  const now = new Date();
  return {
    $or: [
      { status: 'published' as const, publishedAt: { $lte: now } },
      { status: 'scheduled' as const, publishedAt: { $lte: now } },
    ],
  };
}

export async function getPublishedPosts({ page = 1, limit = 10, category, tag }: PublishedPostQuery = {}) {
  await dbConnect();
  const filter: Record<string, unknown> = publishedFilter();
  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  const currentPage = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
  const pageSize = Number.isFinite(limit) ? Math.max(1, Math.min(1000, Math.floor(limit))) : 10;
  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ publishedAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    Post.countDocuments(filter),
  ]);
  return { posts, total, page: currentPage, limit: pageSize, pages: Math.ceil(total / pageSize) };
}

export async function getPostBySlug(slug: string) {
  await dbConnect();
  return Post.findOne({ ...publishedFilter(), slug }).lean();
}

export async function getRelatedPosts(slug: string, category: string, tags: string[] = [], limit = 3) {
  await dbConnect();
  const resultLimit = Number.isFinite(limit) ? Math.max(1, Math.min(10, Math.floor(limit))) : 3;
  const relatedFilter = {
    $and: [
      publishedFilter(),
      { slug: { $ne: slug } },
      {
        $or: [
          { category },
          ...(tags.length ? [{ tags: { $in: tags } }] : []),
        ],
      },
    ],
  };
  return Post.find(relatedFilter)
    .sort({ publishedAt: -1 })
    .limit(resultLimit)
    .lean();
}

export async function getAllPublishedSlugs(): Promise<string[]> {
  await dbConnect();
  const posts = await Post.find(publishedFilter()).select('slug').lean();
  return posts.map((post) => post.slug);
}

export async function getCategories(): Promise<string[]> {
  await dbConnect();
  return Post.distinct('category', publishedFilter());
}
