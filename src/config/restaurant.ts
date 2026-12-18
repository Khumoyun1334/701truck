/**
 * Restaurant information shown in the app.
 * ⚠️ Contact details below are DEMO values — replace them with the real ones before launch.
 */
export const restaurant = {
  name: '701 TRUCK',
  tagline: 'Coffee & Fast Food',
  /** Set to e.g. './brand/logo.png' after placing the official logo in /public/brand. */
  logoUrl: './brand/logo.png' as string,
  isDemoContactInfo: true,
  phone: '+998 90 000 07 01',
  telegram: '@truck701',
  address: "Toshkent sh., Chilonzor tumani (demo manzil)",
  /** From the official menu: "24/7 ochiq". Set is24h to false and fill open/close for fixed hours. */
  hours: { is24h: true, open: '00:00', close: '24:00', label: '24/7 ochiq' },
  /** Minutes until the earliest delivery slot (cooking + courier). */
  prepMinutes: 40,
  pickupSlotStepMinutes: 15,
  currency: "so'm",
} as const;

export const CASH_NOTICE =
  "Yetkazib berish bepul. To'lov buyurtma yetkazilganda kuryerga naqd pul orqali amalga oshiriladi.";

export const DEMO_ORDER_NOTICE =
  "Bu demo buyurtma. U restoranga yuborilmaydi — faqat qurilmangizda saqlanadi.";
