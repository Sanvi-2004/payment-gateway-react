import { useMemo, useState, type FormEvent } from 'react';
import type {
  Currency,
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormValues,
  PaymentTouchedFields,
} from '../types/payment';
import {
  detectCardType,
  formatCardNumber,
  formatExpiry,
  getCardTypeLabel,
  getExpectedCvvLength,
  stripNonDigits,
} from '../utils/card';
import { isFormValid, validateField } from '../utils/validation';
import { CardInput } from './CardInput';
import { CardPreview } from './CardPreview';

interface PaymentFormProps {
  onSubmit: (values: PaymentFormValues) => void;
  isSubmitting: boolean;
}

const INITIAL_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

export function PaymentForm({ onSubmit, isSubmitting }: PaymentFormProps) {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<PaymentFormErrors>({});
  const [touched, setTouched] = useState<PaymentTouchedFields>({});

  const cardType = useMemo(
    () => detectCardType(values.cardNumber),
    [values.cardNumber]
  );

  const cvvLength = getExpectedCvvLength(cardType);
  const formReady = useMemo(() => isFormValid(values), [values]);

  function updateField(field: PaymentFormField, rawValue: string) {
    let nextValue = rawValue;

    if (field === 'cardNumber') {
      nextValue = formatCardNumber(rawValue);
    } else if (field === 'expiry') {
      nextValue = formatExpiry(rawValue);
    } else if (field === 'cvv') {
      const nextCardType = detectCardType(values.cardNumber);
      nextValue = stripNonDigits(rawValue).slice(0, getExpectedCvvLength(nextCardType));
    }

    const nextValues: PaymentFormValues = {
      ...values,
      [field]: nextValue,
    };

    // Re-validate CVV when switching between Amex (4 digits) and other networks (3 digits).
    const nextErrors: PaymentFormErrors = {
      ...errors,
      [field]: validateField(field, nextValues),
    };
    if (field === 'cardNumber' && touched.cvv) {
      nextErrors.cvv = validateField('cvv', nextValues);
    }

    setValues(nextValues);
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(nextErrors);
  }

  function handleBlur(field: PaymentFormField) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, values),
    }));
  }

  function handleCurrencyChange(currency: Currency) {
    setValues((prev) => ({ ...prev, currency }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formReady || isSubmitting) return;
    onSubmit(values);
  }

  return (
    <div className="payment-grid">
      <div className="preview-column">
        <CardPreview
          cardholderName={values.cardholderName}
          cardNumber={values.cardNumber}
          expiry={values.expiry}
          cardType={cardType}
        />
        <p className="preview-note">
          Simulated gateway — no real charges are made. Outcomes: ~60% success,
          ~25% decline, ~15% timeout (6s client abort).
        </p>
      </div>

      <form className="payment-form" onSubmit={handleSubmit} noValidate>
        <div className="amount-row">
          <div className="field field--currency">
            <label className="field__label" htmlFor="currency">
              Currency
            </label>
            <select
              id="currency"
              className="field__input field__select"
              value={values.currency}
              onChange={(e) => handleCurrencyChange(e.target.value as Currency)}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>

          <CardInput
            id="amount"
            label="Amount"
            type="text"
            inputMode="decimal"
            placeholder="1500.00"
            value={values.amount}
            error={errors.amount}
            touched={touched.amount}
            onChange={(e) => updateField('amount', e.target.value)}
            onBlur={() => handleBlur('amount')}
          />
        </div>

        <CardInput
          id="cardholderName"
          label="Cardholder name"
          type="text"
          autoComplete="cc-name"
          placeholder="Aarav Sharma"
          value={values.cardholderName}
          error={errors.cardholderName}
          touched={touched.cardholderName}
          onChange={(e) => updateField('cardholderName', e.target.value)}
          onBlur={() => handleBlur('cardholderName')}
        />

        <CardInput
          id="cardNumber"
          label="Card number"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          value={values.cardNumber}
          error={errors.cardNumber}
          touched={touched.cardNumber}
          onChange={(e) => updateField('cardNumber', e.target.value)}
          onBlur={() => handleBlur('cardNumber')}
          rightAdornment={
            cardType !== 'unknown' ? (
              <span className={`card-badge card-badge--${cardType}`}>
                {getCardTypeLabel(cardType)}
              </span>
            ) : undefined
          }
        />

        <div className="split-row">
          <CardInput
            id="expiry"
            label="Expiry date (MM/YY)"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="08/29"
            value={values.expiry}
            error={errors.expiry}
            touched={touched.expiry}
            onChange={(e) => updateField('expiry', e.target.value)}
            onBlur={() => handleBlur('expiry')}
          />

          <CardInput
            id="cvv"
            label={`CVV (${cvvLength} digits)`}
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={cvvLength === 4 ? '1234' : '123'}
            value={values.cvv}
            error={errors.cvv}
            touched={touched.cvv}
            onChange={(e) => updateField('cvv', e.target.value)}
            onBlur={() => handleBlur('cvv')}
          />
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--full"
          disabled={!formReady || isSubmitting}
        >
          {isSubmitting
            ? 'Processing…'
            : values.amount && formReady
              ? `Pay ${values.currency} ${values.amount}`
              : 'Pay now'}
        </button>
      </form>
    </div>
  );
}
