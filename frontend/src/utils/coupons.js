/**
 * Coupon and Promo Code discount definitions & validation helpers for NVSHOP.LK
 */

export const AVAILABLE_COUPONS = [
  {
    code: 'NVNEW10',
    type: 'percentage',
    value: 10,
    minSpend: 10000,
    maxDiscount: 50000,
    description: '10% discount on orders above LKR 10,000 (Max discount LKR 50,000)',
  },
  {
    code: 'NVFIRST',
    type: 'percentage',
    value: 15,
    minSpend: 50000,
    maxDiscount: 100000,
    description: '15% discount on orders above LKR 50,000 (Max discount LKR 100,000)',
  },
  {
    code: 'NVFLAT1000',
    type: 'flat',
    value: 1000,
    minSpend: 100000,
    maxDiscount: 1000,
    description: 'Flat LKR 1,000 discount on orders above LKR 100,000',
  },
];

/**
 * Validates a coupon code against a given subtotal.
 * @param {string} rawCode - User input coupon code
 * @param {number} subtotal - Current cart items subtotal
 * @returns {{ valid: boolean, discount: number, message: string, coupon: object|null }}
 */
export function validateCoupon(rawCode, subtotal) {
  const code = (rawCode || '').trim().toUpperCase();
  const sub = Number(subtotal) || 0;

  if (!code) {
    return {
      valid: false,
      discount: 0,
      message: 'Please enter a coupon code.',
      coupon: null,
    };
  }

  const coupon = AVAILABLE_COUPONS.find((c) => c.code.toUpperCase() === code);

  if (!coupon) {
    return {
      valid: false,
      discount: 0,
      message: `Coupon code "${code}" is invalid or expired.`,
      coupon: null,
    };
  }

  if (sub < coupon.minSpend) {
    return {
      valid: false,
      discount: 0,
      message: `Coupon "${coupon.code}" requires a minimum spend of LKR ${coupon.minSpend.toLocaleString()}.`,
      coupon: null,
    };
  }

  let discount = 0;
  if (coupon.type === 'percentage') {
    discount = Math.round((sub * coupon.value) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else if (coupon.type === 'flat') {
    discount = Math.min(coupon.value, sub);
  }

  return {
    valid: true,
    discount,
    message: `Coupon "${coupon.code}" applied successfully! You save LKR ${discount.toLocaleString()}.`,
    coupon: {
      ...coupon,
      appliedDiscount: discount,
    },
  };
}

/**
 * Recalculates discount dynamically for an already applied coupon as the cart subtotal changes.
 * @param {object|null} coupon
 * @param {number} subtotal
 * @returns {number}
 */
export function calculateDiscount(coupon, subtotal) {
  if (!coupon) return 0;
  const sub = Number(subtotal) || 0;
  if (sub < (coupon.minSpend || 0)) return 0;

  if (coupon.type === 'percentage') {
    const raw = Math.round((sub * coupon.value) / 100);
    return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  }
  if (coupon.type === 'flat') {
    return Math.min(coupon.value, sub);
  }
  return 0;
}
