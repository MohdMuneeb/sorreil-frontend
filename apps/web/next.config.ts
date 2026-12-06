import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Compile the shared package (it is TypeScript source, not pre-built).
  transpilePackages: ['@surreil/shared'],
};

export default nextConfig;
