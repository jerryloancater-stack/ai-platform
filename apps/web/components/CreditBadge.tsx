'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CreditData {
  balance: number;
  plan: string;
}

export default function CreditBadge() {
  const [credits, setCredits] = useState<CreditData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCredits = async () => {
      try {
        const res = await fetch('/api/credits');
        if (res.ok) {
          const data = await res.json();
          setCredits({ balance: data.balance, plan: data.plan });
        }
      } catch {
        // Not logged in or error
      } finally {
        setLoading(false);
      }
    };

    fetchCredits();
  }, []);

  if (loading) {
    return (
      <div className="w-24 h-8 rounded-lg bg-white/5 shimmer" />
    );
  }

  if (!credits) {
    return (
      <Link
        href="/login"
        className="px-4 py-2 glass rounded-lg text-sm text-gray-300 hover:text-white transition-colors"
      >
        Sign in
      </Link>
    );
  }

  const isLow = credits.balance <= 2;

  return (
    <Link
      href="/dashboard?tab=credits"
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
        isLow
          ? 'bg-red-500/10 border border-red-500/20 hover:border-red-500/40'
          : 'glass hover:bg-white/10'
      }`}
    >
      <span className={`text-sm ${isLow ? 'text-red-400' : 'text-violet-400'}`}>⚡</span>
      <span className={`text-sm font-semibold ${isLow ? 'text-red-400' : 'text-white'}`}>
        {credits.balance === 999999 ? '∞' : credits.balance}
      </span>
      <span className="text-xs text-gray-500 hidden sm:block">credits</span>
      {credits.plan !== 'free' && (
        <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400 capitalize hidden sm:block">
          {credits.plan}
        </span>
      )}
      {isLow && (
        <span className="text-xs text-red-400 hidden sm:block">Top up →</span>
      )}
    </Link>
  );
}
