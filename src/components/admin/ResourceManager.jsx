'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import FileUploadField from './FileUploadField';

export default function ResourceManager({
  title,
  description,
  endpoint,
  fields = [],
  columns = [],
  statusFilter = true,
  categoryOptions = null,
  allowCreate = true,
  allowDelete = true,
  publishField = 'isPublished',
  defaultValues = {},
  folder = 'bahrain-parish',
}) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
      });
      if (search.trim()) params.set('q', search.trim());
      if (status !== 'all') params.set('status', status);
      if (category !== 'all') params.set('category', category);

      const res = await fetch(`${endpoint}?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load data');
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, search, status, category]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function openCreate() {
    setEditingItem(null);
    const initial = { ...defaultValues };
    fields.forEach((f) => {
      if (initial[f.name] === undefined) {
        if (f.type === 'checkbox') initial[f.name] = f.defaultValue ?? true;
        else if (f.type === 'number') initial[f.name] = f.defaultValue ?? 0;
        else if (f.type === 'array') initial[f.name] = [];
        else initial[f.name] = f.defaultValue ?? '';
      }
    });
    setFormData(initial);
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditingItem(item);
    const copy = { ...item };
    fields.forEach((f) => {
      if (f.type === 'date' && copy[f.name]) {
        copy[f.name] = new Date(copy[f.name]).toISOString().split('T')[0];
      }
      if (f.type === 'select' && typeof copy[f.name] === 'object' && copy[f.name]?._id) {
        copy[f.name] = copy[f.name]._id;
      }
      if (f.type === 'array' && Array.isArray(copy[f.name])) {
        copy[f.name] = copy[f.name].join('\n');
      }
    });
    setFormData(copy);
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formData };
      fields.forEach((f) => {
        if (f.type === 'array' && typeof payload[f.name] === 'string') {
          payload[f.name] = payload[f.name]
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
        }
        if (f.type === 'number') {
          payload[f.name] = Number(payload[f.name] || 0);
        }
        if (f.type === 'select' && payload[f.name] === '') {
          delete payload[f.name];
        }
      });

      const method = editingItem ? 'PUT' : 'POST';
      if (editingItem) payload.id = editingItem._id;

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');

      showToast('success', editingItem ? 'Record updated successfully.' : 'Record created successfully.');
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(item) {
    if (!publishField) return;
    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item._id,
          [publishField]: !item[publishField],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');
      showToast('success', !item[publishField] ? 'Published successfully.' : 'Unpublished successfully.');
      fetchItems();
    } catch (err) {
      showToast('error', err.message);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${endpoint}?id=${deleteTarget._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      showToast('success', 'Record deleted.');
      setDeleteTarget(null);
      fetchItems();
    } catch (err) {
      showToast('error', err.message);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-[#263746] text-white border border-[#C5A46D]'
              : 'bg-red-600 text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#C5A46D]" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#263746]">{title}</h2>
          {description && <p className="text-sm text-[#505B63] mt-1">{description}</p>}
        </div>
        {allowCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition"
          >
            <Plus className="w-4 h-4 text-[#C5A46D]" />
            Add New
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
          />
        </div>

        {statusFilter && (
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
          >
            <option value="all">All Status</option>
            <option value="published">Published / Active</option>
            <option value="unpublished">Draft / Inactive</option>
          </select>
        )}

        {categoryOptions && (
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
          >
            <option value="all">All Categories</option>
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F1F2F0] border-b border-gray-200 text-xs uppercase tracking-wider text-[#505B63]">
                {columns.map((col) => (
                  <th key={col.key} className="py-3.5 px-4 font-semibold">
                    {col.label}
                  </th>
                ))}
                {publishField && <th className="py-3.5 px-4 font-semibold">Status</th>}
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 2} className="py-12 text-center text-[#505B63]">
                    <Loader2 className="w-5 h-5 animate-spin inline-block mr-2" />
                    Loading records...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} className="py-12 text-center text-[#505B63]">
                    No records found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-[#FAFAF8]">
                    {columns.map((col) => (
                      <td key={col.key} className="py-3.5 px-4 text-[#263746]">
                        {col.render ? col.render(item) : item[col.key] || '—'}
                      </td>
                    ))}
                    {publishField && (
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => togglePublish(item)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                            item[publishField]
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-100 text-gray-600 border border-gray-200'
                          }`}
                        >
                          {item[publishField] ? (
                            <>
                              <Eye className="w-3 h-3" /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" /> Hidden
                            </>
                          )}
                        </button>
                      </td>
                    )}
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-[#263746] hover:bg-[#F1F2F0]"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      {allowDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-xs text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between text-xs text-[#505B63]">
          <span>
            Total: <strong>{total}</strong> records (Page {page} of {totalPages})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded border border-gray-200 disabled:opacity-40 hover:bg-[#F1F2F0]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded border border-gray-200 disabled:opacity-40 hover:bg-[#F1F2F0]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#263746]">
                {editingItem ? `Edit ${title}` : `Add ${title}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              {fields.map((field) => {
                const val = formData[field.name] ?? '';
                if (field.type === 'image' || field.type === 'document') {
                  return (
                    <FileUploadField
                      key={field.name}
                      label={field.label}
                      value={val}
                      onChange={(url) => setFormData({ ...formData, [field.name]: url })}
                      accept={
                        field.type === 'document'
                          ? '.pdf,.doc,.docx,application/pdf'
                          : 'image/*'
                      }
                      isDocument={field.type === 'document'}
                      folder={folder}
                    />
                  );
                }

                if (field.type === 'textarea' || field.type === 'array') {
                  return (
                    <div key={field.name} className="space-y-1">
                      <label className="block text-sm font-medium text-[#263746]">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <textarea
                        rows={field.rows || 4}
                        required={field.required}
                        value={val}
                        placeholder={field.placeholder || (field.type === 'array' ? 'One item per line' : '')}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
                      />
                    </div>
                  );
                }

                if (field.type === 'select') {
                  return (
                    <div key={field.name} className="space-y-1">
                      <label className="block text-sm font-medium text-[#263746]">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <select
                        required={field.required}
                        value={val}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
                      >
                        <option value="">Select...</option>
                        {(field.options || []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === 'checkbox') {
                  return (
                    <label key={field.name} className="flex items-center gap-2.5 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.checked })}
                        className="w-4 h-4 accent-[#263746] rounded"
                      />
                      <span className="text-sm font-medium text-[#263746]">{field.label}</span>
                    </label>
                  );
                }

                return (
                  <div key={field.name} className="space-y-1">
                    <label className="block text-sm font-medium text-[#263746]">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    <input
                      type={field.type || 'text'}
                      required={field.required && !(editingItem && field.type === 'password')}
                      value={val}
                      placeholder={field.placeholder || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
                    />
                  </div>
                );
              })}

              <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-[#505B63] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingItem ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-semibold text-[#263746]">Confirm Deletion</h3>
            <p className="text-sm text-[#505B63]">
              Are you sure you want to permanently delete{' '}
              <strong>
                {deleteTarget.title || deleteTarget.name || deleteTarget.serviceName || 'this record'}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-[#505B63]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
