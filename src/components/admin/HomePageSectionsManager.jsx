'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Edit2,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  Send,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import FileUploadField from './FileUploadField';
import RichTextEditor from './RichTextEditor';
import PageSectionsRenderer from '../public/PageSectionsRenderer';

export default function HomePageSectionsManager() {
  const [homeDoc, setHomeDoc] = useState(null);
  const [sections, setSections] = useState([]);
  const [hasDraft, setHasDraft] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const loadHome = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/pages?slug=home');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load homepage sections');
      const doc = (data.items || [])[0];
      if (doc) {
        setHomeDoc(doc);
        setHasDraft(Boolean(doc.hasUnpublishedChanges));
        const src = doc.hasUnpublishedChanges && doc.draftData ? doc.draftData : doc;
        const sorted = [...(src.sections || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
        setSections(sorted);
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  async function saveAll(mode, nextSections = sections) {
    if (!homeDoc) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/pages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: homeDoc._id,
          slug: 'home',
          eyebrow: homeDoc.eyebrow || 'Bahrain Mar Thoma Parish',
          title: homeDoc.title || 'Home',
          subtitle: homeDoc.subtitle || '',
          metaTitle: homeDoc.metaTitle || '',
          metaDescription: homeDoc.metaDescription || '',
          content: homeDoc.content || '',
          sections: nextSections.map((s, i) => ({ ...s, order: i + 1 })),
          isPublished: true,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save homepage');
      showToast(
        'success',
        mode === 'draft'
          ? 'Homepage changes saved as draft. Live homepage is unchanged.'
          : 'Homepage sections published to the live website.'
      );
      loadHome();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  const addSection = () => {
    const newSec = {
      sectionId: `custom-${Date.now().toString(36)}`,
      sectionType: 'split',
      eyebrow: 'New Section',
      heading: 'Section Heading',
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
      order: sections.length + 1,
      isEnabled: true,
    };
    const next = [...sections, newSec];
    setSections(next);
    setEditingIndex(next.length - 1);
  };

  const duplicateSection = (idx) => {
    const src = sections[idx];
    const copy = {
      ...src,
      _id: undefined,
      sectionId: `${src.sectionId || 'section'}-copy-${Date.now().toString(36).slice(-3)}`,
      heading: src.heading ? `${src.heading} (Copy)` : 'Copied Section',
    };
    const next = [...sections];
    next.splice(idx + 1, 0, copy);
    setSections(next.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const deleteSection = (idx) => {
    if (!confirm(`Delete section "${sections[idx]?.heading || sections[idx]?.sectionId}"?`)) return;
    const next = sections.filter((_, i) => i !== idx).map((s, i) => ({ ...s, order: i + 1 }));
    setSections(next);
    if (editingIndex === idx) setEditingIndex(null);
  };

  const moveSection = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setSections(next.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const toggleEnabled = (idx) => {
    setSections((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, isEnabled: s.isEnabled === false } : s))
    );
  };

  const updateEditingField = (key, val) => {
    if (editingIndex === null) return;
    setSections((prev) =>
      prev.map((s, i) => (i === editingIndex ? { ...s, [key]: val } : s))
    );
  };

  const editingSection = editingIndex !== null ? sections[editingIndex] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-2xl font-semibold text-[#263746]">Home Page Sections</h2>
            {hasDraft && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                Unpublished Draft
              </span>
            )}
          </div>
          <p className="text-sm text-[#505B63] mt-1">
            Manage headings, descriptions, images, buttons, visibility, and display order for every homepage section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-xs font-medium text-[#263746] hover:bg-[#FAFAF8]"
          >
            <Plus className="w-4 h-4 text-[#C5A46D]" />
            Add Section
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-300 bg-white text-xs font-medium text-[#263746] hover:bg-[#FAFAF8]"
          >
            <Eye className="w-4 h-4 text-[#C5A46D]" />
            Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveAll('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#263746] text-xs font-medium text-[#263746] hover:bg-[#FAFAF8] disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveAll('publish')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#263746] text-white text-xs font-medium hover:bg-[#1c2935] disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-[#C5A46D]" />}
            Publish Changes
          </button>
        </div>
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

      {/* Quick link to Announcements Module */}
      <div className="bg-[#FAFAF8] border border-gray-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#505B63]">
        <span>
          Flash ticker announcements are managed in the existing{' '}
          <strong className="text-[#263746]">Announcements &amp; Ticker</strong> module; hero slides &amp; worship timings are in the tabs above.
        </span>
        <Link
          href="/admin/announcements"
          className="inline-flex items-center gap-1 font-semibold text-[#263746] hover:text-[#C5A46D]"
        >
          Manage Announcements <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Sections List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-[#505B63]">Loading homepage sections...</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {sections.map((sec, idx) => (
              <div key={sec._id || sec.sectionId || idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#C5A46D] w-6">#{idx + 1}</span>
                    <span className="text-sm font-semibold text-[#263746] truncate">
                      {sec.heading || sec.eyebrow || sec.sectionId}
                    </span>
                    <span className="text-[11px] text-[#505B63] bg-[#F1F2F0] px-2 py-0.5 rounded">
                      {sec.sectionId}
                    </span>
                    {sec.isEnabled === false && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-500">
                        Disabled
                      </span>
                    )}
                  </div>
                  {(sec.eyebrow || sec.description) && (
                    <p className="text-xs text-[#505B63] pl-8 line-clamp-1">
                      {sec.eyebrow ? `${sec.eyebrow} — ` : ''}
                      {sec.description || sec.subtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746] disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746] disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEnabled(idx)}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746]"
                    title={sec.isEnabled !== false ? 'Disable Section' : 'Enable Section'}
                  >
                    {sec.isEnabled !== false ? (
                      <Eye className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateSection(idx)}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746]"
                    title="Duplicate Section"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingIndex(idx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-gray-200 text-xs font-medium text-[#263746] hover:bg-[#FAFAF8]"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-[#C5A46D]" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSection(idx)}
                    className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50"
                    title="Delete Section"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Section Modal */}
      {editingSection && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#263746]">
                  Edit Section: {editingSection.heading || editingSection.sectionId}
                </h3>
                <p className="text-xs text-[#505B63]">
                  Identifier: <span className="font-mono">{editingSection.sectionId}</span>
                </p>
              </div>
              <button type="button" onClick={() => setEditingIndex(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Eyebrow / Small Heading</label>
                  <input
                    type="text"
                    value={editingSection.eyebrow || ''}
                    onChange={(e) => updateEditingField('eyebrow', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Main Heading</label>
                  <input
                    type="text"
                    value={editingSection.heading || ''}
                    onChange={(e) => updateEditingField('heading', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Subtitle</label>
                  <input
                    type="text"
                    value={editingSection.subtitle || ''}
                    onChange={(e) => updateEditingField('subtitle', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#263746]">Description</label>
                <textarea
                  rows={3}
                  value={editingSection.description || ''}
                  onChange={(e) => updateEditingField('description', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                />
              </div>

              <RichTextEditor
                label="Rich Text Content / Additional Paragraph"
                value={editingSection.body || ''}
                onChange={(html) => updateEditingField('body', html)}
                minHeight="120px"
              />

              <FileUploadField
                label="Section Image"
                value={editingSection.imageUrl || ''}
                onChange={(url) => updateEditingField('imageUrl', url)}
                folder="bahrain-parish/homepage"
              />

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Image Alt Text"
                  value={editingSection.imageAlt || ''}
                  onChange={(e) => updateEditingField('imageAlt', e.target.value)}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Image Caption"
                  value={editingSection.imageCaption || ''}
                  onChange={(e) => updateEditingField('imageCaption', e.target.value)}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg"
                />
                <select
                  value={editingSection.imagePosition || 'right'}
                  onChange={(e) => updateEditingField('imagePosition', e.target.value)}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg"
                >
                  <option value="right">Image Right</option>
                  <option value="left">Image Left</option>
                  <option value="top">Image Top</option>
                  <option value="none">No Image</option>
                </select>
                <select
                  value={editingSection.backgroundStyle || 'white'}
                  onChange={(e) => updateEditingField('backgroundStyle', e.target.value)}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg"
                >
                  <option value="white">White Background</option>
                  <option value="offwhite">Off-White Background</option>
                  <option value="grey">Light Grey Background</option>
                  <option value="slate">Deep Slate Background</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Button Label</label>
                  <input
                    type="text"
                    value={editingSection.buttonLabel || ''}
                    onChange={(e) => updateEditingField('buttonLabel', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Button Destination Link</label>
                  <input
                    type="text"
                    value={editingSection.buttonLink || ''}
                    onChange={(e) => updateEditingField('buttonLink', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#263746]">
                <input
                  type="checkbox"
                  checked={editingSection.isEnabled !== false}
                  onChange={(e) => updateEditingField('isEnabled', e.target.checked)}
                />
                Section Visible on Homepage
              </label>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-2 bg-white">
              <button
                type="button"
                onClick={() => setEditingIndex(null)}
                className="px-4 py-2 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935]"
              >
                Done Editing Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#263746]">Homepage Sections Preview</h3>
              <button type="button" onClick={() => setPreviewOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-[#FAFAF8]">
              <PageSectionsRenderer sections={sections} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
