'use client';

import { useState } from 'react';
import { X, PlayCircle } from 'lucide-react';
import { extractYouTubeId } from '@/lib/utils';

export default function GalleryClient({ albums = [], items = [] }) {
  const [selectedAlbum, setSelectedAlbum] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);

  const filtered =
    selectedAlbum === 'all'
      ? items
      : items.filter((i) => i.album?._id === selectedAlbum || i.album === selectedAlbum);

  return (
    <div className="space-y-10">
      {/* Album Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedAlbum('all')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition ${
            selectedAlbum === 'all'
              ? 'bg-[#263746] text-white'
              : 'bg-white border border-gray-200 text-[#505B63] hover:border-[#C5A46D]'
          }`}
        >
          All Media
        </button>
        {albums.map((album) => (
          <button
            key={album._id}
            type="button"
            onClick={() => setSelectedAlbum(album._id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              selectedAlbum === album._id
                ? 'bg-[#263746] text-white'
                : 'bg-white border border-gray-200 text-[#505B63] hover:border-[#C5A46D]'
            }`}
          >
            {album.title}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-[#505B63] py-12">
          No photographs or videos in this album yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const ytId = item.youtubeId || (item.type === 'video' ? extractYouTubeId(item.url) : '');
            return (
              <button
                key={item._id}
                type="button"
                onClick={() => setLightboxItem({ ...item, ytId })}
                className="group text-left bg-white rounded-xl overflow-hidden border border-gray-200/80 hover:border-[#C5A46D] transition"
              >
                <div className="aspect-[4/3] bg-[#F1F2F0] relative overflow-hidden">
                  {item.type === 'video' && ytId ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                        alt={item.title || 'Parish Video'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <PlayCircle className="w-12 h-12 text-white" />
                      </div>
                    </>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.title || 'Parish Photograph'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </div>
                {(item.title || item.caption) && (
                  <div className="p-4">
                    {item.title && (
                      <p className="text-sm font-semibold text-[#263746]">{item.title}</p>
                    )}
                    {item.caption && (
                      <p className="text-xs text-[#505B63] mt-1 line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 text-white/80 hover:text-white"
          >
            <X className="w-7 h-7" />
          </button>

          <div
            className="max-w-4xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxItem.type === 'video' && lightboxItem.ytId ? (
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${lightboxItem.ytId}?autoplay=1`}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  title={lightboxItem.title || 'Parish Video'}
                />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={lightboxItem.url}
                alt={lightboxItem.title || 'Parish Photograph'}
                className="max-h-[80vh] mx-auto rounded-lg object-contain"
              />
            )}
            {(lightboxItem.title || lightboxItem.caption) && (
              <div className="text-center text-white">
                {lightboxItem.title && <p className="font-medium">{lightboxItem.title}</p>}
                {lightboxItem.caption && (
                  <p className="text-sm text-white/75 mt-1">{lightboxItem.caption}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
