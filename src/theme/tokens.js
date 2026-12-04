// Single source of truth for The Velvet Tails "Tag Shop" (storefront) and "Plum Console" (admin) design tokens.
export const tokens = {
  colors: {
    // Existing tokens (preserved for admin, checkout, and account pages)
    'velvet-purple': '#5C3975',
    'velvet-purple-dark': '#4A2D5E',
    'velvet-golden': '#CBB26A',
    'velvet-golden-dark': '#B89D5A',
    'velvet-plum': '#2B1536',
    'velvet-cream': '#FAF6F1',
    'velvet-lavender': '#F3E8FA',
    'velvet-lavender-deep': '#E6D3F3',
    'velvet-ink': '#2A2230',
    'velvet-muted': '#6B6272',
    'velvet-line': '#E7DDEE',

    // Tag Shop additions
    'velvet-page': '#F6EEFB',
    'velvet-gold-ink': '#6B4F0E',
    'velvet-plum-soft': '#432553',
  },
  fontFamily: {
    display: ['Fredoka', 'system-ui', 'sans-serif'],
    accent: ['Fredoka', 'system-ui', 'sans-serif'],
    body: ['Mulish', 'system-ui', '-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
  },
  borderWidth: {
    3: '3px',
  },
  borderRadius: {
    card: '28px',
    tag: '56px',
    'tag-sm': '40px',
    '4xl': '2rem',
  },
  boxShadow: {
    '2xs': '0 1px 0 0 rgb(0 0 0 / 0.05)',
    xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    card: '0 6px 24px rgba(92,57,117,0.08)',
    pop: '0 18px 48px rgba(43,21,54,0.18)',
    'sticker-sm': '4px 4px 0 #2B1536',
    sticker: '6px 6px 0 #2B1536',
    'sticker-lg': '8px 8px 0 #2B1536',
  },
  maxWidth: {
    container: '1200px',
  },
  aspectRatio: {
    '4/3': '4 / 3',
    '16/10': '16 / 10',
    '3/4': '3 / 4',
    '4/5': '4 / 5',
    '5/4': '5 / 4',
  },
  backdropBlur: {
    xs: '2px',
  },
  spacing: {
    88: '22rem',
  },
  transitionDuration: {
    fast: '150ms',
    base: '250ms',
    slow: '400ms',
  },
  keyframes: {
    fadeIn: {
      from: { opacity: '0', transform: 'translateY(-4px)' },
      to: { opacity: '1', transform: 'none' },
    },
    opacityIn: {
      from: { opacity: '0.25' },
      to: { opacity: '1' },
    },
    slideUp: {
      from: { transform: 'translateY(100%)' },
      to: { transform: 'none' },
    },
  },
  animation: {
    fadeIn: 'fadeIn 0.2s ease-out',
    opacityIn: 'opacityIn 150ms ease-out',
    slideUp: 'slideUp 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
  admin: {
    borderWidth: {
      console: '1px',
      'console-strong': '2px',
    },
    borderRadius: {
      console: '10px',
      'console-md': '12px',
      'console-lg': '16px',
    },
    boxShadow: {
      console: '0 1px 2px rgba(43, 21, 54, 0.06)',
      'console-modal': '0 12px 32px rgba(43, 21, 54, 0.25)',
    },
    minHeight: {
      'console-control': '40px',
      'console-control-sm': '34px',
      'console-touch': '44px',
    },
    spacing: {
      'console-sidebar': '260px',
      'console-topbar': '56px',
    },
  },
};

export default tokens;
