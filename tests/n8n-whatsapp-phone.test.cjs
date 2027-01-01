const { test } = require('node:test');
const assert = require('node:assert/strict');
const { whatsappDigits } = require('../scripts/n8n/phone-policy.cjs');
test('Nigerian local and international formats map to the same WhatsApp recipient', () => {
  for (const phone of [
    '08061234567',
    '8061234567',
    '2348061234567',
    '+234 806 123 4567',
    '002348061234567',
    '+234 (0) 806 123 4567',
  ])
    assert.equal(whatsappDigits(phone), '2348061234567', phone);
});
test('international contacts retain their country code', () => {
  assert.equal(whatsappDigits('+44 7700 900123'), '447700900123');
  assert.equal(whatsappDigits('+86 185 8857 9142'), '8618588579142');
});
test('invalid or absent contacts never become API recipients', () => {
  for (const value of [
    '',
    null,
    undefined,
    'abc',
    '+08061234567',
    '+234+8061234567',
    '123',
    '000',
    '08061234567 ext 2',
  ])
    assert.equal(whatsappDigits(value), null, String(value));
});
