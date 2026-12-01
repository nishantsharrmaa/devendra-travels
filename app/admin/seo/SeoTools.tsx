'use client';

import { useMemo, useState } from 'react';

interface SeoPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  noIndex: boolean;
  status: string;
}

export default function SeoTools({ posts }: { posts: SeoPost[] }) {
  const [seed, setSeed] = useState('');
  const [selectedPostId, setSelectedPostId] = useState(posts[0]?.id ?? '');
  const [copied, setCopied] = useState('');

  const ideas = useMemo(() => {
    const cleanSeed = seed.trim().replace(/\s+/g, ' ');
    if (!cleanSeed) return [];
    const modifiers = [
      ['best', 'Commercial'],
      ['budget', 'Commercial'],
      ['package', 'Commercial'],
      ['for family', 'Commercial'],
      ['from Delhi', 'Transactional'],
      ['itinerary', 'Informational'],
      ['complete guide', 'Informational'],
      ['travel tips', 'Informational'],
      ['cost', 'Commercial'],
      ['price', 'Commercial'],
      ['near me', 'Local'],
      ['booking', 'Transactional'],
    ] as const;

    return [
      { keyword: cleanSeed, intent: 'Mixed', score: 82 },
      ...modifiers.map(([modifier, intent], index) => ({
        keyword: `${cleanSeed} ${modifier}`,
        intent,
        score: Math.max(55, 78 - index * 2),
      })),
      { keyword: `${cleanSeed} in India`, intent: 'Informational', score: 72 },
      { keyword: `how to plan ${cleanSeed}`, intent: 'Informational', score: 68 },
      { keyword: `${cleanSeed} 2026`, intent: 'Commercial', score: 64 },
    ];
  }, [seed]);

  const selectedPost = posts.find((post) => post.id === selectedPostId);
  const audit = useMemo(() => {
    if (!selectedPost) return null;
    const plainText = selectedPost.content
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = plainText.split(/\s+/).filter(Boolean).length;
    const keyword = selectedPost.focusKeyword.trim().toLowerCase();
    const h2Count = (selectedPost.content.match(/<h2\b/gi) ?? []).length;
    const internalLinks = (selectedPost.content.match(/<a\b[^>]*href=["']\/(?!\/)[^"']*["']/gi) ?? []).length;
    const images = (selectedPost.content.match(/<img\b/gi) ?? []).length;
    const imagesWithoutAlt = (selectedPost.content.match(/<img\b(?![^>]*\balt=["'][^"']+["'])[^>]*>/gi) ?? []).length;
    const keywordInTitle = Boolean(keyword && (selectedPost.seoTitle || selectedPost.title).toLowerCase().includes(keyword));
    const keywordInDescription = Boolean(keyword && selectedPost.metaDescription.toLowerCase().includes(keyword));
    const keywordInSlug = Boolean(keyword && selectedPost.slug.toLowerCase().includes(keyword.replace(/\s+/g, '-')));
    const keywordInContent = Boolean(keyword && plainText.toLowerCase().includes(keyword));
    const first100Words = plainText.toLowerCase().split(/\s+/).slice(0, 100).join(' ');
    const keywordDensity = keyword
      ? ((plainText.toLowerCase().split(keyword).length - 1) / Math.max(words, 1)) * 100
      : 0;

    const checks = [
      ['Focus keyword is set', Boolean(keyword), 'Add the main search phrase.'],
      ['SEO title uses keyword', keywordInTitle, 'Include the focus keyword in the SEO title.'],
      ['Meta description uses keyword', keywordInDescription, 'Include the focus keyword naturally in the description.'],
      ['Keyword appears in URL', keywordInSlug, 'Use the focus keyword in the post slug.'],
      ['Keyword appears in content', keywordInContent, 'Add the focus keyword to the article text.'],
      ['Keyword near the introduction', Boolean(keyword && first100Words.includes(keyword)), 'Mention the keyword in the first 100 words.'],
      ['Article has at least 600 words', words >= 600, 'Expand thin content to at least 600 words.'],
      ['Article has H2 headings', h2Count >= 2, 'Use at least two descriptive H2 headings.'],
      ['Has internal links', internalLinks >= 2, 'Link to at least two relevant pages on this site.'],
      ['Images have alt text', images === 0 || imagesWithoutAlt === 0, 'Add descriptive alt text to every image.'],
      ['Meta description is 120–160 characters', selectedPost.metaDescription.length >= 120 && selectedPost.metaDescription.length <= 160, 'Aim for a 120–160 character meta description.'],
      ['Not set to noindex', !selectedPost.noIndex, 'This post is excluded from search engine indexes.'],
    ] as const;
    const passed = checks.filter((check) => check[1]).length;
    const score = Math.round((passed / checks.length) * 100);
    return { words, h2Count, internalLinks, keywordDensity, score, checks };
  }, [selectedPost]);

  async function copyText(value: string) {
    await navigator.clipboard?.writeText(value);
    setCopied(value);
    window.setTimeout(() => setCopied(''), 1200);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-saffron-700">Search optimization</p>
          <h1 className="mt-1 text-3xl font-bold text-earth-900">SEO tools</h1>
          <p className="mt-2 text-earth-600">Plan keywords and improve the on-page quality of your posts.</p>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-xl font-bold text-earth-900">Keyword idea generator</h2>
        <p className="mt-1 text-sm text-earth-600">Generate topic and intent ideas from a seed phrase. Search volume and competition require a third-party SEO data provider.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="seo-seed">Seed keyword</label>
          <input
            id="seo-seed"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
            placeholder="e.g. Char Dham tour"
            className="min-w-0 flex-1 rounded-xl border border-earth-200 px-4 py-3 text-sm focus:border-saffron-500 focus:outline-none"
          />
          <button type="button" onClick={() => setSeed(seed.trim())} className="rounded-xl bg-saffron-500 px-5 py-3 text-sm font-semibold text-white hover:bg-saffron-600">Generate ideas</button>
        </div>
        {ideas.length > 0 && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-earth-100">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-earth-50 text-xs uppercase tracking-wide text-earth-500">
                <tr><th className="px-4 py-3">Keyword idea</th><th className="px-4 py-3">Intent</th><th className="px-4 py-3">Relevance</th><th className="px-4 py-3">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-earth-100">
                {ideas.map((idea) => (
                  <tr key={idea.keyword}>
                    <td className="px-4 py-3 font-semibold text-earth-900">{idea.keyword}</td>
                    <td className="px-4 py-3 text-earth-600">{idea.intent}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-800">{idea.score}/100</span></td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => copyText(idea.keyword)} className="font-semibold text-saffron-700 hover:underline">
                        {copied === idea.keyword ? 'Copied' : 'Copy'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-earth-900">Blog optimization audit</h2>
            <p className="mt-1 text-sm text-earth-600">Analyze saved post content and metadata.</p>
          </div>
          <label className="text-sm font-semibold text-earth-700" htmlFor="audit-post">
            Post
            <select id="audit-post" value={selectedPostId} onChange={(event) => setSelectedPostId(event.target.value)} className="ml-2 max-w-[260px] rounded-xl border border-earth-200 px-3 py-2 text-sm font-normal">
              {posts.map((post) => <option key={post.id} value={post.id}>{post.title}</option>)}
            </select>
          </label>
        </div>

        {audit && (
          <div className="mt-6 grid gap-5 lg:grid-cols-[220px_1fr]">
            <div className="rounded-2xl bg-earth-900 p-5 text-white">
              <p className="text-sm text-earth-300">Optimization score</p>
              <p className="mt-2 text-5xl font-bold">{audit.score}</p>
              <div className="mt-5 space-y-2 text-sm text-earth-200">
                <p>{audit.words} words</p>
                <p>{audit.h2Count} H2 headings</p>
                <p>{audit.internalLinks} internal links</p>
                <p>{selectedPost?.focusKeyword ? `${audit.keywordDensity.toFixed(1)}% keyword density` : 'No focus keyword'}</p>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {audit.checks.map(([label, passed, advice]) => (
                <div key={label} className={`rounded-xl border p-3 ${passed ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50'}`}>
                  <p className={`text-sm font-bold ${passed ? 'text-green-800' : 'text-amber-900'}`}>
                    <span aria-hidden="true">{passed ? '✓ ' : '○ '}</span>{label}
                  </p>
                  {!passed && <p className="mt-1 text-xs text-amber-800">{advice}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        {posts.length === 0 && (
          <p className="mt-5 rounded-xl bg-earth-50 p-5 text-sm text-earth-600">No posts are available to audit yet.</p>
        )}
      </section>
    </div>
  );
}
