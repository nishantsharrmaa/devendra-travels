import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlogPosts } from '@/lib/get-blog-posts';
import { slugify } from '@/lib/slug';

interface ArchiveProps {
  params: { slug: string };
}

async function getCategoryPosts(slug: string) {
  const posts = await getBlogPosts();
  return posts.filter((post) => slugify(post.category) === slug);
}

export async function generateMetadata({ params }: ArchiveProps): Promise<Metadata> {
  const posts = await getCategoryPosts(params.slug);
  const category = posts[0]?.category;
  return {
    title: category ? `${category} Travel Guides` : 'Travel Guide Category',
    description: category ? `Travel articles and practical trip advice in ${category} from Devendra Travels.` : 'Browse travel guides and trip advice from Devendra Travels.',
    alternates: { canonical: `/blog/category/${params.slug}` },
  };
}

export default async function BlogCategoryPage({ params }: ArchiveProps) {
  const posts = await getCategoryPosts(params.slug);
  if (!posts.length) notFound();
  const category = posts[0].category;
  return (
    <div className="min-h-screen bg-cream px-6 pb-20 pt-32">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-earth-600">
          <Link href="/" className="hover:text-saffron-700">Home</Link> / <Link href="/blog" className="hover:text-saffron-700">Blog</Link> / {category}
        </nav>
        <h1 className="text-4xl font-bold text-earth-900">{category} travel guides</h1>
        <p className="mt-3 max-w-2xl text-earth-600">Practical ideas and local advice to help plan your next journey.</p>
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
      </div>
    </div>
  );
}
