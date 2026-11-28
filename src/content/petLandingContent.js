// src/content/petLandingContent.js
export const petLandingContent = {
  dog: {
    hero: {
      eyebrow: 'CANINE LUXURY ESSENTIALS',
      title: 'Shop For',
      accent: 'Dogs.',
      subtitle: 'Engineered for loyal walks, peaceful snoozes, and tactile sensory comfort. Vet-approved materials crafted for every breed.',
      chips: ['Walk-Ready Harnesses', 'Sensory Beds', 'Organic Treats', 'Whisper Bowls'],
    },
    editorialCards: [
      {
        title: 'Walk & Travel Essentials',
        desc: 'Tactile velvet harnesses, shock-absorbing leashes, and odor-resistant collar bands.',
        to: '/shop?pet=dog&dept=accessories',
        image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&auto=format&fit=crop&q=80',
      },
      {
        title: 'Rest & Recovery Loungers',
        desc: 'Orthopedic memory foam and machine-washable plush covers for deep sleep.',
        to: '/shop?pet=dog&dept=beds',
        image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=600&auto=format&fit=crop&q=80',
      },
      {
        title: 'Dining & Nourishment',
        desc: 'Elevated ceramic dining bowls with non-slip weighted silicone bases.',
        to: '/shop?pet=dog&dept=feeding',
        image: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=600&auto=format&fit=crop&q=80',
      },
    ],
    features: [
      { title: 'Ergonomic Support', desc: 'No-pull chest pressure distribution tested on 50+ breeds.' },
      { title: 'Chew-Resilient', desc: 'Reinforced dual-stitching using recycled botanical fibers.' },
      { title: 'Whisper-Quiet', desc: 'Anti-clatter brass hardware that never jingles or alarms sensitive ears.' },
      { title: 'Easy Hygiene', desc: 'Mud-resistant, stain-treated fabric that washes clean effortlessly.' },
    ],
    spotlight: {
      title: 'The Canine Atelier Spotlight',
      desc: 'Bespoke hand-finished leather fittings paired with buttery velvet ribbons.',
    },
    ctaBand: {
      heading: 'Give Your Dog The Comfort They Deserve',
      sub: 'Join over 50,000+ happy Indian pet parents who switched to non-toxic luxury.',
    },
  },

  cat: {
    hero: {
      eyebrow: 'FELINE ATELIER ESSENTIALS',
      title: 'Shop For',
      accent: 'Cats.',
      subtitle: 'Designed for gentle purrs, vertical perches, and sensitive whiskers. Whisker-fatigue-free ceramics and silky soft lounges.',
      chips: ['Whisker-Relief Bowls', 'Breakaway Collars', 'Catnip Infusions', 'Calming Caves'],
    },
    editorialCards: [
      {
        title: 'Whisker-Friendly Dining',
        desc: 'Shallow, wide ceramic bowls designed specifically to prevent whisker stress.',
        to: '/shop?pet=cat&dept=feeding',
        image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&auto=format&fit=crop&q=80',
      },
      {
        title: 'Safe Breakaway Collars',
        desc: 'Quick-release safety buckles fitted with featherlight brass bells and velvet straps.',
        to: '/shop?pet=cat&dept=accessories',
        image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&auto=format&fit=crop&q=80',
      },
      {
        title: 'Sanctuary Sleep Pods',
        desc: 'Enclosed plush caves crafted for security, privacy, and endless kneading.',
        to: '/shop?pet=cat&dept=beds',
        image: 'https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=600&auto=format&fit=crop&q=80',
      },
    ],
    features: [
      { title: 'Whisker Relief', desc: 'Contoured dishes ensuring zero nerve irritation during mealtime.' },
      { title: 'Breakaway Safety', desc: 'Engineered safety clasps that release under snag pressure.' },
      { title: 'Ultra-Quiet Play', desc: 'Felted wool and organic catnip toys for silent nocturnal play.' },
      { title: 'Shed-Resistant', desc: 'Static-repelling velour covers that repel fur buildup.' },
    ],
    spotlight: {
      title: 'The Feline Atelier Spotlight',
      desc: 'Minimalist aesthetics seamlessly complementing fine interior decor.',
    },
    ctaBand: {
      heading: 'Unconditional Comfort for Your Feline Royal',
      sub: 'Hand-tailored textures crafted with love, warmth, and vet-certified safety.',
    },
  },
};