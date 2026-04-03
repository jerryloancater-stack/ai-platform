'use client';

import { useState, useCallback } from 'react';
import PromptInput from '../../components/PromptInput';
import StyleSelector from '../../components/StyleSelector';
import GenerationControls from '../../components/GenerationControls';
import ImageGallery from '../../components/ImageGallery';
import CreditBadge from '../../components/CreditBadge';
import type { GenerationOptions, GenerationResult } from '../../components/types';

export default function GeneratePage() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('photorealistic');
  const [options, setOptions] = useState<GenerationOptions>({
    quality: 'standard',
    aspectRatio: '1:1',
    steps: 30,
    cfgScale: 7,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setEnhancedPrompt(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style: selectedStyle, options }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Generation failed');
      }

      if (data.enhancedPrompt) {
        setEnhancedPrompt(data.enhancedPrompt);
      }

      // Poll for job completion
      if (data.jobId) {
        await pollForResult(data.jobId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, selectedStyle, options]);

  const pollForResult = async (jobId: string) => {
    const maxAttempts = 60;
    let attempts = 0;

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      attempts++;

      const response = await fetch(`/api/generate?jobId=${jobId}`);
      const data = await response.json();

      if (data.status === 'completed' && data.imageUrl) {
        setResults((prev) => [
          {
            id: jobId,
            imageUrl: data.imageUrl,
            prompt,
            enhancedPrompt: data.enhancedPrompt,
            style: selectedStyle,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        return;
      }

      if (data.status === 'failed') {
        throw new Error(data.error || 'Generation failed');
      }
    }

    throw new Error('Generation timed out');
  };

  return (
    <main className="min-h-screen bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Generate</h1>
            <p className="text-gray-500 text-sm mt-1">Turn your ideas into stunning images</p>
          </div>
          <CreditBadge />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Controls */}
          <div className="lg:col-span-1 space-y-4">
            <PromptInput
              value={prompt}
              onChange={setPrompt}
              enhancedPrompt={enhancedPrompt}
              disabled={isGenerating}
            />
            <StyleSelector
              selected={selectedStyle}
              onChange={setSelectedStyle}
              disabled={isGenerating}
            />
            <GenerationControls
              options={options}
              onChange={setOptions}
              disabled={isGenerating}
            />

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Generating...
                </span>
              ) : (
                'Generate Image'
              )}
            </button>

            {options.quality === 'standard' && (
              <p className="text-center text-xs text-gray-600">
                Standard: 1 credit · HD: 2 credits · Custom: 5 credits
              </p>
            )}
          </div>

          {/* Right: Gallery */}
          <div className="lg:col-span-2">
            <ImageGallery results={results} isGenerating={isGenerating} />
          </div>
        </div>
      </div>
    </main>
  );
}
