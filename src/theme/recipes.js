// Reusable Tailwind utility recipes for the Tag Shop design system.
export const recipes = {
  container: 'max-w-container mx-auto px-4 md:px-6 lg:px-8',
  sectionPad: 'py-8 md:py-12 lg:py-14',
  sticker: 'bg-white border-3 border-velvet-plum rounded-card shadow-sticker',
  stickerSm: 'bg-white border-3 border-velvet-plum rounded-2xl shadow-sticker-sm',
  stickerLg: 'border-3 border-velvet-plum rounded-card shadow-sticker-lg',
  stickerInteractive:
    'motion-safe:transition-transform duration-fast ease-out motion-safe:hover:-translate-x-0.5 motion-safe:hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5',
  focusRing:
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-velvet-golden focus-visible:ring-offset-2 focus-visible:ring-offset-velvet-plum',
  eyebrow:
    'inline-block text-xs md:text-[13px] font-body font-extrabold uppercase tracking-[0.14em] text-velvet-gold-ink',
  cardFills: {
    white: 'bg-white text-velvet-ink',
    gold: 'bg-velvet-golden text-velvet-plum',
    lavender: 'bg-velvet-lavender text-velvet-ink',
    lavenderDeep: 'bg-velvet-lavender-deep text-velvet-plum',
    purple: 'bg-velvet-purple text-white',
    plum: 'bg-velvet-plum text-white',
  },
};

export default recipes;
