'use client';

import { GenerationOptions } from './types';

interface Props {
  options: GenerationOptions;
  onChange: (options: GenerationOptions) => void;
  disabled?: boolean;
}

const ASPECT_RATIOS = ['1:1', '16:9', '9:16', '4:3'] as const;

const CREDIT_COSTS: Record<string, number> = {
  standard: 1,
  hd: 2,
  custom_character: 5,
};

export default function GenerationControls({ options, onChange, disabled }: Props) {
  const update = (partial: Partial<GenerationOptions>) => {
    onChange({ ...options, ...partial });
  };

  return (
    <div className="glass rounded-2xl p-4 space-y-4">
      <label className="text-sm font-medium text-gray-300">Generation options</label>

      {/* Quality */}
      <div className="space-y-2">
        <div className="text-xs text-gray-500">Quality</div>
        <div className="grid grid-cols-3 gap-2">
          {(['standard', 'hd', 'custom_character'] as const).map((q) => (
            <button
              key={q}
              onClick={() => update({ quality: q })}
              disabled={disabled}
              className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                options.quality === q
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="capitalize">{q === 'custom_character' ? 'Custom' : q.toUpperCase()}</div>
              <div className="text-xs opacity-70 mt-0.5">{CREDIT_COSTS[q]}cr</div>
            </button>
          ))}
        </div>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2">
        <div className="text-xs text-gray-500">Aspect ratio</div>
        <div className="flex gap-2 flex-wrap">
          {ASPECT_RATIOS.map((ratio) => (
            <button
              key={ratio}
              onClick={() => update({ aspectRatio: ratio })}
              disabled={disabled}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                options.aspectRatio === ratio
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Steps slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs text-gray-500">Steps</div>
          <div className="text-xs text-gray-400">{options.steps}</div>
        </div>
        <input
          type="range"
          min={20}
          max={50}
          step={5}
          value={options.steps}
          onChange={(e) => update({ steps: Number(e.target.value) })}
          disabled={disabled}
          className="w-full h-1.5 rounded-full bg-white/10 appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-500"
        />
        <div className="flex justify-between text-xs text-gray-700">
          <span>Faster</span>
          <span>Higher quality</span>
        </div>
      </div>

      {/* CFG Scale slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs text-gray-500">Prompt strength</div>
          <div className="text-xs text-gray-400">{options.cfgScale}</div>
        </div>
        <input
          type="range"
          min={1}
          max={20}
          step={0.5}
          value={options.cfgScale}
          onChange={(e) => update({ cfgScale: Number(e.target.value) })}
          disabled={disabled}
          className="w-full h-1.5 rounded-full bg-white/10 appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-500"
        />
        <div className="flex justify-between text-xs text-gray-700">
          <span>Creative</span>
          <span>Literal</span>
        </div>
      </div>
    </div>
  );
}
