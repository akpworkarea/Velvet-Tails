// src/content/home.js
export const homeContent = {
  hero: {
    eyebrow: 'PREMIUM PET ESSENTIALS',
    title: 'Everything They Love.',
    accentTitle: 'Everything They Need.',
    subtitle: 'Curated luxury pet essentials crafted for unconditional comfort, non-toxic materials, and modern living.',
    shopNowText: 'SHOP NOW',
    shopNowLink: '/shop',
    exploreText: 'EXPLORE COLLECTION',
    exploreLink: '/shop?tag=featured',
    socialProofText: 'happy pets treated worldwide',
    staticImage: '/categories/playtimeEssentials.jpeg',
  },
  trustStrip: [
    {
      title: 'Free Express Shipping',
      subtitle: 'On all qualifying threshold orders',
    },
    {
      title: 'Hassle-Free Returns',
      subtitle: 'Guaranteed satisfaction or easy return window',
    },
    {
      title: '100% Certified Safe',
      subtitle: 'Vet-approved non-toxic materials',
    },
  ],
  categories: [
    {
      title: 'Toys',
      link: '/shop?dept=toys',
      image: '/categories/playtimeEssentials.jpeg',
      matchKey: 'toys',
    },
    {
      title: 'Treats & Food',
      link: '/shop?dept=treats-food',
      image: '/categories/nightWalkSets.jpeg',
      matchKey: 'treats-food',
    },
    {
      title: 'Accessories',
      link: '/shop?dept=accessories',
      image: '/categories/accessories.jpeg',
      matchKey: 'accessories',
    },
    {
      title: 'Grooming',
      link: '/shop?dept=grooming',
      image: '/categories/collars.jpeg',
      matchKey: 'grooming',
    },
    {
      title: 'For Cats',
      link: '/cats',
      image: '/categories/harnessSets.jpeg',
      matchPet: 'cat',
    },
    {
      title: 'Gift Hampers',
      link: '/shop?tag=gift-sets',
      image: '/categories/lpHarnessSets.jpeg',
      matchTag: 'gift-sets',
    },
  ],
  whyChoose: [
    {
      title: 'Premium Quality',
      desc: 'Crafted with tactile microfibers, reinforced stitching, and heirloom brass hardware.',
    },
    {
      title: 'Safe & Pet Friendly',
      desc: 'Tested thoroughly with non-toxic, pet-safe dyes and veterinary consultation.',
    },
    {
      title: 'Loved by Pets',
      desc: 'Ergonomically contoured silhouettes designed specifically to reduce sensory friction.',
    },
    {
      title: 'Fast & Reliable',
      desc: 'Swift, temperature-controlled doorstep delivery across India with caring assistance.',
    },
  ],
  storyTeaser: {
    eyebrow: 'THE VELVET TAILS ATELIER',
    quote: 'Made for the Moments / That Truly Matter.',
    p1: 'At The Velvet Tails, our philosophy revolves around celebrating the pure bond between people and their animal companions.',
    p2: 'Every creation is an ode to elegance and quiet sensory comfort, transforming daily routines into luxurious memories.',
    ctaText: 'LEARN MORE',
    ctaLink: '/our-story',
    image: '/categories/lpHarnessSets.jpeg',
  },
  newArrivalsBand: {
    heading: 'Pamper Your Pet With Our New Arrivals',
    subheading: 'Discover the latest seasonal textures and gentle silhouettes designed for daily royal comfort.',
    ctaText: 'SHOP NEW ARRIVALS',
    ctaLink: '/shop?sort=newest',
    image1: '/categories/collars.jpeg',
    image2: '/categories/leashes.jpeg',
  },
  testimonials: [
    {
      name: 'Pooja K.',
      pet: 'Golden Retriever Mom',
      initials: 'PK',
      quote: 'The plush harness is incomparably soft. My dog used to fight other harnesses, but walks are a joy now!',
      rating: 5,
    },
    {
      name: 'Rohan M.',
      pet: 'Persian Cat Dad',
      initials: 'RM',
      quote: 'Astonishing build quality and gorgeous muted shades. It looks beautiful in our living room and our cat loves the texture.',
      rating: 5,
    },
    {
      name: 'Dr. Ananya S.',
      pet: 'Veterinary Surgeon & Beagle Parent',
      initials: 'AS',
      quote: 'As a vet, I deeply appreciate the non-toxic, chew-resistant fabrics and thoughtful ergonomic tension distribution.',
      rating: 5,
    },
  ],
  instagramGrid: [
    { image: '/categories/accessories.jpeg', alt: 'Velvet Tails Accessory' },
    { image: '/categories/collars.jpeg', alt: 'Velvet Tails Collar' },
    { image: '/categories/harnessSets.jpeg', alt: 'Velvet Tails Harness' },
    { image: '/categories/nightWalkSets.jpeg', alt: 'Velvet Tails Night Set' },
    { image: '/categories/playtimeEssentials.jpeg', alt: 'Velvet Tails Playtime' },
  ],
};

export default homeContent;