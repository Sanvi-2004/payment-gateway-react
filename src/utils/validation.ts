import type {
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormValues,
} from '../types/payment';
import {
  detectCardType,
  getExpectedCardLength,
  getExpectedCvvLength,
  passesLuhnCheck,
  stripNonDigits,
} from './card';

export function validateField(
  field: PaymentFormField,
  values: PaymentFormValues
): string | undefined {
  switch (field) {
    case 'cardholderName': {
      const name = values.cardholderName.trim();
      if (!name) return 'Cardholder name is required.';
      if (name.length < 2) return 'Enter at least 2 characters.';
      if (!/^[a-zA-Z\s.'-]+$/.test(name)) {
        return 'Use letters, spaces, hyphens, or apostrophes only.';
      }
      return undefined;
    }

    case 'cardNumber': {
      const digits = stripNonDigits(values.cardNumber);
      if (!digits) return 'Card number is required.';
      const cardType = detectCardType(digits);
      const expectedLen = getExpectedCardLength(cardType);
      if (digits.length !== expectedLen) {
        return `Enter a valid ${expectedLen}-digit card number.`;
      }
      if (!passesLuhnCheck(digits)) {
        return 'Card number appears invalid. Please double-check the digits.';
      }
      return undefined;
    }

    case 'expiry': {
      const raw = values.expiry.trim();
      if (!raw) return 'Expiry date is required.';
      const match = /^(\d{2})\/(\d{2})$/.exec(raw);
      if (!match) return 'Use MM/YY format.';

      const month = Number(match[1]);
      const year = 2000 + Number(match[2]);
      if (month < 1 || month > 12) return 'Month must be between 01 and 12.';

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return 'This card has expired.';
      }
      return undefined;
    }

    case 'cvv': {
      const digits = stripNonDigits(values.cvv);
      const cardType = detectCardType(values.cardNumber);
      const expectedLen = getExpectedCvvLength(cardType);
      if (!digits) return 'CVV is required.';
      if (digits.length !== expectedLen) {
        return cardType === 'amex'
          ? 'Amex cards require a 4-digit CVV.'
          : 'Enter a 3-digit CVV.';
      }
      return undefined;
    }

    case 'amount': {
      const raw = values.amount.trim();
      if (!raw) return 'Amount is required.';
      const num = Number(raw);
      if (Number.isNaN(num) || !Number.isFinite(num)) {
        return 'Enter a valid number.';
      }
      if (num <= 0) return 'Amount must be greater than zero.';
      if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
        return 'Use at most 2 decimal places.';
      }
      return undefined;
    }
  }
}

export function validateForm(values: PaymentFormValues): PaymentFormErrors {
  const fields: PaymentFormField[] = [
    'cardholderName',
    'cardNumber',
    'expiry',
    'cvv',
    'amount',
  ];
  const errors: PaymentFormErrors = {};

  for (const field of fields) {
    const error = validateField(field, values);
    if (error) errors[field] = error;
  }

  return errors;
}

export function isFormValid(values: PaymentFormValues): boolean {
  return Object.keys(validateForm(values)).length === 0;
}
