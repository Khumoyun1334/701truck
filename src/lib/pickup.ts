import { restaurant } from '../config/restaurant';
import { formatTime } from './format';

export interface PickupSlot {
  value: string; // 'asap' or ISO
  label: string;
  hint?: string;
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** 24/7: "as soon as possible" plus slots for the next 6 hours, crossing midnight if needed. */
function build24hSlots(now: Date): PickupSlot[] {
  const step = restaurant.pickupSlotStepMinutes;
  const slots: PickupSlot[] = [{ value: 'asap', label: 'Iloji boricha tez', hint: `~${restaurant.prepMinutes} daqiqa` }];
  const start = new Date(now.getTime() + restaurant.prepMinutes * 60000);
  const firstMin = Math.ceil((start.getHours() * 60 + start.getMinutes()) / step) * step;
  const first = new Date(start);
  first.setHours(0, firstMin, 0, 0);
  for (let i = 0; i < 24; i++) {
    const d = new Date(first.getTime() + i * step * 60000);
    slots.push({ value: d.toISOString(), label: formatTime(d), hint: sameDay(d, now) ? 'bugun' : 'ertaga' });
  }
  return slots;
}

/** Builds pickup slots from opening hours, prep time and slot step. */
export function buildPickupSlots(now = new Date()): { slots: PickupSlot[]; isOpen: boolean } {
  if (restaurant.hours.is24h) return { slots: build24hSlots(now), isOpen: true };
  const open = toMinutes(restaurant.hours.open);
  const close = toMinutes(restaurant.hours.close);
  const step = restaurant.pickupSlotStepMinutes;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const earliest = Math.max(nowMin + restaurant.prepMinutes, open);
  const first = Math.ceil(earliest / step) * step;

  const slots: PickupSlot[] = [];
  const isOpen = nowMin >= open && nowMin < close - restaurant.prepMinutes;
  if (isOpen) {
    slots.push({ value: 'asap', label: 'Iloji boricha tez', hint: `~${restaurant.prepMinutes} daqiqa` });
  }
  for (let m = first; m <= close - step && slots.length < 24; m += step) {
    const d = new Date(now);
    d.setHours(Math.floor(m / 60), m % 60, 0, 0);
    slots.push({ value: d.toISOString(), label: formatTime(d), hint: 'bugun' });
  }

  // Closed for today → offer tomorrow's first slots.
  if (slots.length === 0) {
    for (let m = open + restaurant.prepMinutes; m <= open + 180; m += step) {
      const d = new Date(now);
      d.setDate(d.getDate() + 1);
      d.setHours(Math.floor(m / 60), m % 60, 0, 0);
      slots.push({ value: d.toISOString(), label: formatTime(d), hint: 'ertaga' });
    }
  }
  return { slots, isOpen };
}

export function pickupLabelFor(slot: PickupSlot) {
  return slot.value === 'asap' ? `Iloji boricha tez (${slot.hint})` : `${slot.hint === 'ertaga' ? 'Ertaga' : 'Bugun'}, ${slot.label}`;
}
