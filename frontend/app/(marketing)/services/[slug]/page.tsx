import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CheckCircle2, Phone, Clock, ArrowLeft, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';
import { BACKEND_URL, resolveImageUrl } from '@/lib/api';
import SafeImage from '@/components/SafeImage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ALIAS_MAP: Record<string, string> = {
  'gynecological-endoscopic-surgeries': 'gynec-laparoscopic-surgeries',
  'gynec-laparoscopic-surgeries': 'gynecological-endoscopic-surgeries',
  'fertility-evaluation-workup': 'infertility-evaluation-management',
  'infertility-evaluation-management': 'fertility-evaluation-workup',
};

async function getServiceDetail(slug: string) {
  // 1. Try fetching primary slug from backend API
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/services/${slug}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.data?.service) {
        return data.data;
      }
    }
  } catch {
    // API failed or offline
  }

  // 2. Try fetching alias if available
  const aliasSlug = ALIAS_MAP[slug];
  if (aliasSlug) {
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/public/services/${aliasSlug}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.data?.service) {
          return data.data;
        }
      }
    } catch {
      // Alias fetch failed
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getServiceDetail(slug);
  const service = detail?.service;

  if (!service) {
    return {
      title: 'Clinical Services | Matruka Women’s Hospital Surat',
    };
  }

  return {
    title: `${service.name} | Matruka Women’s Hospital Surat`,
    description: service.shortDescription || `Comprehensive care for ${service.name} at Matruka Women’s Hospital, Surat.`,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getServiceDetail(slug);

  if (!detail || !detail.service) {
    notFound();
  }

  const { service, related } = detail;

  return (
    <div className="py-10 sm:py-16 space-y-10 sm:space-y-12 bg-white min-h-[75vh]">
      {/* Breadcrumb & Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/#services"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0496AC] hover:text-[#037A8C] transition group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to All Specialities</span>
        </Link>
      </div>

      {/* Service Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3.5 max-w-4xl">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0496AC] bg-teal-50 border border-teal-200/80 px-3 py-1 rounded-md">
            {service.category || 'Specialized Women’s Healthcare'}
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-heading text-slate-900 leading-tight">
            {service.name}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-3xl">
            {service.shortDescription}
          </p>
        </div>
      </section>

      {/* Main Content & Sidebar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Main Info */}
          <div className="lg:col-span-8 space-y-8">
            <div className="w-full h-56 sm:h-72 rounded-3xl overflow-hidden bg-slate-50 border border-slate-200 flex items-center justify-center shadow-xs">
              <SafeImage
                src={resolveImageUrl(service.featuredImage, '/logo.png')}
                fallbackSrc="/logo.png"
                alt={service.name}
                className="w-full h-full object-cover"
                fallbackClassName="w-full h-full object-contain p-8 bg-slate-50"
              />
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-slate-900">
                Clinical Overview &amp; Care Methodology
              </h2>
              <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
                {service.fullDescription}
              </div>

              {service.treatments && service.treatments.length > 0 && (
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <h3 className="text-base font-bold font-heading text-slate-900">
                    Procedures &amp; Clinical Care Included
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {service.treatments.map((t: string, i: number) => (
                      <div key={i} className="flex items-start gap-2.5 p-3.5 bg-slate-50/80 border border-slate-100 rounded-xl text-xs sm:text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#0496AC] flex-shrink-0 mt-0.5" />
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {service.benefits && service.benefits.length > 0 && (
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <h3 className="text-base font-bold font-heading text-slate-900">
                    Benefits &amp; Approach at Matruka
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {service.benefits.map((b: string, i: number) => (
                      <div key={i} className="flex items-start gap-2.5 p-3.5 bg-teal-50/50 border border-teal-100/80 rounded-xl text-xs sm:text-sm text-brand-teal-900">
                        <CheckCircle2 className="w-4 h-4 text-[#0496AC] flex-shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar / Consultation Details */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-gradient-to-br from-[#0496AC] via-[#037A8C] to-[#025E6C] text-white p-6 sm:p-7 rounded-3xl shadow-xl space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider bg-[#F7CE6E] text-slate-900 px-2.5 py-0.5 rounded-full shadow-xs">
                Direct OPD Desk
              </span>
              <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
                Consultation Info
              </h3>
              <p className="text-xs text-white/90 leading-relaxed">
                Consult directly with Dr. Kairavi Yagnik &amp; Dr. Rut Shah for this speciality during official clinic hours.
              </p>

              <div className="space-y-3 pt-2 text-xs border-t border-white/15">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#F7CE6E] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">OPD Timings:</p>
                    <p className="text-white/85">10:00 AM - 1:00 PM &amp; 5:00 PM - 7:00 PM</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#F7CE6E] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white">Helpline / Inquiry:</p>
                    <a href="tel:7984882273" className="font-bold text-white hover:text-[#F7CE6E] transition">
                      +91 79848 82273
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-2">
                <a
                  href="tel:7984882273"
                  className="w-full flex items-center justify-center gap-2 bg-[#F7CE6E] hover:bg-[#F4BD42] text-slate-900 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call to Inquire</span>
                </a>

                <Link
                  href="/book-appointment"
                  className="w-full flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm border border-white/20 transition-all active:scale-95"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Book Appointment Online</span>
                </Link>
              </div>
            </div>

            {/* Related Services */}
            {related && related.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <h4 className="font-bold text-slate-900 text-sm font-heading">
                  Related Specialities
                </h4>
                <div className="divide-y divide-slate-100">
                  {related.map((rel: any) => (
                    <Link
                      key={rel.slug || rel._id}
                      href={`/services/${rel.slug}`}
                      className="py-2.5 flex items-center justify-between text-xs font-medium text-slate-700 hover:text-[#0496AC] transition group"
                    >
                      <span className="truncate max-w-[15rem] group-hover:translate-x-0.5 transition-transform">{rel.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#0496AC] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
