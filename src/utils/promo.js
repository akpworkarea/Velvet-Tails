// src/utils/promo.js
export const estimateDiscountPaise = (d, subtotalPaise = 0) => {
  if (!d) return 0;
  if (d.minOrderValue && subtotalPaise < d.minOrderValue) return 0;
  let v = d.type === 'fixed' ? d.value : Math.round((subtotalPaise * d.value) / 100);
  if (d.maxDiscountAmount && v > d.maxDiscountAmount) v = d.maxDiscountAmount;
  return Math.min(v, subtotalPaise);
};