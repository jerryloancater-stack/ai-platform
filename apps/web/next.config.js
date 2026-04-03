/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
      },
      {
        protocol: 'https',
        hostname: process.env.R2_PUBLIC_URL
          ? new URL(process.env.R2_PUBLIC_URL).hostname
          : 'images.ai-platform.com',
      },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['ioredis', 'bullmq'],
  },
  transpilePackages: [
    '@ai-platform/db',
    '@ai-platform/prompt-engine',
    '@ai-platform/personalization',
  ],
};

module.exports = nextConfig;
