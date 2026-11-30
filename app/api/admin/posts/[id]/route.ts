import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import Post, { PostStatus } from '@/models/Post';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';
import { createUniqueSlug } from '@/lib/slug';
import { sanitizePostHtml } from '@/lib/sanitize';

interface RouteContext {
  params: { id: string };
}

const coverImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().trim().min(1).max(200),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const postUpdateSchema = z.object({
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

function errorResponse(error: unknown) {
  if (error instanceof AuthorizationError) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }
  console.error('Blog post API error:', error);
  return NextResponse.json({ success: false, error: 'Unable to process blog post request.' }, { status: 500 });
}

function validId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

async function findEditablePost(id: string, userId: string, role: string) {
  const post = await Post.findById(id);
  if (!post) {
    return { post: null, response: NextResponse.json({ success: false, error: 'Post not found.' }, { status: 404 }) };
  }
  if (role !== 'admin' && post.author.id !== userId) {
    return { post: null, response: NextResponse.json({ success: false, error: 'You can only edit your own posts.' }, { status: 403 }) };
  }
  return { post, response: null };
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const user = await requireRole();
    if (!validId(params.id)) {
      return NextResponse.json({ success: false, error: 'Invalid post ID.' }, { status: 400 });
    }
    await dbConnect();
    const { post, response } = await findEditablePost(params.id, user.userId, user.role);
    return response ?? NextResponse.json({ success: true, post });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const user = await requireRole();
    if (!validId(params.id)) {
      return NextResponse.json({ success: false, error: 'Invalid post ID.' }, { status: 400 });
    }
    const parsed = postUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Please check the post fields and try again.', details: parsed.error.flatten() }, { status: 400 });
    }
    const input = parsed.data;
    const publishedAt = input.publishedAt ? new Date(input.publishedAt) : undefined;
    if (input.status === 'scheduled' && (!publishedAt || publishedAt <= new Date())) {
      return NextResponse.json({ success: false, error: 'Choose a future date and time to schedule this post.' }, { status: 400 });
    }
    await dbConnect();
    const { post, response } = await findEditablePost(params.id, user.userId, user.role);
    if (response || !post) {
      return response;
    }
    const oldSlug = post.slug;
    post.title = input.title;
    post.slug = await createUniqueSlug(input.slug || input.title, post.id);
    post.excerpt = input.excerpt;
    post.content = sanitizePostHtml(input.content);
    post.coverImage = input.coverImage;
    post.category = input.category;
    post.tags = input.tags;
    post.status = input.status;
    post.publishedAt = input.status === 'published' ? (publishedAt ?? post.publishedAt ?? new Date()) : publishedAt;
    post.seoTitle = input.seoTitle;
    post.metaDescription = input.metaDescription;
    post.focusKeyword = input.focusKeyword;
    post.canonicalUrl = input.canonicalUrl || undefined;
    post.noIndex = input.noIndex;
    await post.save();
    revalidatePath('/blog');
    revalidatePath(`/blog/${oldSlug}`);
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ success: true, post });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    await requireRole('admin');
    if (!validId(params.id)) {
      return NextResponse.json({ success: false, error: 'Invalid post ID.' }, { status: 400 });
    }
    await dbConnect();
    const post = await Post.findByIdAndDelete(params.id);
    if (!post) {
      return NextResponse.json({ success: false, error: 'Post not found.' }, { status: 404 });
    }
    revalidatePath('/blog');
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
