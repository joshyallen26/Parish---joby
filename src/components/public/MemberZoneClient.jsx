'use client';

import { useState, useEffect, useCallback } from 'react';
import { Lock, LogOut, FileDown, Newspaper, Calendar, Users, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function MemberZoneClient({ initialMember }) {
  const [member, setMember] = useState(initialMember);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resources, setResources] = useState(null);

  const loadResources = useCallback(async () => {
    try {
      const res = await fetch('/api/public/member-zone');
      if (res.ok) {
        const data = await res.json();
        setResources(data);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (member) {
      loadResources();
    }
  }, [member, loadResources]);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/member/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign in failed');
      setMember(data.member);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/member/logout', { method: 'POST' });
    setMember(null);
    setResources(null);
  }

  if (!member) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#263746] text-[#C5A46D] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold text-[#263746]">Member Zone Sign In</h2>
          <p className="text-sm text-[#505B63]">
            Access parish newsletters, downloadable forms, church calendar, and the authorised member directory.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Registered Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Access Member Zone
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
            Welcome Back
          </p>
          <h2 className="text-xl font-semibold text-[#263746]">{member.fullName}</h2>
          <p className="text-xs text-[#505B63]">
            {member.email} {member.membershipId ? `· ID: ${member.membershipId}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-sm text-[#263746] hover:bg-[#FAFAF8]"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {!resources ? (
        <p className="text-sm text-[#505B63]">Loading member resources...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Newsletters */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
            <h3 className="text-lg font-semibold text-[#263746] flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[#C5A46D]" /> Parish Newsletters
            </h3>
            <div className="divide-y divide-gray-100">
              {resources.newsletters?.map((n) => (
                <div key={n._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#263746]">{n.title}</p>
                    <p className="text-xs text-[#505B63]">{formatDate(n.publishDate)}</p>
                  </div>
                  <a
                    href={n.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#263746] hover:text-[#C5A46D]"
                  >
                    Download PDF
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Parish Forms */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
            <h3 className="text-lg font-semibold text-[#263746] flex items-center gap-2">
              <FileDown className="w-5 h-5 text-[#C5A46D]" /> Parish Forms
            </h3>
            <div className="divide-y divide-gray-100">
              {resources.forms?.map((f) => (
                <div key={f._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#263746]">{f.title}</p>
                    <p className="text-xs text-[#505B63]">{f.category}</p>
                  </div>
                  <a
                    href={f.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#263746] hover:text-[#C5A46D]"
                  >
                    Download ({f.fileType})
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Calendar */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
            <h3 className="text-lg font-semibold text-[#263746] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#C5A46D]" /> Upcoming Church Calendar
            </h3>
            <div className="divide-y divide-gray-100">
              {resources.calendarEvents?.map((c) => (
                <div key={c._id} className="py-3">
                  <p className="text-sm font-medium text-[#263746]">{c.title}</p>
                  <p className="text-xs text-[#505B63]">
                    {formatDate(c.date)} {c.startTime ? `· ${c.startTime}` : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Authorised Member Directory */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
            <h3 className="text-lg font-semibold text-[#263746] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C5A46D]" /> Member Directory
            </h3>
            {resources.directory?.length === 0 ? (
              <p className="text-sm text-[#505B63]">No directory entries shared.</p>
            ) : (
              <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                {resources.directory?.map((m) => (
                  <div key={m._id} className="py-2.5 text-sm">
                    <p className="font-medium text-[#263746]">{m.fullName}</p>
                    <p className="text-xs text-[#505B63]">
                      {m.area ? `${m.area} · ` : ''}
                      {m.phone || m.email}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
