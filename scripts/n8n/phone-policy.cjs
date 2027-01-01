function whatsappDigits(value) {
  const raw = String(value ?? '').trim();
  if (!raw || !/^\+?[\d\s().-]+$/.test(raw)) return null;
  let digits = raw.replace(/\D/g, '');
  const international = raw.startsWith('+') || digits.startsWith('00');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (international) {
    if (/^2340[789]\d{9}$/.test(digits)) digits = '234' + digits.slice(4);
  } else if (/^0[789]\d{9}$/.test(digits)) digits = '234' + digits.slice(1);
  else if (/^[789]\d{9}$/.test(digits)) digits = '234' + digits;
  if (!/^[1-9]\d{9,14}$/.test(digits)) return null;
  return digits;
}
module.exports = { whatsappDigits };
