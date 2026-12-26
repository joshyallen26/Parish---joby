'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ChevronDown,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const EXISTING_ROUTES = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Parish History', href: '/about#history' },
  { label: 'Parish Leadership', href: '/leadership' },
  { label: 'Vicar', href: '/leadership?category=vicar' },
  { label: 'Assistant Vicar', href: '/leadership?category=assistant_vicar' },
  { label: 'Bishops', href: '/leadership?category=bishops' },
  { label: 'Office Bearers', href: '/leadership?category=office_bearers' },
  { label: 'Ministries', href: '/ministries' },
  { label: 'Yuvajana Sakhyam', href: '/ministries/yuvajana-sakhyam' },
  { label: 'Sunday School', href: '/ministries/sunday-school' },
  { label: 'Sevika Sangham', href: '/ministries/sevika-sangham' },
  { label: 'Edavaka Mission', href: '/ministries/edavaka-mission' },
  { label: 'Choir', href: '/ministries/choir' },
  { label: 'Senior Citizens', href: '/ministries/senior-citizens' },
  { label: 'Word of God', href: '/word-of-god' },
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Parish Newsletters', href: '/newsletters' },
  { label: 'Parish Forms', href: '/parish-forms' },
  { label: 'Upcoming Church Calendar', href: '/church-calendar' },
  { label: 'Member Directory', href: '/member-directory' },
  { label: 'Contact', href: '/contact' },
  { label: 'Watch Live', href: '/watch-live' },
];

export default function AdminNavigationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    label: '',
    href: '/',
    type: 'link',
    openInNewTab: false,
    order: 1,
    isEnabled: true,
    children: [],
  });

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/navigation');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load navigation');
      setItems(data.items || []);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function openCreate() {
    setEditing(null);
    setForm({
      label: '',
      href: '/',
      type: 'link',
      openInNewTab: false,
      order: items.length + 1,
      isEnabled: true,
      children: [],
    });
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      label: item.label || '',
      href: item.href || '/',
      type: item.type || 'link',
      openInNewTab: Boolean(item.openInNewTab),
      order: item.order ?? 0,
      isEnabled: item.isEnabled !== false,
      children: (item.children || []).map((c, idx) => ({
        label: c.label || '',
        href: c.href || '/',
        openInNewTab: Boolean(c.openInNewTab),
        order: c.order ?? idx + 1,
        isEnabled: c.isEnabled !== false,
      })),
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editing ? 'PUT' : 'POST';
      const payload = editing ? { ...form, id: editing._id } : form;
      const res = await fetch('/api/admin/navigation', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save menu');
      showToast('success', editing ? 'Menu updated.' : 'Menu added.');
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete menu "${item.label}"?`)) return;
    try {
      const res = await fetch(`/api/admin/navigation?id=${item._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      showToast('success', 'Menu item deleted.');
      fetchItems();
    } catch (err) {
      showToast('error', err.message);
    }
  }

  async function toggleEnabled(item) {
    try {
      const res = await fetch('/api/admin/navigation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, id: item._id, isEnabled: !item.isEnabled }),
      });
      if (!res.ok) throw new Error('Failed to update');
      fetchItems();
    } catch (err) {
      showToast('error', err.message);
    }
  }

  async function moveItem(index, dir) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reorder = copy.map((it, idx) => ({ id: it._id, order: idx + 1 }));
    setItems(copy.map((it, idx) => ({ ...it, order: idx + 1 })));
    await fetch('/api/admin/navigation', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reorder }),
    });
    fetchItems();
  }

  const addSubmenu = () => {
    setForm((prev) => ({
      ...prev,
      type: 'dropdown',
      children: [
        ...prev.children,
        {
          label: '',
          href: '/',
          openInNewTab: false,
          order: prev.children.length + 1,
          isEnabled: true,
        },
      ],
    }));
  };

  const updateSubmenu = (idx, key, val) => {
    setForm((prev) => {
      const next = [...prev.children];
      next[idx] = { ...next[idx], [key]: val };
      return { ...prev, children: next };
    });
  };

  const moveSubmenu = (idx, dir) => {
    setForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.children.length) return prev;
      const next = [...prev.children];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        children: next.map((c, i) => ({ ...c, order: i + 1 })),
      };
    });
  };

  const removeSubmenu = (idx) => {
    setForm((prev) => ({
      ...prev,
      children: prev.children.filter((_, i) => i !== idx),
    }));
  };

  const enabledItems = items.filter((i) => i.isEnabled !== false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#263746]">Navigation Menu Management</h2>
          <p className="text-sm text-[#505B63] mt-1">
            Add, rename, reorder, enable/disable main menus and submenus without modifying code.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition shrink-0"
        >
          <Plus className="w-4 h-4 text-[#C5A46D]" />
          Add Menu Item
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
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.message}
        </div>
      )}

      {/* Live Navbar Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
          Live Navbar Preview
        </p>
        <div className="bg-[#FAFAF8] border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between gap-3 overflow-x-auto">
          <span className="text-xs font-semibold text-[#263746] whitespace-nowrap">
            Bahrain Mar Thoma Parish
          </span>
          <div className="flex items-center gap-3 text-xs font-medium text-[#263746]">
            {enabledItems.map((it) => (
              <span key={it._id} className="inline-flex items-center gap-1 whitespace-nowrap">
                {it.label}
                {it.type === 'dropdown' && (it.children || []).some((c) => c.isEnabled !== false) && (
                  <ChevronDown className="w-3 h-3 text-[#C5A46D]" />
                )}
              </span>
            ))}
          </div>
          <span className="text-xs font-semibold text-[#C5A46D] whitespace-nowrap">
            Watch Live
          </span>
        </div>
      </div>

      {/* Menu List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-[#505B63]">Loading navigation items...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-sm text-[#505B63]">No navigation items configured.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item, idx) => (
              <div key={item._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#C5A46D] w-6">#{idx + 1}</span>
                    <span className="text-sm font-semibold text-[#263746]">{item.label}</span>
                    <span className="text-xs text-[#505B63] bg-[#F1F2F0] px-2 py-0.5 rounded">
                      {item.href}
                    </span>
                    <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-[#FAFAF8] border border-gray-200 text-[#505B63]">
                      {item.type === 'dropdown' ? `Dropdown (${item.children?.length || 0})` : 'Direct Link'}
                    </span>
                    {!item.isEnabled && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-500">
                        Hidden
                      </span>
                    )}
                  </div>
                  {item.children?.length > 0 && (
                    <p className="text-xs text-[#505B63] pl-8">
                      Submenus: {item.children.map((c) => c.label).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746] disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746] disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEnabled(item)}
                    className="p-1.5 rounded border border-gray-200 text-[#505B63] hover:text-[#263746]"
                    title={item.isEnabled ? 'Disable' : 'Enable'}
                  >
                    {item.isEnabled ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="p-1.5 rounded border border-gray-200 text-[#263746] hover:bg-[#FAFAF8]"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-1.5 rounded border border-gray-200 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <h3 className="text-lg font-semibold text-[#263746]">
                {editing ? `Edit Menu: ${editing.label}` : 'Add Menu Item'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Menu Label</label>
                  <input
                    type="text"
                    required
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Menu Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  >
                    <option value="link">Direct Page Link</option>
                    <option value="dropdown">Dropdown Menu</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Assign Existing Page</label>
                  <select
                    value={EXISTING_ROUTES.some((r) => r.href === form.href) ? form.href : ''}
                    onChange={(e) => e.target.value && setForm({ ...form, href: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  >
                    <option value="">-- Custom / External URL --</option>
                    {EXISTING_ROUTES.map((r) => (
                      <option key={r.href} value={r.href}>
                        {r.label} ({r.href})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#263746]">Destination URL / Path</label>
                  <input
                    type="text"
                    required
                    value={form.href}
                    onChange={(e) => setForm({ ...form, href: e.target.value })}
                    placeholder="/about or https://..."
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isEnabled}
                    onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
                  />
                  Enabled (Visible in Navbar)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.openInNewTab}
                    onChange={(e) => setForm({ ...form, openInNewTab: e.target.checked })}
                  />
                  Open in New Tab
                </label>
              </div>

              {/* Submenus */}
              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-[#263746]">Submenu Items</h4>
                  <button
                    type="button"
                    onClick={addSubmenu}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-medium text-[#263746] hover:bg-[#FAFAF8]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Submenu
                  </button>
                </div>

                {form.children.length === 0 ? (
                  <p className="text-xs text-[#505B63]">No submenus added.</p>
                ) : (
                  <div className="space-y-3">
                    {form.children.map((sub, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-[#FAFAF8] border border-gray-200 space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Submenu Label"
                            value={sub.label}
                            onChange={(e) => updateSubmenu(idx, 'label', e.target.value)}
                            className="px-2.5 py-1.5 text-sm border border-gray-300 rounded-md bg-white"
                          />
                          <div className="flex gap-1.5">
                            <select
                              value={EXISTING_ROUTES.some((r) => r.href === sub.href) ? sub.href : ''}
                              onChange={(e) => e.target.value && updateSubmenu(idx, 'href', e.target.value)}
                              className="flex-1 px-2 py-1.5 text-xs border border-gray-300 rounded-md bg-white"
                            >
                              <option value="">Custom URL...</option>
                              {EXISTING_ROUTES.map((r) => (
                                <option key={r.href} value={r.href}>
                                  {r.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              required
                              placeholder="/path"
                              value={sub.href}
                              onChange={(e) => updateSubmenu(idx, 'href', e.target.value)}
                              className="flex-1 px-2.5 py-1.5 text-xs border border-gray-300 rounded-md bg-white"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-4">
                            <label className="inline-flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={sub.isEnabled !== false}
                                onChange={(e) => updateSubmenu(idx, 'isEnabled', e.target.checked)}
                              />
                              Enabled
                            </label>
                            <label className="inline-flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={Boolean(sub.openInNewTab)}
                                onChange={(e) => updateSubmenu(idx, 'openInNewTab', e.target.checked)}
                              />
                              New Tab
                            </label>
                          </div>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => moveSubmenu(idx, -1)} className="p-1 text-gray-500 hover:text-[#263746]">
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => moveSubmenu(idx, 1)} className="p-1 text-gray-500 hover:text-[#263746]">
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => removeSubmenu(idx)} className="p-1 text-red-600 hover:text-red-700">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-[#505B63]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
