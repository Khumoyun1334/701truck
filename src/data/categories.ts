import type { Category, CategoryId } from '../types';
import { img } from './images';

/** Menu categories, in display order. Edit freely. */
export const categories: Category[] = [
  { id: 'nonkabob', keywords: 'kabob kebab non kabob shashlik', name: 'Nonkabob', tagline: "Issiq nonda kabob", image: img.grillSkewers },
  { id: 'lavash', keywords: 'lavash mini big', name: 'Lavash', tagline: 'Mini va big', image: img.wrapHalves },
  { id: 'shaurma', keywords: 'shaurma shawarma haggi xaggi', name: 'Shaurma va Haggi', tagline: "To'yimli va mazali", image: img.shawarma },
  { id: 'burger', keywords: 'burger gamburger hamburger miniburger big', name: 'Burger', tagline: 'Mini, klassik va big', image: img.burgerClassic },
  { id: 'hotdog', keywords: 'xotdog hot-dog sosiska qazi kalbasa kotlet koralevskiy korolevskiy', name: 'Hot Dog', tagline: "Qazili, kotletli va boshqalar", image: img.hotDog },
  { id: 'coffee', keywords: 'kofe qahva kofi cofe kapuchino', name: 'Coffee', tagline: 'Katta va kichkina', image: img.cappuccino },
];

export const categoryById = (id: CategoryId) => categories.find((c) => c.id === id);
