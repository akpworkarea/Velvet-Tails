// src/content/pets.js
export const petsContent = {
  dog: {
    hero: {
      eyebrow: 'CANINE LUXURY COLLECTION',
      title: 'Shop For',
      accentTitle: 'Dogs.',
      subtitle: 'Ergonomic harnesses, whisper-soft collars, and durable play essentials designed for joyful adventures.',
      chips: ['Tactile Comfort', 'Non-Toxic Materials', 'Vet Consulted'],
      shopLink: '/shop?pet=dog',
      exploreLink: '/shop?pet=dog&tag=featured',
      heroImage: '/categories/harnessSets.jpeg',
    },
    editorialCards: [
      {
        title: 'Walk & Wander',
        subtitle: 'Padded harnesses & balanced leashes',
        link: '/shop?pet=dog&dept=accessories',
        image: '/categories/nightWalkSets.jpeg',
      },
      {
        title: 'Quiet Rest',
        subtitle: 'Orthopedic & velveteen canine loungers',
        link: '/shop?pet=dog&dept=beds',
        image: '/categories/playtimeEssentials.jpeg',
      },
      {
        title: 'Wholesome Feasts',
        subtitle: 'Elevated ergonomic bowls & clean dining',
        link: '/shop?pet=dog&dept=feeding',
        image: '/categories/collars.jpeg',
      },
    ],
    spotlight: {
      title: 'Canine Atelier Spotlight',
      desc: 'Engineered for daily resilience, sensory serenity, and refined walking harmony.',
      linkChips: [
        { label: 'Padded Harnesses', to: '/shop?pet=dog&q=harness' },
        { label: 'Reflective Leashes', to: '/shop?pet=dog&q=leash' },
        { label: 'Chew-Safe Toys', to: '/shop?pet=dog&dept=toys' },
      ],
    },
    madeWithMind: [
      { title: 'Trachea Safe', desc: 'No-choke chest plates that distribute pull forces safely.' },
      { title: 'All-Weather Durability', desc: 'Water-repellent, dirt-resistant exterior microfibers.' },
      { title: 'Whisper Hardware', desc: 'Coated clasps that prevent clinking and sensory anxiety.' },
      { title: 'Reinforced Webbing', desc: 'Tensile-tested seams built for energetic pups of all sizes.' },
    ],
    ctaBand: {
      title: 'Pamper Your Canine Companion Today',
      subtitle: 'Free express shipping on all orders over Rs 500.',
      buttonText: 'EXPLORE DOG ESSENTIALS',
      buttonLink: '/shop?pet=dog',
    },
    testimonials: [
      {
        name: 'Kabir & Milo',
        quote: 'The harness completely stopped Milo from pulling, and the velvet lining leaves zero chafing.',
        initials: 'KM',
      },
      {
        name: 'Sneha & Bruno',
        quote: 'Finally a pet accessory brand that looks sophisticated in an apartment and stands up to daily wear.',
        initials: 'SB',
      },
    ],
  },
  cat: {
    hero: {
      eyebrow: 'FELINE ATELIER COLLECTION',
      title: 'Shop For',
      accentTitle: 'Cats.',
      subtitle: 'Sensory-gentle collars, serene lounging cocoons, and whisker-friendly dining sets for royalty.',
      chips: ['Whisker Friendly', 'Ultra Soft Velvet', 'Featherlight Breakaway'],
      shopLink: '/shop?pet=cat',
      exploreLink: '/shop?pet=cat&tag=featured',
      heroImage: '/categories/collars.jpeg',
    },
    editorialCards: [
      {
        title: 'Whisker-Friendly Dining',
        subtitle: 'Shallow bowls preventing whisker fatigue',
        link: '/shop?pet=cat&dept=feeding',
        image: '/categories/accessories.jpeg',
      },
      {
        title: 'Cocoon Loungers',
        subtitle: 'Enclosed plush beds for anxious cats',
        link: '/shop?pet=cat&dept=beds',
        image: '/categories/lpHarnessSets.jpeg',
      },
      {
        title: 'Safety Breakaways',
        subtitle: 'Featherlight collars with quick-release clasps',
        link: '/shop?pet=cat&dept=accessories',
        image: '/categories/collars.jpeg',
      },
    ],
    spotlight: {
      title: 'Feline Atelier Spotlight',
      desc: 'Crafted specifically around natural feline instincts, delicate whiskers, and safe exploration.',
      linkChips: [
        { label: 'Breakaway Collars', to: '/shop?pet=cat&q=collar' },
        { label: 'Whisker Bowls', to: '/shop?pet=cat&dept=feeding' },
        { label: 'Plush Scratchers', to: '/shop?pet=cat&q=scratch' },
      ],
    },
    madeWithMind: [
      { title: 'Whisker Comfort', desc: 'Wide, low-rimmed silhouettes eliminate whisker stress.' },
      { title: 'Safety Breakaways', desc: 'Emergency release buckles activate under gentle tension.' },
      { title: 'Velveteen Textures', desc: 'Irresistible tactile softness cats adore kneading.' },
      { title: 'Hypoallergenic Care', desc: 'Breathable, dust-mite resistant natural fabrics.' },
    ],
    ctaBand: {
      title: 'Give Your Feline Sovereign The Royal Treatment',
      subtitle: 'Free express shipping on all orders over Rs 500.',
      buttonText: 'EXPLORE CAT ESSENTIALS',
      buttonLink: '/shop?pet=cat',
    },
    testimonials: [
      {
        name: 'Meera & Luna',
        quote: 'Luna refused bowls before we found these shallow ceramic ones. She eats peacefully now.',
        initials: 'ML',
      },
      {
        name: 'Dev & Simba',
        quote: 'The breakaway collar gives me immense peace of mind. Super soft and looks stunning.',
        initials: 'DS',
      },
    ],
  },
};

export default petsContent;
