// src/content/homeContent.js
export const homeContent = {
  hero: {
    eyebrow: 'PREMIUM PET ESSENTIALS',
    title: 'Everything They Love.',
    titleAccent: 'Everything They Need.',
    subtitle:
      'Thoughtfully selected essentials, bespoke accessories, and everyday indulgences crafted for the comfort of modern dogs and cats.',
    primaryCta: 'SHOP NOW',
    secondaryCta: 'EXPLORE BESTSELLERS',
    socialProof: 'happy pets treated worldwide',
  },
  categories: [
    { label: 'Toys', to: '/shop?dept=toys', fallbackDept: 'toys' },
    { label: 'Treats', to: '/shop?dept=treats-food', fallbackDept: 'treats-food' },
    { label: 'Accessories', to: '/shop?dept=accessories', fallbackDept: 'accessories' },
    { label: 'Grooming', to: '/shop?dept=grooming', fallbackDept: 'grooming' },
    { label: 'Dog Beds', to: '/shop?pet=dog&dept=beds', fallbackPet: 'dog' },
    { label: 'Cat Loungers', to: '/shop?pet=cat&dept=beds', fallbackPet: 'cat' },
  ],
  whyChoose: [
    {
      icon: 'heart',
      title: 'PREMIUM QUALITY',
      desc: 'Selected natural fibers, sturdy brass accents, and ultra-plush sensory weaves.',
    },
    {
      icon: 'shield',
      title: 'SAFE & PET FRIENDLY',
      desc: 'Certified non-toxic dyes, chew-resilient stitching, and vet-approved ergonomic curves.',
    },
    {
      icon: 'star',
      title: 'LOVED BY PETS',
      desc: 'Tested and cherished by thousands of discerning furry companions for unmatched coziness.',
    },
    {
      icon: 'truck',
      title: 'FAST & RELIABLE',
      desc: 'Prompt doorstep delivery with pristine protective packaging across India.',
    },
  ],
  storyTeaser: {
    eyebrow: 'OUR STORY',
    heading: 'Made for the Moments',
    headingAccent: 'That Truly Matter.',
    p1: "At The Velvet Tails, we believe a home should be an open embrace — where your pets roam with effortless comfort and graceful elegance. We've dedicated ourselves to creating timeless pet accessories that look stunning in your living room and feel pure heaven against sensitive skin.",
    p2: 'From the quiet sunrise head-rests to energetic outdoor trails, each piece is engineered with vet-certified ergonomic geometry and sensory softness for peace of mind.',
    quote: 'Unmatched tenderness and durability. Truly transforms our daily walk ritual.',
  },
  testimonials: [
    {
      name: 'Devon Lane',
      pet: 'Golden Retriever Parent',
      text: 'The velvet harness is miraculously soft yet completely sturdy. Milo used to dread leash time, now he brings it to me every morning.',
      initials: 'DL',
    },
    {
      name: 'Courtney Henry',
      pet: 'Persian Cat Mom',
      text: 'The whisker-friendly ceramic bowl looks like a gallery sculpture in our kitchen. Impeccable finish and zero neck strain for my cat.',
      initials: 'CH',
    },
    {
      name: 'Dianne Russell',
      pet: 'Beagle Parent',
      text: 'Prompt delivery and the packaging felt genuinely luxurious. Bella immediately claimed the calming lounger as her permanent spot.',
      initials: 'DR',
    },
  ],
};
