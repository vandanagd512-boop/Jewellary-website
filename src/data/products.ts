export type ProductCategory = 'Necklaces' | 'Earrings' | 'Bangles' | 'Bridal' | 'Rings';
export type ProductSize = 'Small' | 'Medium' | 'Large';

export interface Product {
  id: number;
  image: string;
  name: string;
  category: ProductCategory;
  price: string;
  priceValue: number;
  originalPrice?: string;
  tag?: string;
}

export interface CategoryTile {
  label: ProductCategory;
  image: string;
}

export interface ReviewItem {
  author: string;
  quote: string;
}

export interface BagItem {
  productId: number;
  size: ProductSize;
  quantity: number;
}

export const PRODUCTS: Product[] = [
  {
    id: 0,
    image: '/images/jewel-0.jpg',
    name: 'Rani Pearl Haar',
    category: 'Necklaces',
    price: '₹86,000',
    priceValue: 86000,
    tag: 'Bridal',
  },
  {
    id: 1,
    image: '/images/jewel-1.jpg',
    name: 'Emerald Teardrop Set',
    category: 'Necklaces',
    price: '₹1,12,000',
    priceValue: 112000,
    originalPrice: '₹1,24,000',
    tag: 'Sale',
  },
  {
    id: 2,
    image: '/images/jewel-2.jpg',
    name: 'Filigree Chandbali Set',
    category: 'Necklaces',
    price: '₹94,500',
    priceValue: 94500,
    tag: 'New',
  },
  {
    id: 3,
    image: '/images/jewel-3.jpg',
    name: 'Mayura Ruby Jhumkas',
    category: 'Earrings',
    price: '₹58,000',
    priceValue: 58000,
    tag: 'Bestseller',
  },
  {
    id: 4,
    image: '/images/jewel-4.jpg',
    name: 'Ruby and Diamond Chokers',
    category: 'Necklaces',
    price: '₹1,38,000',
    priceValue: 138000,
    tag: 'New',
  },
  {
    id: 5,
    image: '/images/jewel-5.jpg',
    name: 'Tri-tone Gold Necklace Set',
    category: 'Necklaces',
    price: '₹72,000',
    priceValue: 72000,
    originalPrice: '₹79,000',
    tag: 'Sale',
  },
  {
    id: 6,
    image: '/images/jewel-6.jpg',
    name: 'Lakshmi Temple Jhumkas',
    category: 'Earrings',
    price: '₹64,500',
    priceValue: 64500,
    tag: 'Bestseller',
  },
  {
    id: 7,
    image: '/images/jewel-7.jpg',
    name: 'Ruby Crystal Bangles',
    category: 'Bangles',
    price: '₹38,900',
    priceValue: 38900,
  },
  {
    id: 8,
    image: '/images/jewel-8.jpg',
    name: 'Heritage Bridal Collection',
    category: 'Bridal',
    price: '₹2,45,000',
    priceValue: 245000,
    tag: 'New',
  },
  {
    id: 9,
    image: '/images/jewel-9.jpg',
    name: 'Everyday Gold Stack',
    category: 'Rings',
    price: '₹18,500',
    priceValue: 18500,
    originalPrice: '₹21,000',
    tag: 'Sale',
  },
];

export const CATEGORY_TILES: CategoryTile[] = [
  { label: 'Necklaces', image: '/images/jewel-4.jpg' },
  { label: 'Earrings', image: '/images/jewel-3.jpg' },
  { label: 'Bangles', image: '/images/jewel-7.jpg' },
  { label: 'Rings', image: '/images/jewel-9.jpg' },
];

export const FILTER_TYPES: Array<'All' | ProductCategory> = [
  'All',
  'Necklaces',
  'Earrings',
  'Bangles',
  'Bridal',
  'Rings',
];

export const REVIEWS: ReviewItem[] = [
  {
    author: 'Meera, Bengaluru',
    quote: 'The jhumkas arrived in a burgundy box and catch the light beautifully.',
  },
  {
    author: 'Ananya, Mumbai',
    quote: 'Bought the pearl haar for my wedding. Every relative asked where it was from.',
  },
  {
    author: 'Riya, Delhi',
    quote: 'Gorgeous finish, and delivery was quicker than promised.',
  },
];

export const SIZES: ProductSize[] = ['Small', 'Medium', 'Large'];

export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}
