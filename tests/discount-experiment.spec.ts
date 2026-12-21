import { expect, test } from '@playwright/test';
import { calcDiscountRate } from '../src/discount.js';

const variantVBoundaryCases = [
  { subtotal: 1999, expected: 0 },
  { subtotal: 2000, expected: 0.05 },
  { subtotal: 2001, expected: 0.05 },
];

const variantVCapCases = [
  { promo: 0.24, expected: 0.24 },
  { promo: 0.25, expected: 0.25 },
  { promo: 0.3, expected: 0.25 },
];

test.describe('Варіант V — локальна таблиця до написання тестів', () => {
  test('basic має ставку 0', () => {
    expect(calcDiscountRate('basic', 0)).toBe(0);
  });

  test('silver має ставку 0.05', () => {
    expect(calcDiscountRate('silver', 0)).toBeCloseTo(0.05);
  });

  test('gold має ставку 0.1', () => {
    expect(calcDiscountRate('gold', 0)).toBeCloseTo(0.1);
  });

  for (const { subtotal, expected } of variantVBoundaryCases) {
    test(`межа subtotal=${subtotal} має очікувану ставку ${expected}`, () => {
      expect(calcDiscountRate('basic', subtotal)).toBeCloseTo(expected);
    });
  }

  for (const { promo, expected } of variantVCapCases) {
    test(`promo=${promo} дає очікувану ставку ${expected}`, () => {
      expect(calcDiscountRate('basic', 0, promo)).toBeCloseTo(expected);
    });
  }

  test('додає promo до базової ставки', () => {
    expect(calcDiscountRate('gold', 0, 0.04)).toBeCloseTo(0.14);
  });

  test('відхиляє від’ємний promo з INVALID_PROMO', () => {
    expect(() => calcDiscountRate('basic', 0, -0.01))
      .toThrow('INVALID_PROMO');
  });
});
