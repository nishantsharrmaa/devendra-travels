'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExtension from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { useRouter } from 'next/navigation';
import { slugify } from '@/lib/slug-utils';
import type { CoverImage, PostStatus } from '@/models/Post';

interface EditablePost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: CoverImage;
  category: string;
  tags: string[];
  status: PostStatus;
  publishedAt?: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  noIndex: boolean;
}

interface PostFormProps {
  post?: EditablePost;
  authorName: string;
}

function toKolkataInput(date?: string): string {
  if (!date) return '';
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(date)).replace(' ', 'T');
}

export default function PostForm({ post, authorName }: PostFormProps) {
  const router = useRouter();
  const imageInput = useRef<HTMLInputElement>(null);
  const uploadType = useRef<'cover' | 'inline'>('cover');
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [coverImage, setCoverImage] = useState<CoverImage | undefined>(post?.coverImage);
  const [coverAlt, setCoverAlt] = useState(post?.coverImage?.alt ?? '');
  const [category, setCategory] = useState(post?.category ?? '');
  const [tags, setTags] = useState(post?.tags.join(', ') ?? '');
  const [status, setStatus] = useState<PostStatus>(post?.status ?? 'draft');
  const [scheduledAt, setScheduledAt] = useState(toKolkataInput(post?.publishedAt));
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle ?? '');
  const [metaDescription, setMetaDescription] = useState(post?.metaDescription ?? '');
  const [focusKeyword, setFocusKeyword] = useState(post?.focusKeyword ?? '');
  const [canonicalUrl, setCanonicalUrl] = useState(post?.canonicalUrl ?? '');
  const [noIndex, setNoIndex] = useState(post?.noIndex ?? false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: false }),
      LinkExtension.configure({ openOnClick: false }),
      ImageExtension.configure({ allowBase64: false }),
      Placeholder.configure({ placeholder: 'Start writing your travel guide…' }),
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => setContent(currentEditor.getHTML()),
  });

  useEffect(() => {
    if (editor && post?.content) {
      editor.commands.setContent(post.content);
    }
  }, [editor, post?.content]);

  useEffect(() => {
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [dirty]);

  const seoChecks = useMemo(() => {
    const keyword = focusKeyword.trim().toLowerCase();
    const plainContent = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const firstParagraph = content.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1]
      ?.replace(/<[^>]*>/g, ' ').toLowerCase() ?? '';
    const wordCount = plainContent.split(/\s+/).filter(Boolean).length;
    const internalLinks = Array.from(content.matchAll(/<a\b[^>]*href=["']\/(?!\/)[^"']*["']/gi)).length;
    const titleText = seoTitle || title;
    const descriptionText = metaDescription || excerpt;
    return [
      ['Focus keyword in title', Boolean(keyword && titleText.toLowerCase().includes(keyword))],
      ['Focus keyword in slug', Boolean(keyword && slug.toLowerCase().includes(slugify(keyword)))],
      ['Focus keyword in first paragraph', Boolean(keyword && firstParagraph.includes(keyword))],
      ['Focus keyword in an H2', Boolean(keyword && Array.from(content.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)).some((match) => match[1].replace(/<[^>]*>/g, '').toLowerCase().includes(keyword)))],
      ['Meta description is 120–160 characters', descriptionText.length >= 120 && descriptionText.length <= 160],
      ['Cover image has alt text', Boolean(coverImage?.alt.trim())],
      ['At least 600 words', wordCount >= 600],
      ['At least 2 internal links', internalLinks >= 2],
      ['At least one H2 heading', /<h2\b/i.test(content)],
      ['Slug is shorter than 75 characters', Boolean(slug && slug.length < 75)],
    ] as const;
  }, [content, coverImage, excerpt, focusKeyword, metaDescription, seoTitle, slug, title]);

  function changeTitle(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function uploadSelectedImage(file: File) {
    if (uploadType.current === 'cover' && !coverAlt.trim()) {
      setError('Add alternative text before uploading the cover image.');
      return;
    }
    const inlineAlt = uploadType.current === 'inline' ? window.prompt('Describe this image for screen readers:')?.trim() : '';
    if (uploadType.current === 'inline' && !inlineAlt) return;

    setUploading(true);
    setError('');
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body: data });
      const result = await response.json() as { success?: boolean; error?: string; image?: { url: string; width: number; height: number } };
      if (!response.ok || !result.image) {
        throw new Error(result.error || 'Image upload failed.');
      }
      if (uploadType.current === 'cover') {
        setCoverImage({ ...result.image, alt: coverAlt.trim() });
      } else {
        editor?.chain().focus().setImage({ src: result.image.url, alt: inlineAlt }).run();
      }
      setNotice('Image uploaded.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (imageInput.current) imageInput.current.value = '';
    }
  }

  async function save(targetStatus: PostStatus) {
    setSaving(true);
    setError('');
    setNotice('');
    if (!title.trim() || !slugify(slug) || !content.trim()) {
      setError('Title, slug, and article content are required.');
      setSaving(false);
      return;
    }
    if (coverImage && !coverAlt.trim()) {
      setError('Add alternative text for the cover image.');
      setSaving(false);
      return;
    }
    if (targetStatus === 'scheduled' && !scheduledAt) {
      setError('Choose a scheduled date and time in Asia/Kolkata.');
      setSaving(false);
      return;
    }
    const publishedAt = targetStatus === 'scheduled'
      ? new Date(`${scheduledAt}:00+05:30`).toISOString()
      : targetStatus === 'published'
        ? new Date().toISOString()
        : undefined;
    const payload = {
      title: title.trim(),
      slug: slugify(slug),
      excerpt: excerpt.trim(),
      content,
      coverImage: coverImage ? { ...coverImage, alt: coverAlt.trim() } : undefined,
      category: category.trim() || 'Travel Guide',
      tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      status: targetStatus,
      ...(publishedAt ? { publishedAt } : {}),
      seoTitle: seoTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
      focusKeyword: focusKeyword.trim() || undefined,
      canonicalUrl: canonicalUrl.trim() || undefined,
      noIndex,
    };

    try {
      const response = await fetch(post ? `/api/admin/posts/${post.id}` : '/api/admin/posts', {
        method: post ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { success?: boolean; error?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to save this post.');
      }
      setDirty(false);
      router.push(`/admin/posts?saved=${targetStatus}`);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this post.');
    } finally {
      setSaving(false);
    }
  }

  function toolbarButton(label: string, action: () => void, active = false) {
    return (
      <button type="button" aria-label={label} title={label} onClick={action} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${active ? 'border-saffron-400 bg-saffron-50 text-saffron-800' : 'border-earth-200 text-earth-800 hover:bg-earth-50'}`}>
        {label}
      </button>
    );
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); void save(status === 'scheduled' ? 'scheduled' : 'published'); }} onChangeCapture={() => setDirty(true)} onInputCapture={() => setDirty(true)} className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/posts" className="text-sm font-semibold text-saffron-700 hover:underline">← All posts</Link>
          <h1 className="mt-2 text-3xl font-bold text-earth-900">{post ? 'Edit post' : 'Write a post'}</h1>
          <p className="mt-1 text-sm text-earth-600">Author: {authorName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={saving} onClick={() => void save('draft')} className="rounded-xl border border-earth-300 bg-white px-4 py-2.5 text-sm font-semibold text-earth-800 hover:bg-earth-50 disabled:opacity-60">Save draft</button>
          <button type="submit" disabled={saving} className="rounded-xl bg-saffron-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-saffron-600 disabled:opacity-60">
            {saving ? 'Saving…' : status === 'scheduled' ? 'Schedule post' : 'Publish'}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
            <label className="block text-sm font-semibold text-earth-800" htmlFor="post-title">Post title</label>
            <input id="post-title" value={title} onChange={(event) => changeTitle(event.target.value)} maxLength={120} required className="w-full rounded-xl border border-earth-200 px-4 py-3 text-xl font-bold text-earth-900 outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-100" placeholder="e.g. Best time to visit Manali" />
            <div>
              <label className="mb-1 block text-sm font-semibold text-earth-800" htmlFor="post-slug">URL slug</label>
              <div className="flex items-center rounded-xl border border-earth-200 focus-within:border-saffron-500">
                <span className="whitespace-nowrap pl-3 text-xs text-earth-500">/blog/</span>
                <input id="post-slug" value={slug} onChange={(event) => { setSlug(event.target.value); setSlugTouched(true); }} maxLength={74} required className="min-w-0 flex-1 rounded-xl px-2 py-3 text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-earth-800" htmlFor="post-excerpt">Excerpt</label>
              <textarea id="post-excerpt" value={excerpt} onChange={(event) => setExcerpt(event.target.value)} maxLength={320} rows={3} className="w-full rounded-xl border border-earth-200 px-4 py-3 text-sm outline-none focus:border-saffron-500" placeholder="A short summary shown in search and on the blog list." />
              <p className="mt-1 text-right text-xs text-earth-500">{excerpt.length}/320</p>
            </div>
          </section>

          <section className="rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
            <h2 className="mb-3 text-lg font-bold text-earth-900">Article content</h2>
            <div className="mb-3 flex flex-wrap gap-2 border-b border-earth-100 pb-3">
              {editor && <>
                {toolbarButton('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
                {toolbarButton('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }))}
                {toolbarButton('Bold', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
                {toolbarButton('Italic', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
                {toolbarButton('Bullets', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
                {toolbarButton('Numbered', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
                {toolbarButton('Quote', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'))}
                {toolbarButton('Link', () => {
                  const url = window.prompt('Enter the link URL (https://… or /internal-path):');
                  if (url === null) return;
                  if (url.trim()) editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
                  else editor.chain().focus().unsetLink().run();
                }, editor.isActive('link'))}
                {toolbarButton('Image', () => {
                  uploadType.current = 'inline';
                  imageInput.current?.click();
                })}
                {toolbarButton('Undo', () => editor.chain().focus().undo().run())}
                {toolbarButton('Redo', () => editor.chain().focus().redo().run())}
              </>}
            </div>
            <EditorContent editor={editor} className="min-h-[380px] rounded-xl border border-earth-200 p-4 text-earth-800" />
            <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload image" onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadSelectedImage(file);
            }} />
            <p className="mt-2 text-xs text-earth-500">Uploaded article images are limited to JPEG, PNG, or WebP (5 MB maximum).</p>
          </section>

          <section className="rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
            <h2 className="mb-4 text-lg font-bold text-earth-900">Cover image</h2>
            <label htmlFor="cover-alt" className="mb-1 block text-sm font-semibold text-earth-800">Alternative text</label>
            <input id="cover-alt" value={coverAlt} onChange={(event) => {
              const alt = event.target.value;
              setCoverAlt(alt);
              setCoverImage((current) => current ? { ...current, alt } : undefined);
            }} maxLength={200} className="mb-3 w-full rounded-xl border border-earth-200 px-4 py-3 text-sm outline-none focus:border-saffron-500" placeholder="Describe the image for visitors using screen readers" />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" disabled={uploading} onClick={() => {
                uploadType.current = 'cover';
                imageInput.current?.click();
              }} className="rounded-xl border border-earth-300 px-4 py-2 text-sm font-semibold text-earth-800 hover:bg-earth-50 disabled:opacity-60">
                {uploading ? 'Uploading…' : coverImage ? 'Replace cover image' : 'Upload cover image'}
              </button>
              {coverImage && <button type="button" onClick={() => { setCoverImage(undefined); setCoverAlt(''); }} className="text-sm font-semibold text-red-700 hover:underline">Remove image</button>}
            </div>
            {coverImage && <Image src={coverImage.url} alt={coverImage.alt} width={coverImage.width} height={coverImage.height} unoptimized className="mt-4 max-h-64 w-full rounded-xl object-cover" />}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-earth-900">Publishing</h2>
            <div>
              <label htmlFor="status" className="mb-1 block text-sm font-semibold text-earth-800">Status</label>
              <select id="status" value={status} onChange={(event) => setStatus(event.target.value as PostStatus)} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm">
                <option value="draft">Draft</option>
                <option value="published">Publish now</option>
                <option value="scheduled">Schedule</option>
              </select>
            </div>
            {status === 'scheduled' && <div>
              <label htmlFor="schedule" className="mb-1 block text-sm font-semibold text-earth-800">Publish date and time</label>
              <input id="schedule" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" />
              <p className="mt-1 text-xs text-earth-500">Times are interpreted as Asia/Kolkata (IST).</p>
            </div>}
            <div>
              <label htmlFor="category" className="mb-1 block text-sm font-semibold text-earth-800">Category</label>
              <input id="category" value={category} onChange={(event) => setCategory(event.target.value)} maxLength={80} list="existing-categories" className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" placeholder="Travel Guide" />
              <datalist id="existing-categories"><option value="Day Trips" /><option value="Spiritual" /><option value="Weekend Escapes" /><option value="Travel Tips" /></datalist>
            </div>
            <div>
              <label htmlFor="tags" className="mb-1 block text-sm font-semibold text-earth-800">Tags</label>
              <input id="tags" value={tags} onChange={(event) => setTags(event.target.value)} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" placeholder="Delhi, road trip, travel" />
              <p className="mt-1 text-xs text-earth-500">Separate tags with commas.</p>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-earth-900">Search appearance</h2>
            <div>
              <label htmlFor="seo-title" className="mb-1 block text-sm font-semibold text-earth-800">SEO title</label>
              <input id="seo-title" value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} maxLength={60} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" />
              <p className="mt-1 text-right text-xs text-earth-500">{seoTitle.length}/60 · target 50–60</p>
            </div>
            <div>
              <label htmlFor="meta-description" className="mb-1 block text-sm font-semibold text-earth-800">Meta description</label>
              <textarea id="meta-description" value={metaDescription} onChange={(event) => setMetaDescription(event.target.value)} maxLength={160} rows={3} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" />
              <p className="mt-1 text-right text-xs text-earth-500">{metaDescription.length}/160 · target 120–160</p>
            </div>
            <div>
              <label htmlFor="focus-keyword" className="mb-1 block text-sm font-semibold text-earth-800">Focus keyword</label>
              <input id="focus-keyword" value={focusKeyword} onChange={(event) => setFocusKeyword(event.target.value)} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" placeholder="e.g. Delhi to Char Dham tour package" />
            </div>
            <div>
              <label htmlFor="canonical" className="mb-1 block text-sm font-semibold text-earth-800">Canonical URL (optional)</label>
              <input id="canonical" type="url" value={canonicalUrl} onChange={(event) => setCanonicalUrl(event.target.value)} className="w-full rounded-xl border border-earth-200 px-3 py-2.5 text-sm" placeholder="https://…" />
            </div>
            <label className="flex items-center gap-2 text-sm text-earth-800">
              <input type="checkbox" checked={noIndex} onChange={(event) => setNoIndex(event.target.checked)} className="h-4 w-4 accent-saffron-600" />
              Ask search engines not to index
            </label>
            <div className="rounded-xl border border-earth-100 bg-earth-50 p-3">
              <p className="text-xs font-bold uppercase tracking-wide text-earth-500">Google preview</p>
              <p className="mt-2 truncate text-lg text-blue-800">{seoTitle || title || 'Your post title'}</p>
              <p className="truncate text-xs text-green-800">devendratravels.in/blog/{slug || 'your-post-slug'}</p>
              <p className="mt-1 line-clamp-2 text-sm text-earth-600">{metaDescription || excerpt || 'Your search description will appear here.'}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-earth-100 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-earth-900">SEO checklist</h2>
            <ul className="space-y-2 text-xs">
              {seoChecks.map(([label, passed]) => (
                <li key={label} className={passed ? 'text-green-700' : 'text-red-700'}>
                  <span aria-hidden="true">{passed ? '✓' : '○'}</span> {label}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </form>
  );
}
