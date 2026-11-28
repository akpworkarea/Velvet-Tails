// Tailwind preset deriving all colors, typography, radii, shadows, and helpers from tokens.js.
import { tokens } from './tokens.js';

export const velvetPreset = {
  theme: {
    extend: {
      colors: tokens.colors,
      fontFamily: tokens.fontFamily,
      borderWidth: tokens.borderWidth,
      borderRadius: tokens.borderRadius,
      boxShadow: tokens.boxShadow,
      maxWidth: tokens.maxWidth,
      aspectRatio: tokens.aspectRatio,
      backdropBlur: tokens.backdropBlur,
      spacing: tokens.spacing,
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
