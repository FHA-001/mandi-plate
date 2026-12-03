// All marketing copy lives here so it is easy to edit without touching components.
// NOTE: starter copy. Edit it to match the restaurant's real voice and story.
export const NAV_LINKS = [
  { href: '/menu', label: 'Menu' },
  { href: '/#story', label: 'Our Story' },
  { href: '/#visit', label: 'Visit' },
  { href: '/track', label: 'Track order' },
];

export const HERO = {
  eyebrow: 'Indian & Arabian Cuisine · Abuja',
  sub: 'Choose your meal, pay by bank transfer or at pickup, then collect it fresh from our kitchen.',
};

// Short facts shown in the black strip under the hero (static, no scrolling).
export const INFO_STRIP = ['Indian & Arabian Cuisine', 'Order online', 'Pickup only', 'Pay by bank transfer or at pickup'];

// Pairs a branded category name with a plain label customers already understand (e.g. 'Breads').
// Key = the category's SLUG (Admin > Categories). Value = the familiar label.
// Left empty on purpose: fill it in once the owner confirms what each branded name covers.
// Example:  'roti-station': 'Breads',
export const CATEGORY_HINTS: Record<string, string> = {};

export const STEPS = [
  { title: 'Choose your meal', text: 'Browse the menu, pick your favourites and any extras.' },
  { title: 'Pay your way', text: 'Pay by bank transfer and upload your receipt, or pay when you pick up.' },
  { title: 'Pick it up', text: 'Come to the restaurant at your chosen time and collect your order.' },
];

export const STORY = {
  eyebrow: 'Our Story',
  title: 'Two kitchens, one table',
  paragraphs: [
    'Indian and Arabian cooking share a love of slow-cooked meat, fragrant rice and carefully layered spices. The Mandi Plate brings both together in Abuja.',
    'Every plate is built around that idea: rich flavour, generous portions, and food that feels like a gathering.',
  ],
  caption: 'The Taste of Culture',
};
