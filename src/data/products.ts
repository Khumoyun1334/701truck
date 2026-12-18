import type { CategoryId, Product, ProductVariant } from '../types';
import { img } from './images';

/**
 * 701 TRUCK menu.
 * Names and prices come from the official 701 TRUCK menu (Fast food + Coffee).
 * For a new item that is not on the real menu yet, set priceIsDemo: true to label its price as a sample.
 * Descriptions are short generic texts — adjust them to the real recipes.
 * Add the 'popular' tag for "Mashhur mahsulotlar". Combos for "Maxsus takliflar" live in src/data/offers.ts.
 */

/** Coffee sizes from the menu: "Katta" (large) and "Kichkina" (small). */
const sizes = (katta: number, kichkina: number): ProductVariant[] => [
  { id: 'katta', label: 'Katta', price: katta },
  { id: 'kichkina', label: 'Kichkina', price: kichkina },
];

/** Builds a product; for products with variants the listed price is the lowest one. */
function item(p: Omit<Product, 'price' | 'available' | 'priceIsDemo' | 'tags'> & Partial<Pick<Product, 'price' | 'tags' | 'available' | 'priceIsDemo'>>): Product {
  const price = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : (p.price ?? 0);
  return { tags: [], available: true, priceIsDemo: false, ...p, price };
}

export const products: Product[] = [
  // ───── Nonkabob ─────
  item({
    id: 'non-kabob',
    categoryId: 'nonkabob',
    name: 'Non kabob',
    description: "Issiq non ichida sershira kabob",
    longDescription: "701 TRUCK'ning eng mashhur taomi: issiq non ichida sershira kabob, piyoz va ko'katlar bilan.",
    price: 35000,
    image: img.grillSkewers,
    tags: ['popular', 'hot'],
  }),

  // ───── Lavash ─────
  item({
    id: 'lavash-mini',
    categoryId: 'lavash',
    name: 'Lavash mini',
    description: "Kichik portsiya — tez tamaddi uchun",
    longDescription: "Yupqa lavash ichida go'sht, yangi sabzavotlar va sous. Yengil tamaddi uchun kichik portsiya.",
    price: 25000,
    image: img.shawarma,
  }),
  item({
    id: 'lavash-big',
    categoryId: 'lavash',
    name: 'Lavash big',
    description: "Katta portsiya, mo'l to'ldirma",
    longDescription: "Katta lavash: ko'proq go'sht, yangi sabzavotlar va sous. Yaxshi ishtaha uchun.",
    price: 32000,
    image: img.wrapHalves,
    tags: ['popular'],
  }),

  // ───── Shaurma va Haggi ─────
  item({
    id: 'shaurma',
    categoryId: 'shaurma',
    name: 'Shaurma',
    description: "Go'sht, sabzavotlar va sous",
    longDescription: "Klassik shaurma: qovurilgan go'sht, yangi sabzavotlar va mazali sous.",
    price: 30000,
    image: img.donerPlate,
  }),
  item({
    id: 'haggi',
    categoryId: 'shaurma',
    name: 'Haggi',
    description: "Qizartirilgan nonda to'yimli haggi",
    longDescription: "Qizartirilgan non ichida go'sht, pishloq va sabzavotlar bilan to'yimli haggi.",
    price: 30000,
    image: img.grilledSandwich,
  }),

  // ───── Burger ─────
  item({
    id: 'miniburger',
    categoryId: 'burger',
    name: 'Miniburger',
    description: 'Kichik burgerlar',
    longDescription: "Yumshoq bulochkada kichik burgerlar — go'shtli kotlet, pishloq va sous bilan.",
    price: 35000,
    image: img.burgerMini,
  }),
  item({
    id: 'gamburger',
    categoryId: 'burger',
    name: 'Gamburger',
    description: "Klassik gamburger",
    longDescription: "Klassik gamburger: go'shtli kotlet, pomidor, bodring, salat bargi va sous.",
    price: 28000,
    image: img.burgerClassic,
  }),
  item({
    id: 'big-burger',
    categoryId: 'burger',
    name: 'Big burger',
    description: "Katta burger, ko'proq go'sht",
    longDescription: "Katta ishtaha uchun: katta kotlet, pishloq, sabzavotlar va 701 sousi.",
    price: 38000,
    image: img.burgerBig,
    tags: ['popular'],
  }),

  // ───── Hot Dog ─────
  item({
    id: 'qazili-hotdog-45',
    categoryId: 'hotdog',
    name: 'Qazili hot dog 45 sm',
    description: "45 sm uzunlikdagi qazili hot dog",
    longDescription: "Katta 45 santimetrli hot dog — qazi, sabzavotlar va souslar bilan. Do'stlar bilan bo'lishish uchun ham yetadi.",
    price: 45000,
    portion: '45 sm',
    image: img.longSandwich,
  }),
  item({
    id: 'qazili-hotdog',
    categoryId: 'hotdog',
    name: 'Qazili hot dog',
    description: "Qazi, sabzavotlar va sous",
    longDescription: "Yumshoq bulochkada qazi, sabzavotlar va souslar bilan hot dog.",
    price: 35000,
    image: img.hotDog,
    tags: ['popular'],
  }),
  item({
    id: 'kotletli-hotdog',
    categoryId: 'hotdog',
    name: 'Kotletli hot dog',
    description: "Go'shtli kotlet bilan hot dog",
    longDescription: "Bulochka ichida go'shtli kotlet, sabzavotlar va souslar.",
    price: 35000,
    image: img.hotDog2,
  }),
  item({
    id: 'sasiskali-hotdog',
    categoryId: 'hotdog',
    name: 'Sasiskali hot dog',
    description: 'Sosiska, ketchup va xantal',
    longDescription: "Klassik hot dog: sosiska, ketchup va xantal bilan. Tez va arzon tamaddi.",
    price: 12000,
    image: img.hotDog,
  }),
  item({
    id: 'kalbasali-hotdog',
    categoryId: 'hotdog',
    name: 'Kalbasali hot dog',
    description: 'Kalbasa va sous bilan',
    longDescription: "Bulochka ichida kalbasa, sabzavotlar va sous.",
    price: 15000,
    image: img.hotDog2,
  }),
  item({
    id: 'koralevskiy',
    categoryId: 'hotdog',
    name: 'Koralevskiy',
    description: "Yopiq bulochkadagi hot dog",
    longDescription: "Yopiq bulochka ichida sosiska va sous — qo'lda olib yurish uchun qulay.",
    price: 23000,
    image: img.longSandwich,
  }),
  item({
    id: 'koralevskiy-45',
    categoryId: 'hotdog',
    name: 'Koralevskiy 45 sm',
    description: '45 sm uzunlikdagi koralevskiy',
    longDescription: "Katta, 45 santimetrli koralevskiy — yopiq bulochka ichida sosiska va sous.",
    price: 30000,
    portion: '45 sm',
    image: img.longSandwich,
  }),

  // ───── Coffee (Katta / Kichkina) ─────
  item({
    id: 'cappuccino',
    categoryId: 'coffee',
    name: 'Cappuccino',
    description: "Espresso, sut va qalin ko'pik",
    longDescription: "Espresso, bug'da qizdirilgan sut va baxmal ko'pik.",
    variants: sizes(22000, 16000),
    image: img.cappuccino,
    tags: ['popular', 'hot'],
  }),
  item({
    id: 'americano',
    categoryId: 'coffee',
    name: 'Americano',
    description: 'Espresso va issiq suv',
    longDescription: "Klassik americano — espresso issiq suv bilan.",
    variants: sizes(18000, 12000),
    image: img.americano,
    tags: ['hot'],
  }),
  item({
    id: 'espresso',
    categoryId: 'coffee',
    name: 'Espresso',
    description: "Quyuq va xushbo'y",
    longDescription: "Kuchli, quyuq espresso — kofe ixlosmandlari uchun.",
    variants: sizes(18000, 13000),
    image: img.espresso,
    tags: ['hot'],
  }),
  item({
    id: 'latte',
    categoryId: 'coffee',
    name: 'Latte',
    description: 'Yumshoq sutli kofe',
    longDescription: "Espresso va ko'p sut — yumshoq ta'm.",
    variants: sizes(22000, 16000),
    image: img.lattePour,
    tags: ['popular', 'hot'],
  }),
  item({
    id: 'caffe-latte',
    categoryId: 'coffee',
    name: 'Caffe Latte',
    description: "Sutli kofe, mayin ko'pik bilan",
    longDescription: "Espresso, issiq sut va yupqa mayin ko'pik.",
    variants: sizes(25000, 18000),
    image: img.flatWhite,
    tags: ['hot'],
  }),
  item({
    id: 'espresso-macchiato',
    categoryId: 'coffee',
    name: 'Espresso Macchiato',
    description: "Espresso va ozgina sut ko'pigi",
    longDescription: "Espresso ustiga bir qoshiq sut ko'pigi.",
    variants: sizes(22000, 14000),
    image: img.coffeeHands,
    tags: ['hot'],
  }),
  item({
    id: 'capichino-oddiy',
    categoryId: 'coffee',
    name: 'Capichino oddiy',
    description: 'Oddiy kapuchino',
    longDescription: "Arzon va tez tayyorlanadigan oddiy kapuchino.",
    price: 12000,
    image: img.coffeeTable,
    tags: ['hot'],
  }),
  item({
    id: 'maccofe',
    categoryId: 'coffee',
    name: 'Maccofe',
    description: 'Issiq Maccoffee',
    longDescription: "Issiq suvda tayyorlangan Maccoffee.",
    price: 5000,
    image: img.espresso,
    tags: ['hot'],
  }),
];

const byId = new Map(products.map((p) => [p.id, p]));

export const getProduct = (id: string) => byId.get(id);
export const productsByCategory = (id: CategoryId) => products.filter((p) => p.categoryId === id);
export const popularProducts = () => products.filter((p) => p.tags.includes('popular') && p.available);
export const hasDemoPrices = (list: Product[]) => list.some((p) => p.priceIsDemo);
