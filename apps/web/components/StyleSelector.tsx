'use client';

import { StylePreset } from './types';

const STYLES: StylePreset[] = [
  {
    id: 'photorealistic',
    label: 'Photorealistic',
    description: 'Lifelike, detailed photography',
    emoji: '📸',
    gradient: 'from-amber-500 to-orange-400',
  },
  {
    id: 'anime',
    label: 'Anime',
    description: 'Japanese animation style',
    emoji: '✨',
    gradient: 'from-pink-500 to-rose-400',
  },
  {
    id: 'cinematic',
    label: 'Cinematic',
    description: 'Film-quality lighting & drama',
    emoji: '🎬',
    gradient: 'from-blue-600 to-cyan-400',
  },
  {
    id: 'digital-art',
    label: 'Digital Art',
    description: 'Concept art & illustration',
    emoji: '🖌️',
    gradient: 'from-violet-600 to-purple-400',
  },
  {
    id: 'oil-painting',
    label: 'Oil Painting',
    description: 'Classical fine art style',
    emoji: '🎨',
    gradient: 'from-emerald-500 to-teal-400',
  },
];

interface Props {
  selected: string;
  onChange: (style: string) => void;
  disabled?: boolean;
}

export default function StyleSelector({ selected, onChange, disabled }: Props) {
  return (
    <div className="glass rounded-2xl p-4 space-y-3">
      <label className="text-sm font-medium text-gray-300">Style preset</label>
      <div className="grid grid-cols-1 gap-2">
        {STYLES.map((style) => (
          <button
            key={style.id}
            onClick={() => onChange(style.id)}
            disabled={disabled}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
              selected === style.id
                ? 'bg-white/10 border border-white/20'
                : 'hover:bg-white/5 border border-transparent'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg bg-gradient-to-br ${style.gradient} flex items-center justify-center text-sm flex-shrink-0`}
            >
              {style.emoji}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-white">{style.label}</div>
              <div className="text-xs text-gray-500 truncate">{style.description}</div>
            </div>
            {selected === style.id && (
              <div className="ml-auto w-2 h-2 rounded-full bg-violet-400 flex-shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
