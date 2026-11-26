const baseAmountPaise = 100000;
const earlyMeritGrantPaise = 40000;
const additionalConcessionPaise = 17712;
const taxableAmountPaise =
  baseAmountPaise - earlyMeritGrantPaise - additionalConcessionPaise;
const gstAmountPaise = Math.round(taxableAmountPaise * 0.18);
const totalAmountPaise = taxableAmountPaise + gstAmountPaise;

export const paymentPricing = Object.freeze({
  baseAmount: baseAmountPaise / 100,
  earlyMeritGrant: earlyMeritGrantPaise / 100,
  additionalConcession: additionalConcessionPaise / 100,
  taxableAmount: taxableAmountPaise / 100,
  gstRate: 18,
  gstAmount: gstAmountPaise / 100,
  totalAmount: totalAmountPaise / 100,
});

export function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
}
