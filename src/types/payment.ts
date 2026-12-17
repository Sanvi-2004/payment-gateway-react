export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type Currency = 'INR' | 'USD';

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

export type PaymentFormField =
  | 'cardholderName'
  | 'cardNumber'
  | 'expiry'
  | 'cvv'
  | 'amount';

export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type PaymentFormErrors = Partial<Record<PaymentFormField, string>>;

export type PaymentTouchedFields = Partial<Record<PaymentFormField, boolean>>;

export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  cardType: CardType;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

export interface GatewayResponse {
  ok: boolean;
  transactionId: string;
  status: 'success' | 'failed';
  message: string;
  reason?: string;
  processedAt: string;
}

export interface Transaction {
  id: string;
  cardholderName: string;
  last4: string;
  cardType: CardType;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle'>;
  attempts: number;
  maxAttempts: number;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}
