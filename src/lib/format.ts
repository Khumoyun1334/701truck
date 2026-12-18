import { restaurant } from '../config/restaurant';

const nf = new Intl.NumberFormat('ru-RU'); // "38 000" grouping, as used in Uzbekistan

export const formatPrice = (value: number) => `${nf.format(value).replace(/ /g, ' ')} ${restaurant.currency}`;

export const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatTime = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Keeps only digits and renders as "+998 90 123 45 67". */
export function formatUzPhone(input: string) {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('998')) digits = digits.slice(3);
  digits = digits.slice(0, 9);
  const parts = [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean);
  return `+998${parts.length ? ' ' + parts.join(' ') : ''}`;
}

export const isValidUzPhone = (value: string) => value.replace(/\D/g, '').length === 12;

export const pluralItems = (n: number) => `${n} ta mahsulot`;
