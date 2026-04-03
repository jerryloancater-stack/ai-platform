'use client';

import Link from 'next/link';

const EXAMPLE_GENERATIONS = [
  {
    style: 'Cinematic',
    prompt: 'A hero in a futuristic city at dawn',
    gradient: 'from-blue-600 to-cyan-400',
  },
  {
    style: 'Anime',
    prompt: 'A warrior princess in cherry blossoms',
    gradient: 'from-pink-500 to-rose-400',
  },
  {
    style: 'Photorealistic',
    prompt: 'A model on a rooftop at golden hour',
    gradient: 'from-amber-500 to-orange-400',
  },
  {
    style: 'Digital Art',
    prompt: 'An alien landscape with twin moons',
    gradient: 'from-violet-600 to-purple-400',
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gray-950">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-white/5 bg-gray-950/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
            AI
          </div>
          <span className="font-semibold text-white">ContentEngine</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/generate" className="text-sm text-gray-400 hover:text-white transition-colors">
            Try Free
          </Link>
          <Link
            href="/dashboard"
            className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            Now with personalized character memory
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-white">Your ideas,</span>
            <br />
            <span className="text-gradient">rendered perfectly.</span>
          </h1>

          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Not just an image tool. A personalized content engine that learns your style, remembers
            your characters, and crafts visuals with emotional resonance.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/generate"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-violet-500/25"
            >
              Generate for Free →
            </Link>
            <Link
              href="#how-it-works"
              className="w-full sm:w-auto px-8 py-4 glass rounded-xl text-gray-300 hover:text-white transition-colors text-center"
            >
              See how it works
            </Link>
          </div>

          <p className="mt-4 text-sm text-gray-600">10 free credits on signup. No credit card required.</p>
        </div>
      </section>

      {/* Example Gallery */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-3">What creators are making</h2>
          <p className="text-gray-500 text-center mb-10">Real prompts, enhanced by our AI engine</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXAMPLE_GENERATIONS.map((item) => (
              <div key={item.style} className="glass rounded-2xl overflow-hidden group cursor-pointer hover:border-white/20 transition-all">
                <div className={`h-48 bg-gradient-to-br ${item.gradient} opacity-80 group-hover:opacity-100 transition-opacity flex items-end p-4`}>
                  <span className="text-xs font-medium bg-black/30 text-white px-2 py-1 rounded-full">
                    {item.style}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-400 italic">"{item.prompt}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Describe anything',
                desc: 'Type a simple idea. Our prompt engine transforms it into a detailed, optimized generation prompt.',
                color: 'text-violet-400',
              },
              {
                step: '02',
                title: 'Pick your style',
                desc: 'Choose from photorealistic, anime, cinematic, digital art, oil painting — or blend them.',
                color: 'text-pink-400',
              },
              {
                step: '03',
                title: 'Get your image',
                desc: 'HD image delivered in seconds. Unlock, download, or share. Characters remembered forever.',
                color: 'text-cyan-400',
              },
            ].map((item) => (
              <div key={item.step} className="glass rounded-2xl p-6">
                <div className={`text-4xl font-black mb-4 ${item.color} opacity-40`}>{item.step}</div>
                <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6 bg-gray-900/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-3">Simple pricing</h2>
          <p className="text-gray-500 text-center mb-12">Start free. Scale as you create.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Free', price: '$0', credits: '10 credits', features: ['10 free generations', 'Standard quality', 'Watermarked outputs'], cta: 'Start Free', highlight: false },
              { name: 'Starter', price: '$9.99/mo', credits: '100 credits/mo', features: ['100 generations/mo', 'HD quality', 'No watermark', 'Style memory'], cta: 'Get Starter', highlight: true },
              { name: 'Pro', price: '$29.99/mo', credits: '500 credits/mo', features: ['500 generations/mo', 'Ultra HD', 'No watermark', 'Character memory', 'Priority queue'], cta: 'Go Pro', highlight: false },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 ${
                  plan.highlight
                    ? 'bg-gradient-to-b from-violet-600/30 to-purple-600/10 border border-violet-500/40'
                    : 'glass'
                }`}
              >
                {plan.highlight && (
                  <div className="text-xs font-semibold text-violet-400 mb-2 uppercase tracking-wider">
                    Most Popular
                  </div>
                )}
                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <div className="text-3xl font-black text-white my-3">{plan.price}</div>
                <div className="text-sm text-gray-400 mb-4">{plan.credits}</div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-gray-300 flex items-center gap-2">
                      <span className="text-green-400">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/generate"
                  className={`block text-center py-3 rounded-xl font-semibold transition-all ${
                    plan.highlight
                      ? 'bg-violet-600 hover:bg-violet-500 text-white'
                      : 'glass hover:bg-white/10 text-gray-300'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to create?</h2>
          <p className="text-gray-400 mb-8">Start with 10 free generations. No credit card required.</p>
          <Link
            href="/generate"
            className="inline-block px-10 py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all transform hover:scale-105 text-lg"
          >
            Start Generating →
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 px-6 text-center text-gray-600 text-sm">
        © {new Date().getFullYear()} AI Content Platform. Built for creators.
      </footer>
    </main>
  );
}
