import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Internal workspace packages ship TypeScript source.
  transpilePackages: ['@dev-os/shared', '@dev-os/content'],
};

export default nextConfig;
