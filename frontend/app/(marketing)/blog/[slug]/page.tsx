import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { User, Clock, ArrowLeft, ArrowRight, Share2, Eye } from 'lucide-react';
import { BACKEND_URL, resolveImageUrl } from '@/lib/api';
import SafeImage from '@/components/SafeImage';
import { parseBlogItem } from '@/lib/blogUtils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getBlogDetail(slug: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/blogs/${slug}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    console.error(e);
  }
  return null;
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getBlogDetail(slug);

  if (!detail || !detail.blog) {
    notFound();
  }

  const blog = parseBlogItem(detail.blog);
  const related = detail.related || [];

  return (
    <article className="py-6 sm:py-8 space-y-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-teal-700 hover:text-brand-teal-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Blogs</span>
        </Link>
      </div>

      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {blog.category && (
          <span className="text-xs font-bold uppercase tracking-wider text-brand-teal-700 bg-brand-teal-50 px-3 py-1 rounded-md">
            {blog.category}
          </span>
        )}
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-heading text-brand-slate-900 leading-tight">
          {blog.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 border-b border-slate-200 pb-3">
          <span className="flex items-center gap-1.5 font-semibold text-brand-slate-800">
            <User className="w-4 h-4 text-brand-teal-600" />
            <span>By {blog.author}</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{blog.readTime || '4 min read'}</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-slate-400" />
            <span>{blog.views || 1} views</span>
          </span>
        </div>
      </header>

      {/* Featured Image (Only when showImage is true) */}
      {blog.showImage && blog.featuredImage && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 flex items-center justify-center p-1 sm:p-2">
            <SafeImage
              src={resolveImageUrl(blog.featuredImage, '/logo.png')}
              fallbackSrc="/logo.png"
              alt={blog.title}
              className="w-full h-auto max-h-[700px] object-contain mx-auto block rounded-xl"
              fallbackClassName="w-full h-48 object-contain p-6 bg-slate-50 mx-auto block rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Content (Only when content exists or showContent is true) */}
      {(blog.content?.trim() || blog.showContent) && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="text-sm sm:text-base text-slate-700 leading-relaxed space-y-4 whitespace-pre-line">
              {blog.content}
            </div>

            {blog.tags && blog.tags.length > 0 && (
              <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Tags:</span>
                {blog.tags.map((t: string, i: number) => (
                  <span
                    key={i}
                    className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Related Posts */}
      {related && related.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <h3 className="text-lg font-bold font-heading text-brand-slate-900 mb-4">
            Related Health Blogs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((rel: any) => (
              <Link
                key={rel._id}
                href={`/blog/${rel.slug}`}
                className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-brand-teal-300 transition space-y-1 group"
              >
                <span className="text-xs font-bold uppercase text-brand-teal-700">
                  {rel.category}
                </span>
                <h4 className="font-bold text-sm text-brand-slate-900 group-hover:text-brand-teal-600 transition-colors line-clamp-1">
                  {rel.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2">{rel.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

