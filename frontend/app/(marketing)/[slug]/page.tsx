import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { BACKEND_URL } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getDynamicPage(slug: string) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/pages/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.success && json?.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.error('Failed to fetch dynamic page:', err);
  }
  return null;
}

function renderContent(content: string) {
  if (!content || !content.trim()) return null;

  if (content.includes('<') && content.includes('>')) {
    return (
      <div
        className="prose prose-teal max-w-none text-slate-700 leading-relaxed space-y-4"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return (
    <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
      {content}
    </div>
  );
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getDynamicPage(slug);

  if (!page) {
    notFound();
  }

  const heroTitle = page.heroTitle?.trim() || '';
  const heroSubtitle = page.heroSubtitle?.trim() || '';
  const content = page.content?.trim() || '';
  const sections = Array.isArray(page.sections)
    ? page.sections.filter(
        (s: { title?: string; subtitle?: string; content?: string }) =>
          s?.title?.trim() || s?.subtitle?.trim() || s?.content?.trim()
      )
    : [];

  return (
    <div className="bg-white min-h-[60vh]">
      {(heroTitle || heroSubtitle) && (
        <section className="bg-gradient-to-r from-[#0496AC] via-[#037A8C] to-[#025E6C] text-white py-10 sm:py-14 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center space-y-3">
            {heroTitle && (
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight">
                {heroTitle}
              </h1>
            )}
            {heroSubtitle && (
              <p className="text-white/90 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                {heroSubtitle}
              </p>
            )}
          </div>
        </section>
      )}

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0496AC] hover:text-[#037A8C] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        {content && <article>{renderContent(content)}</article>}

        {sections.length > 0 && (
          <div className="space-y-6">
            {sections.map(
              (sec: { title?: string; subtitle?: string; content?: string }, idx: number) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2"
                >
                  {sec.title?.trim() && (
                    <h2 className="text-xl font-bold text-brand-slate-900 font-heading">
                      {sec.title}
                    </h2>
                  )}
                  {sec.subtitle?.trim() && (
                    <p className="text-xs font-semibold text-[#0496AC]">{sec.subtitle}</p>
                  )}
                  {sec.content?.trim() && renderContent(sec.content)}
                </div>
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}
