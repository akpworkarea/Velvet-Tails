import { ENGRAVING_ALLOWED } from '@/utils/guestStore';

export const engravingError = (cfg, lines) => {
  if (!cfg?.enabled) return '';
  const filled = lines.map((l) => l.trim()).filter(Boolean);
  if (cfg.required && !filled.length) return `${cfg.label || 'Engraving'} text is required`;
  if (lines.some((l) => !ENGRAVING_ALLOWED.test(l))) return "Some characters cannot be engraved. Use letters, numbers, spaces and . , ' & - @ # / ( ) + ! ? :";
  return '';
};
