// src/config/storeRules.js
export const SHIPPING = {
    freeThresholdRupees: 500,
    tiers: [
        { minRupees: 500, feeRupees: 0 },
        { minRupees: 200, feeRupees: 30 },
        { minRupees: 0, feeRupees: 50 },
    ],
};

// Subtotal (paise me) leta hai aur Rupees return karta hai
export const calcShippingRupees = (subtotalPaise) => {
    const rupees = (subtotalPaise || 0) / 100;
    const tier = SHIPPING.tiers.find((t) => rupees >= t.minRupees);
    return tier ? tier.feeRupees : 0;
};

export const freeShippingProgress = (subtotalPaise = 0) => {
    const thresholdPaise = SHIPPING.freeThresholdRupees * 100;
    return {
        qualified: subtotalPaise >= thresholdPaise,
        remainingPaise: Math.max(0, thresholdPaise - subtotalPaise),
        percent: Math.min(100, Math.round((subtotalPaise / thresholdPaise) * 100)),
    };
};

export const RETURN_DAYS = 15;
export const CUSTOMER_CLAIM = '50,000+';
export const DELIVERY_ESTIMATE = ''; // '' = hidden until confirmed

export const CONTACT = {
    email: 'hello@thevelvettails.com',
    phone: '', // hidden (no fake +1 US numbers)
    hours: 'Mon - Sat: 9:00 AM - 7:00 PM | Sun: 10:00 AM - 4:00 PM',
};

export const SOCIAL = {
    instagram: 'https://www.instagram.com/thevelvettails',
    facebook: '',
    pinterest: '',
    tiktok: '',
};

export const PAYMENT_BADGES = ['VISA', 'MASTERCARD', 'RUPAY', 'UPI'];

export const FEATURES = {
    newsletter: false,
    offerBanner: true,
    testimonials: true,
    testimonialsVerifiedLabel: false,
    instagram: true,
    customerClaim: true,
    wishlist: true,
};

export const PRICE_TIERS = [
    { label: 'Under ₹500', min: 0, max: 49999 },
    { label: '₹500 - ₹1,000', min: 50000, max: 100000 },
    { label: '₹1,000 - ₹2,500', min: 100001, max: 250000 },
    { label: '₹2,500+', min: 250001, max: Infinity },
];