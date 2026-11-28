import type { Category, MenuItem } from '@/types';

// DEVELOPMENT-ONLY sample so the design can be previewed before real meals are added.
// Never shown in production (see src/app/page.tsx). Delete the file whenever you like.
const base = {
  poster_url: null, video_url: null, image_url: null, option_groups: [],
  is_active: true, is_available: true, is_featured: false, sort_order: 0, description: null,
};
export const SAMPLE_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Mandi', slug: 'mandi', sort_order: 1, is_active: true },
  { id: 'c2', name: 'Curries', slug: 'curries', sort_order: 2, is_active: true },
  { id: 'c3', name: 'Sides & Drinks', slug: 'sides', sort_order: 3, is_active: true },
];
export const SAMPLE_ITEMS: MenuItem[] = [
  { ...base, id: 'i1', category_id: 'c1', name: 'Sample Chicken Mandi', slug: 's1', price_kobo: 650000, is_featured: true,
    description: 'Sample item. Slow-cooked chicken over fragrant spiced rice.' },
  { ...base, id: 'i2', category_id: 'c1', name: 'Sample Lamb Mandi', slug: 's2', price_kobo: 900000, is_featured: true,
    description: 'Sample item. Tender lamb on aromatic rice.' },
  { ...base, id: 'i3', category_id: 'c2', name: 'Sample Butter Chicken', slug: 's3', price_kobo: 700000,
    description: 'Sample item. Creamy tomato curry.' },
  { ...base, id: 'i4', category_id: 'c2', name: 'Sample Lamb Curry', slug: 's4', price_kobo: 850000, is_available: false,
    description: 'Sample sold-out item.' },
  { ...base, id: 'i5', category_id: 'c3', name: 'Sample Garlic Naan', slug: 's5', price_kobo: 150000,
    description: 'Sample item.' },
  { ...base, id: 'i6', category_id: 'c3', name: 'Sample Mint Lemonade', slug: 's6', price_kobo: 120000,
    description: 'Sample item.' },
];
