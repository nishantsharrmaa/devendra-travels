import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import Post, { PostStatus } from '@/models/Post';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';
import { createUniqueSlug } from '@/lib/slug';
import { sanitizePostHtml } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

const coverImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().trim().min(1).max(200),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const postSchema = z.object({
  title: z.string().trim().min(1).max(120),
  slug: z.string().trim().max(100).optional(),
  excerpt: z.string().trim().max(320).default(''),
  content: z.string().max(500000),
  coverImage: coverImageSchema.optional(),
  category: z.string().trim().max(80).default('Travel Guide'),
  tags: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
  status: z.enum(['draft', 'scheduled', 'published']),
  publishedAt: z.string().datetime().optional(),
  seoTitle: z.string().trim().max(60).optional(),
  metaDescription: z.string().trim().max(160).optional(),
  focusKeyword: z.string().trim().max(100).optional(),
  canonicalUrl: z.string().url().optional().or(z.literal('')),
  noIndex: z.boolean().default(false),
});

function responseError(error: unknown) {
  if (error instanceof AuthorizationError) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }
  console.error('Blog post API error:', error);
  return NextResponse.json({ success: false, error: 'Unable to process blog post request.' }, { status: 500 });
}

function isPublishedStatus(status: PostStatus, publishedAt?: Date): boolean {
  return (status === 'published' || status === 'scheduled') &&
    Boolean(publishedAt && publishedAt <= new Date());
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole();
    await dbConnect();
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = 20;
    const filters: Record<string, unknown> = user.role === 'admin'
      ? {}
      : { 'author.id': user.userId };
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search')?.trim();
    if (status && ['draft', 'scheduled', 'published'].includes(status)) {
      filters.status = status;
    }
    if (category) {
      filters.category = category;
    }
    if (search) {
      filters.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }
    const [posts, total] = await Promise.all([
      Post.find(filters).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(filters),
    ]);
    return NextResponse.json({
      success: true,
      posts,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    return responseError(error);
  }
}

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const user = await requireRole();
    const parsed = postSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Please check the post fields and try again.', details: parsed.error.flatten() }, { status: 400 });
    }
    const input = parsed.data;
    const publishedAt = input.publishedAt ? new Date(input.publishedAt) : undefined;
    if (input.status === 'scheduled' && (!publishedAt || publishedAt <= new Date())) {
      return NextResponse.json({ success: false, error: 'Choose a future date and time to schedule this post.' }, { status: 400 });
    }
    await dbConnect();
    const slug = await createUniqueSlug(input.slug || input.title);
    const post = await Post.create({
      ...input,
      slug,
      content: sanitizePostHtml(input.content),
      publishedAt: input.status === 'published' ? (publishedAt ?? new Date()) : publishedAt,
      author: { id: user.userId, name: user.name },
    });
    if (isPublishedStatus(post.status, post.publishedAt)) {
      revalidatePath('/blog');
      revalidatePath(`/blog/${post.slug}`);
      revalidatePath('/sitemap.xml');
    }
    return NextResponse.json({ success: true, post }, { status: 201 });
  } catch (error) {
    return responseError(error);
  }
}
