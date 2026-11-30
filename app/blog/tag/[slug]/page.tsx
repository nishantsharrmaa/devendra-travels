import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getBlogPosts } from '@/lib/get-blog-posts';
import { slugify } from '@/lib/slug';

interface TagArchiveProps {
  params: { slug: string };
}

async function getTagPosts(slug: string) {
  const posts = await getBlogPosts();
  return posts.filter((post) => post.keywords.some((tag) => slugify(tag) === slug));
}

export async function generateMetadata({ params }: TagArchiveProps): Promise<Metadata> {
  const posts = await getTagPosts(params.slug);
  const tag = posts[0]?.keywords.find((item) => slugify(item) === params.slug);
  return {
    title: tag ? `${tag} Travel Guides` : 'Travel Guide Tag',
    description: tag ? `Travel articles tagged ${tag} from Devendra Travels.` : 'Browse travel guides from Devendra Travels.',
    robots: posts.length < 3 ? { index: false, follow: true } : undefined,
    alternates: { canonical: `/blog/tag/${params.slug}` },
  };
}

export default async function BlogTagPage({ params }: TagArchiveProps) {
  const posts = await getTagPosts(params.slug);
  const tag = posts[0]?.keywords.find((item) => slugify(item) === params.slug);
  return (
    <div className="min-h-screen bg-cream px-6 pb-20 pt-32">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-earth-600">
          <Link href="/" className="hover:text-saffron-700">Home</Link> / <Link href="/blog" className="hover:text-saffron-700">Blog</Link> / {tag || params.slug}
        </nav>
        <h1 className="text-4xl font-bold text-earth-900">Travel guides: {tag || params.slug}</h1>
        {posts.length ? (
          <div className="mt-8 grid gap-7 md:grid-cols-3">
            {posts.map((post) => (
              <article key={post.slug} className="overflow-hidden rounded-2xl border border-earth-100 bg-white shadow-sm">
                {post.image && <Image src={post.image} alt={post.imageAlt || post.title} width={900} height={500} unoptimized className="h-48 w-full object-cover" />}
                <div className="p-5">
                  <h2 className="text-xl font-bold text-earth-900"><Link href={`/blog/${post.slug}`} className="hover:text-saffron-700">{post.title}</Link></h2>
                  <p className="mt-2 line-clamp-3 text-sm text-earth-600">{post.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="mt-6 text-earth-600">No posts are available for this tag yet.</p>}
      </div>
    </div>
  );
}
