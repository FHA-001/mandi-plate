// Separate "app" for staff: installs as "Mandi Plate Admin" and opens straight to the orders board.
export function GET() {
  const body = {
    name: 'The Mandi Plate Admin', short_name: 'Mandi Admin', description: 'Orders and menu management for The Mandi Plate staff.',
    id: '/admin', start_url: '/admin/orders', scope: '/admin/', display: 'standalone', orientation: 'any',
    background_color: '#FFFFFF', theme_color: '#FCF000',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
}
