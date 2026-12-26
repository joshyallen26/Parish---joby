'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
} from 'lucide-react';
import FileUploadField from '@/components/admin/FileUploadField';
import RichTextEditor from '@/components/admin/RichTextEditor';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

const SYSTEM_PAGES = [
  { slug: 'about', title: 'About Our Parish', route: '/about' },
  { slug: 'home', title: 'Home', route: '/' },
  { slug: 'leadership', title: 'Parish Leadership', route: '/leadership' },
  { slug: 'ministries', title: 'Parish Ministries', route: '/ministries' },
  { slug: 'word-of-god', title: 'Word of God', route: '/word-of-god' },
  { slug: 'events', title: 'Parish Events', route: '/events' },
  { slug: 'gallery', title: 'Parish Gallery', route: '/gallery' },
  { slug: 'messages', title: 'Parish Messages', route: '/messages' },
  { slug: 'newsletters', title: 'Parish Newsletters', route: '/newsletters' },
  { slug: 'parish-forms', title: 'Parish Forms', route: '/parish-forms' },
  { slug: 'church-calendar', title: 'Upcoming Church Calendar', route: '/church-calendar' },
  { slug: 'member-directory', title: 'Member Directory', route: '/member-directory' },
  { slug: 'contact', title: 'Contact Us', route: '/contact' },
  { slug: 'watch-live', title: 'Watch Live', route: '/watch-live' },
];

export default function AdminPagesPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [editing, setEditing] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/pages?limit=100');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load pages');
      setPages(data.items || []);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  function openEditor(pageObj) {
    setPreviewMode(false);
    const source = pageObj.hasUnpublishedChanges && pageObj.draftData ? pageObj.draftData : pageObj;
    setEditing({
      _id: pageObj._id || null,
      slug: pageObj.slug || '',
      hasUnpublishedChanges: Boolean(pageObj.hasUnpublishedChanges),
      eyebrow: source.eyebrow || '',
      title: source.title || '',
      subtitle: source.subtitle || '',
      metaTitle: source.metaTitle || '',
      metaDescription: source.metaDescription || '',
      content: source.content || '',
      imageUrl: source.imageUrl || '',
      imageAlt: source.imageAlt || '',
      imageCaption: source.imageCaption || '',
      isPublished: pageObj.isPublished !== false,
      sections: Array.isArray(source.sections) ? source.sections : [],
    });
  }

  async function savePage(mode) {
    if (!editing) return;
    if (!editing.slug?.trim() || !editing.title?.trim()) {
      showToast('error', 'Page slug and title are required.');
      return;
    }
    setSaving(true);
    try {
      const isExisting = Boolean(editing._id);
      const payload = { ...editing, mode };
      if (isExisting) payload.id = editing._id;
      else delete payload._id;

      const res = await fetch('/api/admin/pages', {
        method: isExisting ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save page');
      showToast(
        'success',
        mode === 'draft'
          ? `Draft saved for "${editing.title}". Public page remains unchanged.`
          : `Published "${editing.title}" to the live website.`
      );
      setEditing(null);
      fetchPages();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(pageObj) {
    if (!pageObj._id) return;
    if (!confirm(`Delete custom CMS record for "${pageObj.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/pages?id=${pageObj._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      showToast('success', 'Page record deleted.');
      fetchPages();
    } catch (err) {
      showToast('error', err.message);
    }
  }

  const addSection = () => {
    setEditing((prev) => ({
      ...prev,
      sections: [
        ...(prev.sections || []),
        {
          sectionId: `section-${Date.now().toString(36)}`,
          sectionType: 'split',
          eyebrow: '',
          heading: '',
          subtitle: '',
          description: '',
          body: '',
          imageUrl: '',
          imageAlt: '',
          imageCaption: '',
          imagePosition: 'right',
          buttonLabel: '',
          buttonLink: '',
          backgroundStyle: 'white',
          order: (prev.sections?.length || 0) + 1,
          isEnabled: true,
        },
      ],
    }));
  };

  const duplicateSection = (idx) => {
    setEditing((prev) => {
      const list = [...(prev.sections || [])];
      const src = list[idx];
      const copy = {
        ...src,
        _id: undefined,
        sectionId: `${src.sectionId || 'section'}-copy-${Date.now().toString(36).slice(-3)}`,
        heading: src.heading ? `${src.heading} (Copy)` : 'Copied Section',
      };
      list.splice(idx + 1, 0, copy);
      return {
        ...prev,
        sections: list.map((s, i) => ({ ...s, order: i + 1 })),
      };
    });
  };

  const updateSection = (idx, key, val) => {
    setEditing((prev) => {
      const next = [...(prev.sections || [])];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, sections: next };
    });
  };

  const moveSection = (idx, dir) => {
    setEditing((prev) => {
      const list = [...(prev.sections || [])];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return prev;
      const [moved] = list.splice(idx, 1);
      list.splice(target, 0, moved);
      return {
        ...prev,
        sections: list.map((s, i) => ({ ...s, order: i + 1 })),
      };
    });
  };

  const removeSection = (idx) => {
    if (!confirm('Delete this section?')) return;
    setEditing((prev) => ({
      ...prev,
      sections: prev.sections
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, order: i + 1 })),
    }));
  };

  const bySlug = new Map(pages.map((p) => [p.slug, p]));
  const mergedList = [
    ...SYSTEM_PAGES.map((sp) => {
      const dbPage = bySlug.get(sp.slug);
      return dbPage
        ? { ...dbPage, route: sp.route, isSystem: true }
        : { ...sp, isSystem: true, isPublished: true, sections: [] };
    }),
    ...pages
      .filter((p) => !SYSTEM_PAGES.some((sp) => sp.slug === p.slug))
      .map((p) => ({ ...p, route: `/${p.slug}`, isSystem: false })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#263746]">Page Content Management</h2>
          <p className="text-sm text-[#505B63] mt-1">
            Edit headings, SEO metadata, descriptions, rich text content, images, and sections for all website pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor({ slug: '', title: '', subtitle: '', isPublished: true, sections: [] })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition shrink-0"
        >
          <Plus className="w-4 h-4 text-[#C5A46D]" />
          New Custom Page
        </button>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      {/* Pages Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-[#505B63]">Loading pages...</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {mergedList.map((p) => (
              <div key={p.slug} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-[#263746]">{p.title}</span>
                    <span className="text-xs text-[#505B63] bg-[#F1F2F0] px-2 py-0.5 rounded">
                      {p.slug}
                    </span>
                    <span className="text-[11px] text-[#C5A46D] font-medium">
                      {p.sections?.length || 0} sections
                    </span>
                    {p.hasUnpublishedChanges && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                        Unpublished Draft
                      </span>
                    )}
                    {p._id && !p.isPublished && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-500">
                        Unpublished
                      </span>
                    )}
                  </div>
                  {p.subtitle && <p className="text-xs text-[#505B63] line-clamp-1">{p.subtitle}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditor(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-[#263746] hover:bg-[#FAFAF8]"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-[#C5A46D]" />
                    Edit Content
                  </button>
                  {p._id && !p.isSystem && (
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="p-1.5 rounded-lg border border-gray-200 text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#263746]">
                  {editing._id ? `Edit Page: ${editing.title}` : `Configure Page: ${editing.slug || 'New Page'}`}
                </h3>
                <p className="text-xs text-[#505B63]">
                  {editing.hasUnpublishedChanges
                    ? 'Showing your unpublished draft. Click "Publish Changes" to make it live.'
                    : 'Edit page settings, sections, images, and save as draft or publish.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-medium text-[#263746]"
                >
                  {previewMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[#C5A46D]" />}
                  {previewMode ? 'Back to Editor' : 'Preview'}
                </button>
                <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="flex-1 overflow-y-auto bg-[#FAFAF8]">
                <div className="bg-[#263746] text-white py-12 px-6">
                  <div className="max-w-5xl mx-auto space-y-2">
                    {editing.eyebrow && (
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                        {editing.eyebrow}
                      </p>
                    )}
                    <h1 className="text-3xl font-semibold">{editing.title}</h1>
                    {editing.subtitle && <p className="text-sm text-white/75">{editing.subtitle}</p>}
                  </div>
                </div>
                {editing.content && (
                  <div className="max-w-5xl mx-auto py-8 px-6 bg-white my-4 rounded-xl border border-gray-200">
                    <div
                      className="text-sm text-[#505B63] leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: editing.content }}
                    />
                  </div>
                )}
                <PageSectionsRenderer sections={editing.sections} />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Page Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#263746]">Slug</label>
                    <input
                      type="text"
                      required
                      disabled={Boolean(editing._id)}
                      value={editing.slug}
                      onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:bg-gray-100"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#263746]">Eyebrow Label</label>
                    <input
                      type="text"
                      value={editing.eyebrow}
                      onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
                      placeholder="e.g. Our Heritage"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#263746]">Page Title / Heading</label>
                    <input
                      type="text"
                      required
                      value={editing.title}
                      onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Page Subtitle / Intro</label>
                  <input
                    type="text"
                    value={editing.subtitle}
                    onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#263746]">SEO Meta Title</label>
                    <input
                      type="text"
                      value={editing.metaTitle}
                      onChange={(e) => setEditing({ ...editing, metaTitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#263746]">SEO Meta Description</label>
                    <input
                      type="text"
                      value={editing.metaDescription}
                      onChange={(e) => setEditing({ ...editing, metaDescription: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <FileUploadField
                  label="Featured Page Image"
                  value={editing.imageUrl}
                  onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                  folder="bahrain-parish/pages"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Image Alt Text"
                    value={editing.imageAlt}
                    onChange={(e) => setEditing({ ...editing, imageAlt: e.target.value })}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Image Caption"
                    value={editing.imageCaption}
                    onChange={(e) => setEditing({ ...editing, imageCaption: e.target.value })}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>

                <RichTextEditor
                  label="Optional Page Intro Content"
                  value={editing.content}
                  onChange={(html) => setEditing({ ...editing, content: html })}
                  minHeight="120px"
                />

                <label className="inline-flex items-center gap-2 text-sm text-[#263746]">
                  <input
                    type="checkbox"
                    checked={editing.isPublished}
                    onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                  />
                  Published (Visible on Website)
                </label>

                {/* Sections */}
                <div className="border-t border-gray-200 pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-semibold text-[#263746]">Page Content Sections</h4>
                    <button
                      type="button"
                      onClick={addSection}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-medium text-[#263746] hover:bg-[#FAFAF8]"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#C5A46D]" />
                      Add Section
                    </button>
                  </div>

                  {(editing.sections || []).map((sec, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-[#FAFAF8] border border-gray-200 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
                            Section #{idx + 1}
                          </span>
                          {sec.sectionId && (
                            <span className="text-[11px] text-[#505B63] bg-white px-2 py-0.5 rounded border border-gray-200">
                              {sec.sectionId}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1 text-xs">
                            <input
                              type="checkbox"
                              checked={sec.isEnabled !== false}
                              onChange={(e) => updateSection(idx, 'isEnabled', e.target.checked)}
                            />
                            Visible
                          </label>
                          <button type="button" onClick={() => duplicateSection(idx)} className="p-1 text-gray-500 hover:text-[#263746]" title="Duplicate Section">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => moveSection(idx, -1)} className="p-1 text-gray-500 hover:text-[#263746]" title="Move Up">
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => moveSection(idx, 1)} className="p-1 text-gray-500 hover:text-[#263746]" title="Move Down">
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => removeSection(idx)} className="p-1 text-red-600 hover:text-red-700" title="Delete Section">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          placeholder="Eyebrow / Small Heading"
                          value={sec.eyebrow || ''}
                          onChange={(e) => updateSection(idx, 'eyebrow', e.target.value)}
                          className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Main Heading"
                          value={sec.heading || ''}
                          onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                          className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Subtitle (optional)"
                          value={sec.subtitle || ''}
                          onChange={(e) => updateSection(idx, 'subtitle', e.target.value)}
                          className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
                        />
                      </div>

                      <textarea
                        rows={3}
                        placeholder="Section Description..."
                        value={sec.description || ''}
                        onChange={(e) => updateSection(idx, 'description', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
                      />

                      <RichTextEditor
                        label="Rich Text Content (optional)"
                        value={sec.body || ''}
                        onChange={(html) => updateSection(idx, 'body', html)}
                        minHeight="110px"
                      />

                      <FileUploadField
                        label="Section Image"
                        value={sec.imageUrl || ''}
                        onChange={(url) => updateSection(idx, 'imageUrl', url)}
                        folder="bahrain-parish/pages"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          placeholder="Image Alt Text"
                          value={sec.imageAlt || ''}
                          onChange={(e) => updateSection(idx, 'imageAlt', e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Image Caption"
                          value={sec.imageCaption || ''}
                          onChange={(e) => updateSection(idx, 'imageCaption', e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <select
                          value={sec.imagePosition || 'right'}
                          onChange={(e) => updateSection(idx, 'imagePosition', e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        >
                          <option value="right">Image Right</option>
                          <option value="left">Image Left</option>
                          <option value="top">Image Top</option>
                          <option value="none">No Image</option>
                        </select>
                        <select
                          value={sec.backgroundStyle || 'white'}
                          onChange={(e) => updateSection(idx, 'backgroundStyle', e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        >
                          <option value="white">White Background</option>
                          <option value="offwhite">Off-White Background</option>
                          <option value="grey">Light Grey Background</option>
                          <option value="slate">Deep Slate Background</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Button Label (optional)"
                          value={sec.buttonLabel || ''}
                          onChange={(e) => updateSection(idx, 'buttonLabel', e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Button Link (e.g. /contact)"
                          value={sec.buttonLink || ''}
                          onChange={(e) => updateSection(idx, 'buttonLink', e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="px-6 py-4 border-t border-gray-200 flex flex-wrap items-center justify-end gap-2 bg-white">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-[#505B63]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => savePage('draft')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#263746] text-[#263746] text-sm font-medium hover:bg-[#FAFAF8] disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => savePage('publish')}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-[#C5A46D]" />}
                Publish Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
