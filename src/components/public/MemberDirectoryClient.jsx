'use client';

import { useState, useMemo } from 'react';
import { Search, Users, MapPin, Phone, Mail } from 'lucide-react';

export default function MemberDirectoryClient({ members = [] }) {
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');

  const areas = useMemo(() => {
    const set = new Set(members.map((m) => m.area).filter(Boolean));
    return Array.from(set).sort();
  }, [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (areaFilter !== 'all' && m.area !== areaFilter) return false;
      if (!q) return true;
      return (
        m.fullName?.toLowerCase().includes(q) ||
        m.familyName?.toLowerCase().includes(q) ||
        m.area?.toLowerCase().includes(q) ||
        m.membershipId?.toLowerCase().includes(q)
      );
    });
  }, [members, query, areaFilter]);

  return (
    <div className="space-y-6">
      {/* Search & Area Filter */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by member name, family name, or prayer group..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
          />
        </div>
        {areas.length > 0 && (
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
          >
            <option value="all">All Prayer Groups / Areas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-2">
          <Users className="w-8 h-8 text-[#C5A46D] mx-auto" />
          <p className="text-sm text-[#505B63]">
            {members.length === 0
              ? 'No public directory entries have been published yet.'
              : 'No members match your search.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((m) => (
            <div
              key={m._id}
              className="bg-white p-5 rounded-xl border border-gray-200/80 space-y-2.5"
            >
              <div>
                <h2 className="text-base font-semibold text-[#263746]">{m.fullName}</h2>
                {m.familyName && (
                  <p className="text-xs font-medium text-[#C5A46D]">{m.familyName}</p>
                )}
              </div>

              <div className="space-y-1 text-xs text-[#505B63] pt-2 border-t border-gray-100">
                {m.area && (
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                    <span>{m.area}</span>
                  </p>
                )}
                {m.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                    <span>{m.phone}</span>
                  </p>
                )}
                {m.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                    <span className="truncate">{m.email}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
