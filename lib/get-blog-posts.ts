import { cache } from 'react';
import dbConnect from '@/lib/mongodb';
import BlogPostModel from '@/lib/models/BlogPost';
import { getPublishedPosts } from '@/lib/posts';
import { BlogPost, blogPosts as defaultBlogPosts } from '@/lib/blog-data';

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  if (!process.env.MONGODB_URI) {
    return defaultBlogPosts;
  }

  try {
    await dbConnect();
    const now = new Date();
    const [storedPosts, editorPostResult] = await Promise.all([
      BlogPostModel.find({ published: true })
      .sort({ createdAt: -1 })
      .lean(),
      getPublishedPosts({ page: 1, limit: 1000 }),
    ]);
    const editorPosts = editorPostResult.posts;

    const managedPosts: BlogPost[] = editorPosts.map((post): BlogPost => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.metaDescription || post.excerpt,
      category: post.category,
      readTime: `${post.readingTimeMinutes} min read`,
      publishedAt: new Date(post.publishedAt ?? post.createdAt ?? now).toISOString(),
      updatedAt: new Date(post.updatedAt ?? post.publishedAt ?? now).toISOString(),
      author: { name: post.author.name, role: 'Travel Contributor' },
      ...(post.coverImage ? {
        image: post.coverImage.url,
        imageAlt: post.coverImage.alt,
      } : {}),
      keywords: post.tags,
      contentHtml: post.content,
      content: { intro: post.excerpt, sections: [], conclusion: '' },
      ...(post.seoTitle ? { seoTitle: post.seoTitle } : {}),
      ...(post.metaDescription ? { metaDescription: post.metaDescription } : {}),
      ...(post.canonicalUrl ? { canonicalUrl: post.canonicalUrl } : {}),
      noIndex: post.noIndex,
    }));

    const customPosts = storedPosts.map((post): BlogPost => {
      const createdAt = post.createdAt ?? new Date();
      const updatedAt = post.updatedAt ?? createdAt;

      return {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        category: post.category,
        readTime: post.readTime || '5 min read',
        publishedAt: new Date(createdAt).toISOString(),
        updatedAt: new Date(updatedAt).toISOString(),
        author: {
          name: post.authorName || 'Devendra Sharma',
          role: post.authorRole || 'Founder & Senior Tour Guide',
        },
        ...(post.image && post.image !== '/car-photo.jpg' ? { image: post.image } : {}),
        keywords: post.keywords || [],
        content: {
          intro: post.content.intro,
          sections: post.content.sections.map((section) => ({
            heading: section.heading || '',
            body: section.body || '',
            ...(section.tips?.length ? { tips: section.tips } : {}),
          })),
          conclusion: post.content.conclusion || '',
        },
      };
    });

    const storedSlugs = new Set([...customPosts, ...managedPosts].map((post) => post.slug));
    const managedSlugs = new Set(managedPosts.map((post) => post.slug));
    return [
      ...managedPosts,
      ...customPosts.filter((post) => !managedSlugs.has(post.slug)),
      ...defaultBlogPosts.filter((post) => !storedSlugs.has(post.slug)),
    ];
  } catch (error) {
    console.error('Unable to load published blog posts from MongoDB; using built-in articles.', error);
    return defaultBlogPosts;
  }
});
