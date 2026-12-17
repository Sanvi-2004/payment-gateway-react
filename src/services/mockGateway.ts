import type { GatewayResponse, PaymentPayload } from '../types/payment';

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by issuing bank',
  'Security check failed — please verify card details',
  'Transaction limit exceeded',
];

const NORMAL_DELAY_MS = 2000;
const TIMEOUT_DELAY_MS = 8000;

/**
 * Custom error thrown when the caller aborts a request via AbortController.
 */
export class RequestAbortedError extends Error {
  constructor(message = 'The request timed out before the gateway responded.') {
    super(message);
    this.name = 'RequestAbortedError';
  }
}

/**
 * Simulates a payment gateway API call.
 * - ~60% Success (resolves after ~2s)
 * - ~25% Failed with reason (resolves after ~2s with ok: false)
 * - ~15% Delayed response (resolves after 8s so a 6s client AbortController cancels it)
 */
export function processPayment(
  payload: PaymentPayload,
  signal: AbortSignal
): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new RequestAbortedError());
      return;
    }

    const roll = Math.random();
    const isTimeoutScenario = roll >= 0.85;
    const isFailureScenario = roll >= 0.6 && roll < 0.85;
    const delayMs = isTimeoutScenario ? TIMEOUT_DELAY_MS : NORMAL_DELAY_MS;

    const timerId = window.setTimeout(() => {
      signal.removeEventListener('abort', handleAbort);

      if (isFailureScenario) {
        const reason =
          FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];
        resolve({
          ok: false,
          transactionId: payload.transactionId,
          status: 'failed',
          message: 'Payment could not be completed.',
          reason,
          processedAt: new Date().toISOString(),
        });
        return;
      }

      resolve({
        ok: true,
        transactionId: payload.transactionId,
        status: 'success',
        message: 'Payment authorized successfully.',
        processedAt: new Date().toISOString(),
      });
    }, delayMs);

    function handleAbort(): void {
      window.clearTimeout(timerId);
      signal.removeEventListener('abort', handleAbort);
      reject(new RequestAbortedError());
    }

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}
