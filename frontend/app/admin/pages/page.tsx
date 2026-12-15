'use client';

import React, { useEffect, useState } from 'react';
import { FileText, Plus, Edit2, Trash2, Eye, X, Loader2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface AboutHighlight {
  title: string;
  description: string;
}

interface AboutConfig {
  badgeText: string;
  visionHeading: string;
  highlights: AboutHighlight[];
  promiseTitle: string;
  promiseItems: string[];
  promiseButtonText: string;
  promiseButtonUrl: string;
}

interface PageItem {
  _id: string;
  title: string;
  slug: string;
  heroTitle: string;
  heroSubtitle?: string;
  content: string;
  aboutConfig?: Partial<AboutConfig>;
  isPublished: boolean;
  updatedAt: string;
}

const DEFAULT_ABOUT_CONFIG: AboutConfig = {
  badgeText: 'About Matruka',
  visionHeading: 'Our Vision & Medical Approach',
  highlights: [
    {
      title: 'Natural Birth Centric',
      description: 'Spontaneous, supported normal deliveries prioritized with surgical readiness.',
    },
    {
      title: 'Minimally Invasive',
      description: 'Laparoscopic keyhole procedures for rapid healing and minimal scarring.',
    },
  ],
  promiseTitle: 'The Matruka Promise',
  promiseItems: [
    'Zero fabricated claims — only verified clinical diagnostics and evidence-based treatments.',
    'Direct consultations with Dr. Kairavi Yagnik and Dr. Rut Shah for every visit.',
    'In-clinic high-resolution ultrasound (FOGSI certified) for immediate diagnostic answers.',
    '24x7 emergency medical readiness for obstetric onset and acute gynaecology.',
  ],
  promiseButtonText: 'Read Doctor Profiles',
  promiseButtonUrl: '/doctors',
};

export default function AdminPagesPage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState<PageItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState<{
    title: string;
    slug: string;
    heroTitle: string;
    heroSubtitle: string;
    content: string;
    isPublished: boolean;
    aboutConfig: AboutConfig;
  }>({
    title: '',
    slug: '',
    heroTitle: '',
    heroSubtitle: '',
    content: '',
    isPublished: true,
    aboutConfig: DEFAULT_ABOUT_CONFIG,
  });

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const res = await adminApi.get('/pages');
      if (res.data.success) {
        setPages(res.data.data);
      }
    } catch {
      toast.error('Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setIsCreating(true);
    setEditingPage({
      _id: '',
      title: '',
      slug: '',
      heroTitle: '',
      heroSubtitle: '',
      content: '',
      isPublished: true,
      updatedAt: '',
    });
    setFormData({
      title: '',
      slug: '',
      heroTitle: '',
      heroSubtitle: '',
      content: '',
      isPublished: true,
      aboutConfig: DEFAULT_ABOUT_CONFIG,
    });
  };

  const handleOpenEdit = (p: PageItem) => {
    setIsCreating(false);
    setEditingPage(p);

    const hasAboutConfig = p.aboutConfig !== undefined && p.aboutConfig !== null;
    const cfg = p.aboutConfig || {};
    const mergedAboutConfig: AboutConfig = hasAboutConfig
      ? {
          badgeText: cfg.badgeText || '',
          visionHeading: cfg.visionHeading || '',
          highlights: Array.isArray(cfg.highlights)
            ? cfg.highlights.map((h) => ({ title: h.title || '', description: h.description || '' }))
            : [],
          promiseTitle: cfg.promiseTitle || '',
          promiseItems: Array.isArray(cfg.promiseItems) ? [...cfg.promiseItems] : [],
          promiseButtonText: cfg.promiseButtonText || '',
          promiseButtonUrl: cfg.promiseButtonUrl || '/doctors',
        }
      : {
          ...DEFAULT_ABOUT_CONFIG,
          highlights: DEFAULT_ABOUT_CONFIG.highlights.map((h) => ({ ...h })),
          promiseItems: [...DEFAULT_ABOUT_CONFIG.promiseItems],
        };

    setFormData({
      title: p.title || '',
      slug: p.slug || '',
      heroTitle: p.heroTitle || '',
      heroSubtitle: p.heroSubtitle || '',
      content: p.content || '',
      isPublished: p.isPublished,
      aboutConfig: mergedAboutConfig,
    });
  };

  const handleTogglePublish = async (p: PageItem) => {
    try {
      const res = await adminApi.put(`/pages/${p._id}`, { isPublished: !p.isPublished });
      if (res.data.success) {
        toast.success(`Page "${p.title}" is now ${!p.isPublished ? 'Live' : 'Hidden'}`);
        fetchPages();
      }
    } catch {
      toast.error('Failed to update page visibility');
    }
  };

  const handleDelete = async (p: PageItem) => {
    if (!window.confirm(`Delete page "${p.title}" (/${p.slug})?`)) return;
    try {
      const res = await adminApi.delete(`/pages/${p._id}`);
      if (res.data.success) {
        toast.success(`Page "${p.title}" deleted`);
        fetchPages();
      }
    } catch {
      toast.error('Failed to delete page');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;

    const payload: Record<string, unknown> = {
      title: formData.title,
      slug: formData.slug,
      heroTitle: formData.heroTitle,
      heroSubtitle: formData.heroSubtitle,
      content: formData.content,
      isPublished: formData.isPublished,
    };

    if (editingPage.slug === 'about') {
      payload.aboutConfig = {
        ...formData.aboutConfig,
        highlights: formData.aboutConfig.highlights.filter(
          (h) => h.title.trim() !== '' || h.description.trim() !== ''
        ),
        promiseItems: formData.aboutConfig.promiseItems.filter((item) => item.trim() !== ''),
      };
    }

    try {
      const res = isCreating
        ? await adminApi.post('/pages', payload)
        : await adminApi.put(`/pages/${editingPage._id}`, payload);
      if (res.data.success) {
        toast.success(isCreating ? `Page "${formData.title}" created` : `Page "${formData.title}" updated`);
        setEditingPage(null);
        setIsCreating(false);
        fetchPages();
      }
    } catch {
      toast.error(isCreating ? 'Failed to create page' : 'Failed to update page');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pages & Policy"
        description="Add, edit, hide, or delete website pages. Leave any field empty to hide it on the frontend."
        icon={FileText}
        breadcrumb={[{ label: 'Pages & Policy' }]}
        actions={
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-teal-600 hover:bg-brand-teal-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Page</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-16 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          pages.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-brand-teal-300 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-brand-teal-700 bg-brand-teal-50 px-2 py-0.5 rounded">
                    /{p.slug}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(p)}
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded transition ${
                      p.isPublished ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Click to toggle Live / Hidden"
                  >
                    {p.isPublished ? 'Live' : 'Hidden'}
                  </button>
                </div>

                <h3 className="font-bold text-brand-slate-900 text-base font-heading">{p.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{p.content}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href={`/${p.slug}`}
                  target="_blank"
                  className="text-xs font-semibold text-slate-500 hover:text-brand-teal-600 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(p)}
                    className="px-3 py-1.5 rounded-lg bg-brand-teal-50 text-brand-teal-700 hover:bg-brand-teal-100 text-xs font-semibold flex items-center gap-1 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition"
                    title="Delete Page"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Page Modal */}
      {editingPage && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-brand-slate-900 font-heading">
                {isCreating ? 'Create New Page' : `Edit: ${editingPage.title} (/${editingPage.slug})`}
              </h2>
              <button onClick={() => setEditingPage(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Page Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    disabled={!isCreating}
                    placeholder="e.g. maternity-packages"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hero Heading (leave empty to hide)</label>
                <input
                  type="text"
                  value={formData.heroTitle}
                  onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hero Subtitle (leave empty to hide)</label>
                <input
                  type="text"
                  value={formData.heroSubtitle}
                  onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Page Body Content (Markdown / HTML supported, leave empty to hide)</label>
                <textarea
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none font-mono text-xs"
                />
              </div>

              {editingPage.slug === 'about' && (
                <div className="space-y-4 pt-3 border-t border-slate-200">
                  <h3 className="text-sm font-bold text-brand-slate-900 font-heading">
                    About Page Sections
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Top Badge Text</label>
                      <input
                        type="text"
                        value={formData.aboutConfig.badgeText}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            aboutConfig: { ...formData.aboutConfig, badgeText: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Vision Section Heading</label>
                      <input
                        type="text"
                        value={formData.aboutConfig.visionHeading}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            aboutConfig: { ...formData.aboutConfig, visionHeading: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Highlight Cards */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-slate-700">Highlight Cards</label>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            aboutConfig: {
                              ...formData.aboutConfig,
                              highlights: [...formData.aboutConfig.highlights, { title: '', description: '' }],
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-teal-700 hover:text-brand-teal-800"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Card
                      </button>
                    </div>

                    <div className="space-y-2">
                      {formData.aboutConfig.highlights.map((card, idx) => (
                        <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              placeholder="Card Title"
                              value={card.title}
                              onChange={(e) => {
                                const updated = [...formData.aboutConfig.highlights];
                                updated[idx] = { ...updated[idx], title: e.target.value };
                                setFormData({
                                  ...formData,
                                  aboutConfig: { ...formData.aboutConfig, highlights: updated },
                                });
                              }}
                              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const updated = formData.aboutConfig.highlights.filter((_, i) => i !== idx);
                                setFormData({
                                  ...formData,
                                  aboutConfig: { ...formData.aboutConfig, highlights: updated },
                                });
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                              title="Remove Card"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder="Card Description"
                            value={card.description}
                            onChange={(e) => {
                              const updated = [...formData.aboutConfig.highlights];
                              updated[idx] = { ...updated[idx], description: e.target.value };
                              setFormData({
                                ...formData,
                                aboutConfig: { ...formData.aboutConfig, highlights: updated },
                              });
                            }}
                            className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* The Matruka Promise Card */}
                  <div className="space-y-3 p-3.5 rounded-xl border border-brand-teal-100 bg-brand-teal-50/40">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Promise Card Title</label>
                      <input
                        type="text"
                        value={formData.aboutConfig.promiseTitle}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            aboutConfig: { ...formData.aboutConfig, promiseTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="font-semibold text-slate-700">Promise Bullet Points</label>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              aboutConfig: {
                                ...formData.aboutConfig,
                                promiseItems: [...formData.aboutConfig.promiseItems, ''],
                              },
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-teal-700 hover:text-brand-teal-800"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Point
                        </button>
                      </div>

                      {formData.aboutConfig.promiseItems.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder={`Promise point #${idx + 1}`}
                            value={item}
                            onChange={(e) => {
                              const updated = [...formData.aboutConfig.promiseItems];
                              updated[idx] = e.target.value;
                              setFormData({
                                ...formData,
                                aboutConfig: { ...formData.aboutConfig, promiseItems: updated },
                              });
                            }}
                            className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = formData.aboutConfig.promiseItems.filter((_, i) => i !== idx);
                              setFormData({
                                ...formData,
                                aboutConfig: { ...formData.aboutConfig, promiseItems: updated },
                              });
                            }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                            title="Remove Point"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Button Text</label>
                        <input
                          type="text"
                          value={formData.aboutConfig.promiseButtonText}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              aboutConfig: { ...formData.aboutConfig, promiseButtonText: e.target.value },
                            })
                          }
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Button Link</label>
                        <input
                          type="text"
                          value={formData.aboutConfig.promiseButtonUrl}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              aboutConfig: { ...formData.aboutConfig, promiseButtonUrl: e.target.value },
                            })
                          }
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-teal-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPage(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-teal-600 hover:bg-brand-teal-700 text-white font-semibold rounded-xl shadow"
                >
                  Save Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

