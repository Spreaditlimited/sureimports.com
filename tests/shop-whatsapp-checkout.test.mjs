import assert from 'node:assert/strict';
import test from 'node:test';

import { checkoutInput, guestCheckoutInput } from '../lib/shop/policy.ts';

const base = {
  cartItems: [{ pidProduct: 'REAL-PHONE', quantity: 1 }],
  shippingAddress: '10 Adeola Odeku Street, Lagos',
  requestKey: 'c716a4cc-4ec2-45b0-a3a6-cd2b130ea317',
  totalAmount: 250000,
};

test('both signed-in and guest store payments require a Nigerian WhatsApp number', () => {
  assert.equal(checkoutInput.safeParse(base).success, false);
  assert.equal(guestCheckoutInput.safeParse({
    ...base,
    contactName: 'Test Customer',
    contactEmail: 'customer@example.com',
    guestToken: 'a'.repeat(64),
  }).success, false);
  for (const number of ['0803 123 4567', '+2348031234567', '2348031234567']) {
    assert.equal(checkoutInput.safeParse({ ...base, whatsappNumber: number }).success, true);
  }
  for (const number of ['12345', '001234567890', '0803123456', '+2341234567890']) {
    assert.equal(checkoutInput.safeParse({ ...base, whatsappNumber: number }).success, false);
  }
});
