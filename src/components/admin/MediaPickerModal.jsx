'use client';

import { useState, useEffect, useCallback } from 'react';
import { Search, X, Image as ImageIcon, FileText, Check } from 'lucide-react';

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
  resourceType = 'image',
}) {
  const [items, setItems] = useState([]);
  const [folders, setFolders] = useState([]);
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('all');
  const [loading, setLoading] = useState(false);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (folder !== 'all') params.set('folder', folder);
      if (resourceType && resourceType !== 'all') params.set('resourceType', resourceType);

      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setItems(data.items || []);
        setFolders(data.folders || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, folder, resourceType]);

  useEffect(() => {
    if (open) loadMedia();
  }, [open, loadMedia]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[#263746]">Choose from Media Library</h3>
            <p className="text-xs text-[#505B63]">Select an existing uploaded file to reuse.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-gray-100 flex flex-col sm:flex-row gap-3 bg-[#FAFAF8]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by filename, title, or alt text..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
            />
          </div>
          <select
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
          >
            <option value="all">All Folders</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="text-sm text-[#505B63] text-center py-10">Loading media...</p>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <ImageIcon className="w-8 h-8 text-gray-300 mx-auto" />
              <p className="text-sm text-[#505B63]">No matching media found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group text-left rounded-xl border border-gray-200 hover:border-[#C5A46D] overflow-hidden bg-white transition flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#F1F2F0] relative overflow-hidden flex items-center justify-center">
                    {item.resourceType === 'image' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.altText || item.filename}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <FileText className="w-8 h-8 text-[#C5A46D]" />
                    )}
                    <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#263746] text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-[#263746] truncate">
                      {item.title || item.filename}
                    </p>
                    <p className="text-[11px] text-[#505B63] truncate">{item.folder}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
