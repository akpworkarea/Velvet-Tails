// src/content/collections/catAccessories.js
// Everything editable about the "Cat Accessories" collection page lives here.
//
// PHOTOS: every `img` below is optional. Drop real photos into
//   public/collections/cat-accessories/  and set e.g.  img: '/collections/cat-accessories/collars.jpg'
// Until then a branded placeholder is shown (never a broken image).
import {
  Award, ShieldCheck, Truck, RefreshCw, Sparkles, Heart, Leaf, Feather, Gem, Ribbon, Link2, Footprints, Tag,
  UtensilsCrossed, Square, Bed, Layers, Luggage, Backpack, Brush, Scissors, Gamepad2, Cat, Armchair, Grip,
  Shovel, Home, Moon,
} from 'lucide-react';
import { RETURN_DAYS } from '@/config/storeRules';

const PATH = '/cats/cat-accessories';

export const catAccessories = {
  path: PATH,
  seo: { title: 'Cat Accessories' },

  // Which products belong on this page (everything for cats except consumables)
  // API scope: products are fetched with these params (GET /api/products)
  scope: { pet: 'cats', category: 'cat-accessories' },
  lockPet: 'cats',

  breadcrumbs: [
    { label: 'Home', to: '/' },
    { label: 'Cats', to: '/cats' },
    { label: 'Cat Accessories' },
  ],

  hero: {
    badge: 'The Velvet Tails Curation',
    title: 'Cat Accessories.',
    accent: 'Beautiful essentials made for every little detail.',
    description:
      'Discover thoughtfully selected accessories designed to keep your cat comfortable, stylish and cared for every single day. Crafted with organic textiles and safe breakaway hardware.',
    primaryCta: { label: 'Shop Cat Accessories', href: '#catalog' },
    secondaryCta: { label: 'Explore Essentials', to: '/shop?pet=cats' },
    proof: 'Loved by thousands of happy feline friends',
    image: undefined,
    imageAlt: 'A relaxed cat wearing a velvet collar',
    icon: Cat,
  },

  trust: [
    { icon: Truck, title: 'Free Express Shipping', text: `On qualifying orders` },
    { icon: RefreshCw, title: `${RETURN_DAYS}-Day Hassle-Free Returns`, text: 'Satisfaction guaranteed' },
    { icon: ShieldCheck, title: '100% Certified Safe', text: 'Vet-approved non-toxic materials' },
    { icon: Award, title: 'Handcrafted Luxury', text: 'Designed for your cat' },
  ],

  categories: {
    eyebrow: 'Curated essentials',
    title: 'Shop Cat',
    accent: 'Accessories',
    subtitle: 'Everything your cat needs for comfort, care, play and adventures.',
    hideEmpty: false,
    // `q` / `dept` decide where each tile leads (and hide it when it would be empty)
    items: [
      { label: 'Cat Collars', q: 'collar', icon: Ribbon },
      { label: 'Harnesses', q: 'harness', icon: Link2 },
      { label: 'Cat Leashes', q: 'leash', icon: Footprints },
      { label: 'ID Tags', q: 'tag', icon: Tag },
      { label: 'Food & Bowls', q: 'bowl', icon: UtensilsCrossed },
      { label: 'Feeding Mats', q: 'feeding mat', icon: Square },
      { label: 'Cat Beds', q: 'bed', icon: Bed },
      { label: 'Blankets', q: 'blanket', icon: Layers },
      { label: 'Cat Carriers', q: 'carrier', icon: Luggage },
      { label: 'Travel Bags', q: 'travel bag', icon: Backpack },
      { label: 'Grooming Brushes', q: 'brush', icon: Brush },
      { label: 'Nail Clippers', q: 'clipper', icon: Scissors },
      { label: 'Interactive Toys', q: 'toy', icon: Gamepad2 },
      { label: 'Cat Scratchers', q: 'scratch', icon: Cat },
      { label: 'Cat Furniture', q: 'furniture', icon: Armchair },
      { label: 'Litter Mats', q: 'litter mat', icon: Grip },
      { label: 'Litter Scoops', q: 'scoop', icon: Shovel },
      { label: 'Other Essentials', icon: Sparkles },
    ],
  },

  philosophy: {
    eyebrow: 'Our philosophy',
    title: 'Made for Curious Cats.',
    accent: 'Honoring feline sensory needs.',
    body:
      'At The Velvet Tails, we understand that cats perceive their world through heightened sensory touch, sound and scent. That is why every piece is shaped with ergonomic geometry, featherlight weights and organic, whole-food materials.',
    features: [
      { icon: Leaf, title: 'Comfortable Materials', text: '100% organic fabrics, vegetable-tanned leather and soft natural textiles.' },
      { icon: Feather, title: 'Thoughtfully Designed', text: 'Whisker-wide bowls, silent hardware and gentle, no-pressure fits.' },
      { icon: Heart, title: 'Everyday Functionality', text: 'Easy to clean, built to last and made for daily rituals.' },
      { icon: ShieldCheck, title: 'Cat-Friendly Details', text: 'Breakaway safety clasps and non-toxic finishes throughout.' },
    ],
    cta: { label: 'Explore Collection', to: `${PATH}#catalog` },
    quote: { text: 'It’s so gentle on my cat, we actually need a bigger collection!', author: 'A verified cat parent' },
    imageAlt: 'A curious cat beside a sisal scratching post',
    icon: Cat,
  },

  bestsellers: {
    eyebrow: 'Pet parent favorites',
    title: 'Cat Accessories',
    accent: 'Bestsellers',
    viewAll: { label: 'View all products', to: `/shop?pet=cat&tag=bestseller` },
  },

  spotlight: {
    eyebrow: 'Signature series',
    title: 'Collars & Harnesses.',
    accent: 'Comfortable, secure and beautifully designed for everyday cats.',
    body:
      'Every outdoor stroll and indoor nap should feel effortless. Made from soft velvet and breathable cotton, engineered with silent breakaway hardware.',
    chips: [
      { label: 'Cat Collars', q: 'collar' },
      { label: 'Cat Harnesses', q: 'harness' },
      { label: 'Cat Leashes', q: 'leash' },
      { label: 'ID Tags', q: 'tag' },
      { label: 'Walking Accessories', q: 'walking' },
      { label: 'Safety Accessories', q: 'safety' },
    ],
    cta: { label: 'Shop Collars & Harnesses', q: 'collar' },
    imageAlt: 'A cat on an evening walk in a velvet harness',
    icon: Link2,
  },

  essentials: {
    eyebrow: 'Everyday editions',
    title: 'Everyday Cat',
    accent: 'Essentials',
    subtitle: 'Curated products designed to blend seamlessly into your curated home.',
    items: [
      { title: 'Feeding & Dining', text: 'Whisker-friendly bowls, fountains and mats for stress-free mealtimes.', q: 'bowl', icon: UtensilsCrossed },
      { title: 'Sleep & Comfort', text: 'Cocoon beds, plush pods and soft blankets for deep, quiet naps.', q: 'bed', icon: Moon },
      { title: 'Grooming & Care', text: 'Gentle brushes and botanical care that cats actually tolerate.', q: 'brush', icon: Brush },
      { title: 'Play & Enrichment', text: 'Organic-wool teasers and scratchers that keep curious minds busy.', q: 'toy', icon: Gamepad2 },
    ],
  },

  fresh: {
    eyebrow: 'Fresh from the atelier',
    title: 'New for',
    accent: 'Your Cat',
    viewAll: { label: 'View all new arrivals', to: '/shop?pet=cat&sort=newest' },
  },

  why: {
    title: 'Why Choose',
    accent: 'The Velvet Tails?',
    subtitle: 'Thoughtfully chosen for cats, rigorously approved by veterinarians.',
    items: [
      { icon: Gem, title: 'Premium Quality', text: 'Carefully selected products made for everyday royal comfort.' },
      { icon: ShieldCheck, title: 'Safe & Pet Friendly', text: 'Made with safe, non-toxic organic materials and botanicals.' },
      { icon: Heart, title: 'Loved by Pets', text: 'Curated products that cats truly adore using daily.' },
      { icon: Truck, title: 'Fast & Reliable', text: 'Swift and safe delivery guaranteed to your doorstep.' },
    ],
  },

  testimonials: {
    eyebrow: 'Voices of love',
    title: 'What Pet Parents',
    accent: 'Are Saying',
    subtitle: 'Real experiences from verified members of our family.',
    items: [], // filled with real reviews from the API
  },

  closing: {
    eyebrow: 'Special cat collection',
    title: 'More Comfort. More Care.',
    accent: 'More Happy Cats.',
    body: 'Discover thoughtfully selected pieces for every moment of their day, from first light to the last cozy nap.',
    cta: { label: 'Shop Cat Accessories', to: `${PATH}#catalog` },
    imageAlt: 'A cat curled up asleep in a plush donut bed',
    icon: Home,
  },

  catalog: {
    eyebrow: 'The complete catalog',
    title: 'Shop All Cat',
    accent: 'Accessories',
    subtitle: 'Explore our complete collection of thoughtfully selected cat essentials.',
  },
};
