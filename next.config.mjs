/** @type {import('next').NextConfig} */
const nextConfig = {
  // Receipt photos are shrunk in the browser first, so 4 MB is plenty.
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }],
    formats: ['image/avif', 'image/webp'],
  },
};
export default nextConfig;
