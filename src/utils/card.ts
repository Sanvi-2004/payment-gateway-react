import type { CardType } from '../types/payment';

export function stripNonDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Detects card network from the leading digits (BIN prefix).
 */
export function detectCardType(rawNumber: string): CardType {
  const digits = stripNonDigits(rawNumber);
  if (!digits) return 'unknown';

  if (digits.startsWith('4')) return 'visa';
  if (/^3[47]/.test(digits)) return 'amex';
  if (
    /^(5[1-5])/.test(digits) ||
    /^(222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)
  ) {
    return 'mastercard';
  }
  return 'unknown';
}

export function getExpectedCardLength(cardType: CardType): number {
  return cardType === 'amex' ? 15 : 16;
}

export function getExpectedCvvLength(cardType: CardType): number {
  return cardType === 'amex' ? 4 : 3;
}

/**
 * Auto-formats a card number with spaces every 4 digits (e.g. 4242 4242 4242 4242).
 */
export function formatCardNumber(rawValue: string): string {
  const digits = stripNonDigits(rawValue);
  const cardType = detectCardType(digits);
  const maxLen = getExpectedCardLength(cardType);
  const trimmed = digits.slice(0, maxLen);
  const groups = trimmed.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

/**
 * Auto-formats expiry input into MM/YY.
 */
export function formatExpiry(rawValue: string): string {
  const digits = stripNonDigits(rawValue).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Formats card number for the live preview card face.
 */
export function formatCardPreviewNumber(formattedNumber: string): string {
  const digits = stripNonDigits(formattedNumber);
  const cardType = detectCardType(digits);
  const targetLen = getExpectedCardLength(cardType);
  const padded = digits.padEnd(targetLen, '•');
  return padded.match(/.{1,4}/g)?.join(' ') ?? '•••• •••• •••• ••••';
}

export function getCardTypeLabel(cardType: CardType): string {
  switch (cardType) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'Amex';
    default:
      return 'Card';
  }
}

/**
 * Standard Luhn check to catch transposed or mistyped card digits.
 */
export function passesLuhnCheck(rawNumber: string): boolean {
  const digits = stripNonDigits(rawNumber);
  if (digits.length < 13) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}
