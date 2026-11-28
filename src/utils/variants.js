export const findVariant = (variants, color, size) =>
  variants.find((v) => (v.color?.name || null) === (color || null) && (v.size?.label || null) === (size || null)) || null;
