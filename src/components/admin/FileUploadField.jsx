'use client';

import { useState } from 'react';
import { Upload, X, FileText, Loader2 } from 'lucide-react';

export default function FileUploadField({
  label,
  value,
  onChange,
  accept = 'image/*',
  folder = 'bahrain-parish',
  isDocument = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }
      onChange(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-[#263746]">{label}</label>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={isDocument ? 'Document URL or upload file...' : 'Image URL or upload file...'}
          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
        />
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#263746] text-white text-sm font-medium cursor-pointer hover:bg-[#1d2a36] transition shrink-0">
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload
            </>
          )}
          <input
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            disabled={uploading}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
            title="Clear"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {value && !isDocument && (
        <div className="mt-2 relative w-40 h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}

      {value && isDocument && (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-[#263746] underline mt-1"
        >
          <FileText className="w-3.5 h-3.5 text-[#C5A46D]" />
          View uploaded document
        </a>
      )}
    </div>
  );
}
