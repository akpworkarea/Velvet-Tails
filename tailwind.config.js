import velvetPreset from './src/theme/tailwind.preset.js';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [velvetPreset],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  future: {
    hoverOnlyWhenSupported: true,
  },
};