'use client';

import { useState } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  enhancedPrompt: string | null;
  disabled?: boolean;
}

const EXAMPLE_PROMPTS = [
  'A woman in a forest at golden hour',
  'A warrior standing on a mountaintop',
  'A city street in neon rain',
  'A couple watching a sunset on the beach',
];

export default function PromptInput({ value, onChange, enhancedPrompt, disabled }: Props) {
  const [showEnhanced, setShowEnhanced] = useState(false);
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    onChange(val);
    setCharCount(val.length);
  };

  const handleExampleClick = (example: string) => {
    onChange(example);
    setCharCount(example.length);
  };

  return (
    <div className="glass rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">Your prompt</label>
        <span className="text-xs text-gray-600">{charCount}/500</span>
      </div>

      <textarea
        value={value}
        onChange={handleChange}
        disabled={disabled}
        maxLength={500}
        rows={4}
        placeholder="Describe what you want to create..."
        className="w-full bg-transparent text-white placeholder-gray-600 resize-none focus:outline-none text-sm leading-relaxed"
      />

      {/* Example prompts */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example}
            onClick={() => handleExampleClick(example)}
            disabled={disabled}
            className="text-xs px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-500 hover:text-gray-300 transition-colors truncate max-w-[180px]"
          >
            {example}
          </button>
        ))}
      </div>

      {/* Enhanced prompt preview */}
      {enhancedPrompt && (
        <div className="border-t border-white/5 pt-3">
          <button
            onClick={() => setShowEnhanced(!showEnhanced)}
            className="flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
            {showEnhanced ? 'Hide' : 'Show'} enhanced prompt
          </button>
          {showEnhanced && (
            <p className="mt-2 text-xs text-gray-500 italic leading-relaxed">{enhancedPrompt}</p>
          )}
        </div>
      )}
    </div>
  );
}
