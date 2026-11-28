// Address helpers (rules: guide §4.2)
const digits = (v) => v.replace(/\D/g, '');
export const cleanPhone = (v) => {
  const d = digits(v);
  return d.length > 10 ? d.slice(-10) : d;
};
export const validateAddress = (f) => {
  const e = {};
  const len = (s, a, b) => s.trim().length >= a && s.trim().length <= b;
  if (!len(f.name, 2, 60)) e.name = 'Name must be 2–60 characters';
  if (!/^[6-9]\d{9}$/.test(cleanPhone(f.phone))) e.phone = 'Enter a valid 10-digit mobile number (starts with 6–9)';
  if (!len(f.street, 5, 200)) e.street = 'Street address must be 5–200 characters';
  if (!len(f.city, 2, 60)) e.city = 'City must be 2–60 characters';
  if (!len(f.state, 2, 60)) e.state = 'State must be 2–60 characters';
  if (!/^[1-9]\d{5}$/.test(f.pincode)) e.pincode = 'Enter a valid 6-digit pincode';
  return e;
};
