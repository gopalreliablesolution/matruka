import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { BACKEND_URL } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getAboutData() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/pages/about`, {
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

export default async function AboutPage() {
  const page = await getAboutData();
  if (!page) {
    return null;
  }

  const cfg = page.aboutConfig || {};

  const badgeText = cfg.badgeText?.trim() || '';
  const heroTitle = page.heroTitle?.trim() || '';
  const heroSubtitle = page.heroSubtitle?.trim() || '';
  const visionHeading = cfg.visionHeading?.trim() || '';
  const content = page.content?.trim() || '';
  const highlights = Array.isArray(cfg.highlights)
    ? cfg.highlights.filter(
        (h: { title?: string; description?: string }) =>
          h?.title?.trim() || h?.description?.trim()
      )
    : [];
  const promiseTitle = cfg.promiseTitle?.trim() || '';
  const promiseItems = Array.isArray(cfg.promiseItems)
    ? cfg.promiseItems.filter((item: string) => item && item.trim() !== '')
    : [];
  const promiseButtonText = cfg.promiseButtonText?.trim() || '';
  const promiseButtonUrl = cfg.promiseButtonUrl?.trim() || '/doctors';

  const hasHero = Boolean(badgeText || heroTitle || heroSubtitle);
  const hasLeftCol = Boolean(visionHeading || content || highlights.length > 0);
  const hasRightCol = Boolean(promiseTitle || promiseItems.length > 0 || promiseButtonText);

  return (
    <div className="space-y-10 py-8 sm:py-12">
      {/* Hero */}
      {hasHero && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          {badgeText && (
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-teal-700 bg-brand-teal-50 px-3 py-1 rounded-md">
              {badgeText}
            </span>
          )}
          {heroTitle && (
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-heading text-brand-slate-900 leading-tight">
              {heroTitle}
            </h1>
          )}
          {heroSubtitle && (
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl mx-auto leading-relaxed">
              {heroSubtitle}
            </p>
          )}
        </section>
      )}

      {/* Main Philosophy & Leadership */}
      {(hasLeftCol || hasRightCol) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {hasLeftCol && (
              <div
                className={`${
                  hasRightCol ? 'lg:col-span-7' : 'lg:col-span-12'
                } space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed`}
              >
                {visionHeading && (
                  <h2 className="text-2xl font-bold text-brand-slate-900 font-heading">
                    {visionHeading}
                  </h2>
                )}
                {content && (
                  <div
                    className="prose prose-slate max-w-none space-y-4"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                )}

                {highlights.length > 0 && (
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {highlights.map((card: { title: string; description: string }, index: number) => (
                      <div
                        key={index}
                        className={
                          index % 2 === 0
                            ? 'p-4 bg-brand-teal-50/60 rounded-xl border border-brand-teal-100'
                            : 'p-4 bg-brand-gold-50/60 rounded-xl border border-brand-gold-200'
                        }
                      >
                        {card.title?.trim() && (
                          <h3
                            className={
                              index % 2 === 0
                                ? 'font-bold text-brand-teal-900 text-sm'
                                : 'font-bold text-brand-slate-900 text-sm'
                            }
                          >
                            {card.title}
                          </h3>
                        )}
                        {card.description?.trim() && (
                          <p className="text-xs text-slate-600 mt-1">{card.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hasRightCol && (
              <div
                className={`${
                  hasLeftCol ? 'lg:col-span-5' : 'lg:col-span-12'
                } bg-gradient-teal text-white p-8 rounded-3xl shadow-xl space-y-6`}
              >
                {promiseTitle && <h3 className="text-xl font-bold font-heading">{promiseTitle}</h3>}
                {promiseItems.length > 0 && (
                  <ul className="space-y-4 text-xs sm:text-sm text-brand-teal-100">
                    {promiseItems.map((item: string, index: number) => (
                      <li key={index} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-brand-gold-400 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {promiseButtonText && (
                  <div className="pt-4 border-t border-brand-teal-500/50">
                    <Link
                      href={promiseButtonUrl}
                      className="inline-flex items-center gap-2 bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-slate-900 font-semibold px-4 py-2.5 rounded-xl text-xs transition"
                    >
                      <span>{promiseButtonText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}


