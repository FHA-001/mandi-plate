export function cx(...a: (string | false | null | undefined)[]) {
  return a.filter(Boolean).join(' ');
}

/** Prices are stored in kobo (integer). 250000 kobo = ₦2,500 */
export function formatNaira(kobo: number) {
  const naira = kobo / 100;
  return '₦' + naira.toLocaleString('en-NG', {
    minimumFractionDigits: Number.isInteger(naira) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

/** 09133333737 -> https://wa.me/2349133333737 */
export function whatsappUrl(num: string | null | undefined, text?: string) {
  if (!num) return null;
  let d = num.replace(/\D/g, '');
  if (d.startsWith('0')) d = '234' + d.slice(1);
  else if (!d.startsWith('234') && d.length === 10) d = '234' + d;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function telUrl(num: string) {
  return `tel:${num.replace(/[^\d+]/g, '')}`;
}
