// Tailwind preset deriving storefront and Plum Console admin tokens from tokens.js.
import { tokens } from './tokens.js';

export const velvetPreset = {
  theme: {
    extend: {
      colors: tokens.colors,
      fontFamily: tokens.fontFamily,
      borderWidth: {
        ...tokens.borderWidth,
        ...tokens.admin.borderWidth,
      },
      borderRadius: {
        ...tokens.borderRadius,
        ...tokens.admin.borderRadius,
      },
      boxShadow: {
        ...tokens.boxShadow,
        ...tokens.admin.boxShadow,
      },
      maxWidth: tokens.maxWidth,
      aspectRatio: tokens.aspectRatio,
      backdropBlur: tokens.backdropBlur,
      spacing: {
        ...tokens.spacing,
        ...tokens.admin.spacing,
      },
      minHeight: tokens.admin.minHeight,
      transitionDuration: tokens.transitionDuration,
      keyframes: tokens.keyframes,
      animation: tokens.animation,
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.no-scrollbar': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },
        '.scrollbar-thin': {
          'scrollbar-width': 'thin',
          'scrollbar-color': `${tokens.colors['velvet-lavender-deep']} transparent`,
        },
      });
    },
  ],
};

export default velvetPreset;
