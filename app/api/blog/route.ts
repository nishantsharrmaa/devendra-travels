import { NextResponse } from 'next/server';
import { getBlogPosts } from '@/lib/get-blog-posts';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const posts = await getBlogPosts();
    return NextResponse.json({ success: true, posts });
  } catch (error) {
    console.error('Error loading blog posts:', error);
    return NextResponse.json({ success: false, error: 'Unable to load blog posts.' }, { status: 500 });
  }
}
