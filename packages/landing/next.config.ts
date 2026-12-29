import type { NextConfig } from 'next';

const NODE_ENV = process.env.NODE_ENV || 'development';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  /* config options here */
  output: 'export',
  basePath: NODE_ENV === 'production' ? '/open.harness' : '',
  trailingSlash: false,
};

export default nextConfig;
