// Customer app ("The Mandi Plate"): installs from the public website and opens the homepage.
export function GET() {
  const body = {
    name: 'The Mandi Plate', short_name: 'Mandi Plate',
    description: 'Order Indian & Arabian food for pickup in Abuja.',
    id: '/', start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#FFFFFF', theme_color: '#FCF000',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
}
