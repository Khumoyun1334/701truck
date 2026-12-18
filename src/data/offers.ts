import { getProduct } from './products';
import { unitPrice } from '../store/cartStore';
import { img } from './images';

/**
 * "Maxsus takliflar" — suggested combos. Prices are the plain sum of the items at regular menu prices
 * (no invented discounts). One tap adds every item to the cart. Edit freely.
 */
export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  items: { productId: string; variantId?: string; quantity: number }[];
}

export const offers: Offer[] = [
  {
    id: 'kabob-coffee',
    title: 'Non kabob + Americano',
    subtitle: 'Klassik tushlik: kabob va katta americano',
    image: img.grillSkewers,
    items: [
      { productId: 'non-kabob', quantity: 1 },
      { productId: 'americano', variantId: 'katta', quantity: 1 },
    ],
  },
  {
    id: 'burger-latte',
    title: 'Big burger + Latte',
    subtitle: 'Big burger va katta latte',
    image: img.burgerBig,
    items: [
      { productId: 'big-burger', quantity: 1 },
      { productId: 'latte', variantId: 'katta', quantity: 1 },
    ],
  },
  {
    id: 'hotdog-duo',
    title: "Do'stlar uchun 45 sm",
    subtitle: 'Qazili hot dog 45 sm + 2 ta kichkina cappuccino',
    image: img.longSandwich,
    items: [
      { productId: 'qazili-hotdog-45', quantity: 1 },
      { productId: 'cappuccino', variantId: 'kichkina', quantity: 2 },
    ],
  },
];

/** Total at regular prices; items missing from the menu are skipped. */
export function offerTotal(offer: Offer) {
  return offer.items.reduce((sum, i) => {
    const p = getProduct(i.productId);
    return p ? sum + unitPrice(p, i.variantId) * i.quantity : sum;
  }, 0);
}
