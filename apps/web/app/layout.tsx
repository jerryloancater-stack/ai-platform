import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Content Platform — Personalized Image Generation',
  description:
    'Create stunning AI-generated images with personalized prompts, style presets, and a credit-based system. Not just an image tool — a personalized content engine.',
  keywords: ['AI image generation', 'stable diffusion', 'personalized AI', 'prompt engineering'],
  openGraph: {
    title: 'AI Content Platform',
    description: 'Personalized AI image generation at scale.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-950 text-gray-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
