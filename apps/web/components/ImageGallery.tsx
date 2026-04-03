'use client';

import { useState } from 'react';
import { GenerationResult } from './types';

interface Props {
  results: GenerationResult[];
  isGenerating: boolean;
}

export default function ImageGallery({ results, isGenerating }: Props) {
  const [selectedImage, setSelectedImage] = useState<GenerationResult | null>(null);

  if (isGenerating && results.length === 0) {
    return (
      <div className="h-full min-h-[400px] glass rounded-2xl flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">✨</span>
          </div>
        </div>
        <div className="text-center">
          <p className="text-white font-medium">Generating your image...</p>
          <p className="text-gray-500 text-sm mt-1">Our AI is crafting your vision</p>
        </div>
        {/* Shimmer skeleton */}
        <div className="w-64 h-64 rounded-xl bg-white/5 shimmer" />
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="h-full min-h-[400px] glass rounded-2xl flex flex-col items-center justify-center gap-3 text-center p-8">
        <div className="text-6xl opacity-30">🎨</div>
        <h3 className="text-lg font-semibold text-gray-400">Your creations will appear here</h3>
        <p className="text-gray-600 text-sm max-w-xs">
          Enter a prompt, choose a style, and hit Generate. Your AI-enhanced images show up instantly.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Currently generating indicator */}
      {isGenerating && (
        <div className="mb-4 flex items-center gap-3 glass rounded-xl px-4 py-3">
          <div className="w-4 h-4 rounded-full border-2 border-violet-500 border-t-transparent animate-spin flex-shrink-0" />
          <p className="text-sm text-gray-400">Generating new image...</p>
        </div>
      )}

      {/* Gallery grid */}
      <div className="grid grid-cols-2 gap-4">
        {results.map((result) => (
          <div
            key={result.id}
            onClick={() => setSelectedImage(result)}
            className="group relative aspect-square rounded-xl overflow-hidden bg-gray-800 cursor-pointer hover:ring-2 hover:ring-violet-500/50 transition-all"
          >
            <img
              src={result.imageUrl}
              alt={result.prompt}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-xs text-white line-clamp-2">{result.prompt}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-violet-400 capitalize">{result.style}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const a = document.createElement('a');
                      a.href = result.imageUrl;
                      a.download = `ai-generation-${result.id}.png`;
                      a.click();
                    }}
                    className="text-xs text-gray-300 hover:text-white flex items-center gap-1"
                  >
                    ↓ Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="max-w-2xl w-full glass rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.imageUrl}
              alt={selectedImage.prompt}
              className="w-full object-contain max-h-[60vh]"
            />
            <div className="p-4">
              <p className="text-white font-medium mb-1">{selectedImage.prompt}</p>
              {selectedImage.enhancedPrompt && (
                <p className="text-xs text-gray-500 italic mb-3">{selectedImage.enhancedPrompt}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-violet-400 capitalize">{selectedImage.style}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = selectedImage.imageUrl;
                      a.download = `ai-generation-${selectedImage.id}.png`;
                      a.click();
                    }}
                    className="text-sm px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => setSelectedImage(null)}
                    className="text-sm px-3 py-1.5 glass rounded-lg text-gray-300 hover:text-white transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
