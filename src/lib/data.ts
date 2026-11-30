import { cache } from 'react';
import { getPublicClient } from './supabase/public';
import type { Category, MenuItem, PublicSettings } from '@/types';

// Fallback ONLY if the database cannot be reached. Real values live in the `settings` table.
const DEFAULT_SETTINGS: PublicSettings = {
  restaurant_name: 'The Mandi Plate',
  tagline: 'The Taste of Culture',
  phone: '09133333737',
  whatsapp: '09133333737',
  email: null,
  address: 'No 510 Dakar Street, Green Garden & Events Zone 1, Abuja',
  map_url: null, instagram_url: 'https://www.instagram.com/themandiplate.ng/',
  facebook_url: null, tiktok_url: null,
  opening_hours: Object.fromEntries(
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => [d, { closed: false, open: '10:00', close: '22:00' }]),
  ),
  pickup_enabled: true, prep_time_minutes: 30, pickup_slot_minutes: 15, service_fee_kobo: 0,
  bank_transfer_enabled: true, pay_on_pickup_enabled: true, pii_retention_hours: 48,
};

export const getSettings = cache(async (): Promise<PublicSettings> => {
  const sb = getPublicClient();
  if (!sb) return DEFAULT_SETTINGS;
  const { data, error } = await sb.from('public_settings').select('*').maybeSingle();
  if (error || !data) { if (error) console.error('getSettings', error.message); return DEFAULT_SETTINGS; }
  return { ...DEFAULT_SETTINGS, ...data } as PublicSettings;
});

export const getCategories = cache(async (): Promise<Category[]> => {
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb.from('categories').select('*').eq('is_active', true)
    .order('sort_order').order('name');
  if (error) { console.error('getCategories', error.message); return []; }
  return (data ?? []) as Category[];
});

export const getMenuItems = cache(async (): Promise<MenuItem[]> => {
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb.from('menu_items').select('*').eq('is_active', true)
    .order('sort_order').order('name');
  if (error) { console.error('getMenuItems', error.message); return []; }
  return (data ?? []) as MenuItem[];
});
