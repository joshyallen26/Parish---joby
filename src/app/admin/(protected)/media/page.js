'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Upload,
  Search,
  Edit2,
  Trash2,
  Copy,
  Check,
  X,
  FileText,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function AdminMediaLibraryPage() {
  const [items, setItems] = useState([]);
  const [folders, setFolders] = useState([]);
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('bahrain-parish/media');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (folder !== 'all') params.set('folder', folder);
      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load media');
      setItems(data.items || []);
      setFolders(data.folders || []);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [q, folder]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', uploadFolder || 'bahrain-parish/media');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      showToast('success', 'File uploaded to Media Library.');
      fetchMedia();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editing._id,
          filename: editing.filename,
          title: editing.title,
          altText: editing.altText,
          caption: editing.caption,
          folder: editing.folder,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update');
      showToast('success', 'Media details updated.');
      setEditing(null);
      fetchMedia();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete "${item.title || item.filename}"?`)) return;
    try {
      const res = await fetch(`/api/admin/media?id=${item._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      showToast('success', 'Media deleted.');
      fetchMedia();
    } catch (err) {
      showToast('error', err.message);
    }
  }

  function copyUrl(item) {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item._id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#263746]">Media Library</h2>
          <p className="text-sm text-[#505B63] mt-1">
            Upload, organize, edit alt text & captions, and reuse images across all website pages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            placeholder="Folder..."
            className="w-40 px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white"
          />
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium cursor-pointer hover:bg-[#1c2935] transition shrink-0">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 text-[#C5A46D]" />}
            {uploading ? 'Uploading...' : 'Upload Media'}
            <input
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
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

      {/* Search & Folder Filter */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, filename, alt text, or caption..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>
        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
        >
          <option value="all">All Folders</option>
          {folders.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <p className="text-sm text-[#505B63]">Loading media library...</p>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-2">
          <ImageIcon className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-sm text-[#505B63]">No media files found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F1F2F0] flex items-center justify-center overflow-hidden">
                {item.resourceType === 'image' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.altText || item.filename}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileText className="w-10 h-10 text-[#C5A46D]" />
                )}
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                <div className="flex-1 space-y-0.5">
                  <p className="text-sm font-semibold text-[#263746] truncate">
                    {item.title || item.filename}
                  </p>
                  <p className="text-[11px] text-[#505B63] truncate">{item.folder}</p>
                  {item.altText && (
                    <p className="text-[11px] text-gray-500 truncate">Alt: {item.altText}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => copyUrl(item)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#263746] hover:text-[#C5A46D]"
                  >
                    {copiedId === item._id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === item._id ? 'Copied' : 'Copy URL'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...item })}
                      className="p-1.5 rounded text-[#263746] hover:bg-[#FAFAF8]"
                      title="Edit Details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded text-red-600 hover:bg-red-50"
                      title="Delete Unused"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3 className="text-lg font-semibold text-[#263746]">Edit Media Details</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Display Name / Title</label>
                <input
                  type="text"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder={editing.filename}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Alt Text (SEO & Accessibility)</label>
                <input
                  type="text"
                  value={editing.altText || ''}
                  onChange={(e) => setEditing({ ...editing, altText: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Caption</label>
                <input
                  type="text"
                  value={editing.caption || ''}
                  onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#263746] mb-1">Folder / Category</label>
                <input
                  type="text"
                  value={editing.folder || ''}
                  onChange={(e) => setEditing({ ...editing, folder: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-[#505B63]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#263746] text-white text-sm font-medium"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
