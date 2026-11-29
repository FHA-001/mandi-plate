import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'The Mandi Plate', short_name: 'Mandi Plate',
    description: 'Order Indian & Arabian food for pickup in Abuja.',
    start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#FFFFFF', theme_color: '#FCF000',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
