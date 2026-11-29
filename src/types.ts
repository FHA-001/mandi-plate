export type Option = { id: string; name: string; price_kobo: number };
export type OptionGroup = {
  id: string; name: string; required: boolean; multiple: boolean; options: Option[];
};
export type Category = {
  id: string; name: string; slug: string; sort_order: number; is_active: boolean;
};
export type MenuItem = {
  id: string; category_id: string | null; name: string; slug: string;
  description: string | null; price_kobo: number;
  image_url: string | null; poster_url: string | null; video_url: string | null;
  option_groups: OptionGroup[];
  is_available: boolean; is_featured: boolean; is_active: boolean; sort_order: number;
};
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type DayHours = { closed: boolean; open: string; close: string };
export type OpeningHours = Partial<Record<DayKey, DayHours>>;
export type PublicSettings = {
  restaurant_name: string; tagline: string | null; phone: string | null; whatsapp: string | null;
  email: string | null; address: string | null; map_url: string | null;
  instagram_url: string | null; facebook_url: string | null; tiktok_url: string | null;
  opening_hours: OpeningHours; pickup_enabled: boolean; prep_time_minutes: number;
  pickup_slot_minutes: number; service_fee_kobo: number;
  bank_transfer_enabled: boolean; pay_on_pickup_enabled: boolean; pii_retention_hours: number;
};

export type CartPicks = Record<string, string[]>; // optionGroupId -> chosen option ids
export type CartLine = {
  key: string; itemId: string; name: string; image_url: string | null;
  quantity: number; unit_kobo: number; picks: CartPicks; optionLabels: string[];
};
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type PaymentStatus = 'awaiting_payment' | 'receipt_submitted' | 'paid' | 'rejected' | 'pay_on_pickup' | 'expired';
