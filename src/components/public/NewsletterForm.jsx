'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/public/newsletter-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed');
      setStatus({ type: 'success', message: data.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto text-center space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          className="flex-1 px-4 py-3 rounded-md bg-white border border-gray-300 text-sm text-[#263746] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-md bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Subscribe
        </button>
      </form>
      {status && (
        <p
          className={`text-sm flex items-center justify-center gap-1.5 ${
            status.type === 'success' ? 'text-emerald-700' : 'text-red-600'
          }`}
        >
          {status.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
          {status.message}
        </p>
      )}
    </div>
  );
}
