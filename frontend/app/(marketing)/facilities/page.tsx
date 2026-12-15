import React from 'react';
import { Building2, ShieldCheck, CheckCircle2, Phone } from 'lucide-react';
import { BACKEND_URL, resolveImageUrl } from '@/lib/api';
import SafeImage from '@/components/SafeImage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getFacilitiesData() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/facilities`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
  } catch (e) {
    console.error(e);
  }
  return [];
}

export default async function FacilitiesPage() {
  const facilities = await getFacilitiesData();

  return (
    <div className="py-6 sm:py-8 space-y-6">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-teal-700 bg-brand-teal-50 px-3 py-1 rounded-md">
          Medical Infrastructure
        </span>
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-heading text-brand-slate-900 leading-tight">
          Hospital Facilities & Surgical Suites
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Sterile, state-of-the-art medical infrastructure designed specifically for safe childbirth, advanced laparoscopy, and respectful patient healing.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {facilities.map((fac: any) => (
            <div
              key={fac._id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 hover:border-brand-teal-300 transition flex flex-col justify-between"
            >
              <div className="space-y-4">
                {fac.image && (
                  <div className="w-full h-48 sm:h-56 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
                    <SafeImage
                      src={resolveImageUrl(fac.image, '/logo.png')}
                      fallbackSrc="/logo.png"
                      alt={fac.name}
                      className="w-full h-full object-cover"
                      fallbackClassName="w-full h-full object-contain p-6 bg-slate-50"
                    />
                  </div>
                )}
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-teal-50 text-brand-teal-700 flex items-center justify-center font-bold shrink-0">
                    <Building2 className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-xl font-bold font-heading text-brand-slate-900 leading-snug">{fac.name}</h2>
                    <p className="text-xs text-brand-teal-700 font-medium">Matruka Solaris Cure, Surat</p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {fac.fullDescription || fac.shortDescription}
                </p>
              </div>

              {fac.features && fac.features.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-bold text-brand-slate-800 mb-2">Key Highlights & Tech:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {fac.features.map((ft: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-brand-teal-600 flex-shrink-0" />
                        <span>{ft}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}


