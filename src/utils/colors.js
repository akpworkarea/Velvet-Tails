// src/utils/colors.js
export const COLOR_MAP = {
  purple: '#5C3975',
  plum: '#2B1536',
  lilac: '#C8A2E0',
  cream: '#F3E9D8',
  gold: '#CBB26A',
  black: '#222222',
  white: '#FFFFFF',
  tan: '#D2B48C',
  beige: '#E8DCC4',
  pink: '#E8A0A8',
  green: '#8FAF8A',
  blue: '#7BA0C0',
  grey: '#A0A0A0',
  gray: '#A0A0A0',
  brown: '#8B5A2B',
  sage: '#9CAF88',
};

export const getColorHex = (name) => {
  if (!name) return null;
  const key = String(name).toLowerCase().trim();
  return COLOR_MAP[key] || null;
};