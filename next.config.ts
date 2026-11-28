import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Necesario para que Tailwind CSS se procese con Turbopack
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
