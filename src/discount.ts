export type Tier = 'basic' | 'silver' | 'gold';

const TIER: Record<Tier, number> = {
  basic: 0,
  silver: 0.05,
  gold: 0.1,
};

export function calcDiscountRate(
  tier: Tier,
  subtotal: number,
  promo = 0,
): number {
  if (promo < 0) {
    throw new Error('INVALID_PROMO');
  }

  let rate = TIER[tier];
  if (subtotal >= 2000) {
    rate += 0.05;
  }

  return Math.min(rate + promo, 0.25);
}
