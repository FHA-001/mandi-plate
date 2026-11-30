/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: {
    // Receipt photos are shrunk in the browser first, so 4 MB is plenty.
    serverActions: { bodySizeLimit: '4mb' },
    // Keep visited admin pages in the browser for 30 s so switching tabs back and forth is instant.
    // (Saving anything clears this cache automatically, so you never see stale data after your own changes.)
    staleTimes: { dynamic: 30, static: 180 },
    optimizePackageImports: ['framer-motion', 'lucide-react'],
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }],
    // WebP only: AVIF is slower to generate on the first request. Uploaded photos have unique file names,
    // so they can safely be cached for 30 days.
    formats: ['image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};
export default nextConfig;
