'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CreditBadge from '../../components/CreditBadge';

interface Generation {
  id: string;
  prompt: string;
  enhanced_prompt: string;
  style: string;
  status: string;
  image_url: string | null;
  created_at: string;
}

interface CreditInfo {
  balance: number;
  plan: string;
  renewsAt: string | null;
}

const PLANS = [
  { id: 'starter', name: 'Starter', credits: 100, price: '$9.99/mo', priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER },
  { id: 'pro', name: 'Pro', credits: 500, price: '$29.99/mo', priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO },
  { id: 'unlimited', name: 'Unlimited', credits: -1, price: '$99.99/mo', priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_UNLIMITED },
];

export default function DashboardPage() {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'gallery' | 'credits'>('gallery');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [creditsRes, historyRes] = await Promise.all([
          fetch('/api/credits'),
          fetch('/api/generate/history'),
        ]);

        if (creditsRes.ok) {
          const creditsData = await creditsRes.json();
          setCreditInfo(creditsData);
        }

        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setGenerations(historyData.generations || []);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleUpgrade = async (priceId: string) => {
    try {
      const response = await fetch('/api/credits/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Checkout failed:', err);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Your generation history and credits</p>
          </div>
          <div className="flex items-center gap-3">
            <CreditBadge />
            <Link
              href="/generate"
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              + Generate
            </Link>
          </div>
        </div>

        {/* Stats Bar */}
        {creditInfo && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="glass rounded-xl p-4">
              <div className="text-2xl font-bold text-white">{creditInfo.balance}</div>
              <div className="text-xs text-gray-500 mt-1">Credits remaining</div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-2xl font-bold text-white capitalize">{creditInfo.plan || 'Free'}</div>
              <div className="text-xs text-gray-500 mt-1">Current plan</div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-2xl font-bold text-white">{generations.length}</div>
              <div className="text-xs text-gray-500 mt-1">Total generations</div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-2xl font-bold text-white">
                {generations.filter((g) => g.status === 'completed').length}
              </div>
              <div className="text-xs text-gray-500 mt-1">Completed</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['gallery', 'credits'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-violet-600 text-white'
                  : 'glass text-gray-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div>
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-gray-800 shimmer" />
                ))}
              </div>
            ) : generations.length === 0 ? (
              <div className="text-center py-24">
                <div className="text-5xl mb-4">🎨</div>
                <h3 className="text-xl font-semibold text-white mb-2">No generations yet</h3>
                <p className="text-gray-500 mb-6">Create your first image to see it here</p>
                <Link
                  href="/generate"
                  className="inline-block px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-colors"
                >
                  Start Generating
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {generations.map((gen) => (
                  <div key={gen.id} className="group relative aspect-square rounded-xl overflow-hidden bg-gray-800">
                    {gen.image_url ? (
                      <img
                        src={gen.image_url}
                        alt={gen.prompt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        {gen.status === 'processing' ? (
                          <svg className="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <span className="text-2xl">✕</span>
                        )}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                      <p className="text-xs text-white line-clamp-2">{gen.prompt}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-violet-400 capitalize">{gen.style}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(gen.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Credits Tab */}
        {activeTab === 'credits' && (
          <div>
            <h2 className="text-lg font-semibold text-white mb-6">Upgrade your plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PLANS.map((plan) => (
                <div key={plan.id} className="glass rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                  <div className="text-3xl font-black text-white mb-1">{plan.price}</div>
                  <div className="text-sm text-gray-400 mb-6">
                    {plan.credits === -1 ? 'Unlimited credits' : `${plan.credits} credits/month`}
                  </div>
                  <button
                    onClick={() => plan.priceId && handleUpgrade(plan.priceId)}
                    className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-colors"
                  >
                    Upgrade to {plan.name}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 glass rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Credit usage</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { action: 'Standard generation', cost: '1 credit' },
                  { action: 'HD generation', cost: '2 credits' },
                  { action: 'Custom character', cost: '5 credits' },
                ].map((item) => (
                  <div key={item.action} className="text-sm">
                    <div className="text-gray-400">{item.action}</div>
                    <div className="text-white font-semibold mt-1">{item.cost}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
