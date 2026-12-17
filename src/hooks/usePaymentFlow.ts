import { useCallback, useEffect, useRef } from 'react';
import { processPayment, RequestAbortedError } from '../services/mockGateway';
import {
  MAX_PAYMENT_ATTEMPTS,
  usePaymentStore,
} from '../store/usePaymentStore';
import type { PaymentFormValues, PaymentPayload } from '../types/payment';
import { detectCardType, stripNonDigits } from '../utils/card';

const REQUEST_TIMEOUT_MS = 6000;

function generateTransactionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function usePaymentFlow() {
  const abortControllerRef = useRef<AbortController | null>(null);
  const timeoutIdRef = useRef<number | null>(null);
  const lastPayloadRef = useRef<PaymentPayload | null>(null);

  const status = usePaymentStore((s) => s.status);
  const activeTransactionId = usePaymentStore((s) => s.activeTransactionId);
  const attemptCount = usePaymentStore((s) => s.attemptCount);
  const statusMessage = usePaymentStore((s) => s.statusMessage);
  const startAttempt = usePaymentStore((s) => s.startAttempt);
  const resolveTransaction = usePaymentStore((s) => s.resolveTransaction);
  const resetFlow = usePaymentStore((s) => s.resetFlow);

  const cleanupTimers = useCallback(() => {
    if (timeoutIdRef.current !== null) {
      window.clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupTimers();
    };
  }, [cleanupTimers]);

  const executeAttempt = useCallback(
    async (payload: PaymentPayload) => {
      // Prevent double submissions while a request is already in flight.
      if (usePaymentStore.getState().status === 'processing') {
        return;
      }

      const digits = stripNonDigits(payload.cardNumber);
      startAttempt({
        id: payload.transactionId,
        cardholderName: payload.cardholderName,
        last4: digits.slice(-4),
        cardType: payload.cardType,
        amount: payload.amount,
        currency: payload.currency,
        attempts: payload.attempt,
        maxAttempts: MAX_PAYMENT_ATTEMPTS,
      });

      const controller = new AbortController();
      abortControllerRef.current = controller;

      timeoutIdRef.current = window.setTimeout(() => {
        controller.abort();
      }, REQUEST_TIMEOUT_MS);

      try {
        const response = await processPayment(payload, controller.signal);

        if (response.ok) {
          resolveTransaction(
            payload.transactionId,
            'success',
            response.message
          );
        } else {
          resolveTransaction(
            payload.transactionId,
            'failed',
            response.message,
            response.reason ?? 'The bank declined this transaction.'
          );
        }
      } catch (error: unknown) {
        if (error instanceof RequestAbortedError || controller.signal.aborted) {
          resolveTransaction(
            payload.transactionId,
            'timeout',
            'The payment gateway took too long to respond.',
            'Request timed out after 6 seconds. No charge was confirmed.'
          );
        } else {
          // Network or unexpected error — never expose raw error objects.
          resolveTransaction(
            payload.transactionId,
            'failed',
            'We hit a connection problem while processing your payment.',
            'Network error. Please check your connection and try again.'
          );
        }
      } finally {
        if (timeoutIdRef.current !== null) {
          window.clearTimeout(timeoutIdRef.current);
          timeoutIdRef.current = null;
        }
        abortControllerRef.current = null;
      }
    },
    [resolveTransaction, startAttempt]
  );

  const submitPayment = useCallback(
    async (values: PaymentFormValues) => {
      const cardDigits = stripNonDigits(values.cardNumber);
      const payload: PaymentPayload = {
        transactionId: generateTransactionId(),
        cardholderName: values.cardholderName.trim(),
        cardNumber: cardDigits,
        cardType: detectCardType(cardDigits),
        expiry: values.expiry.trim(),
        cvv: stripNonDigits(values.cvv),
        amount: Number(values.amount),
        currency: values.currency,
        attempt: 1,
      };

      lastPayloadRef.current = payload;
      await executeAttempt(payload);
    },
    [executeAttempt]
  );

  const retryPayment = useCallback(async () => {
    const previous = lastPayloadRef.current;
    if (!previous) return;
    if (previous.attempt >= MAX_PAYMENT_ATTEMPTS) return;

    const retryPayload: PaymentPayload = {
      ...previous,
      attempt: previous.attempt + 1,
    };

    lastPayloadRef.current = retryPayload;
    await executeAttempt(retryPayload);
  }, [executeAttempt]);

  const startNewPayment = useCallback(() => {
    cleanupTimers();
    lastPayloadRef.current = null;
    resetFlow();
  }, [cleanupTimers, resetFlow]);

  const canRetry =
    (status === 'failed' || status === 'timeout') &&
    attemptCount < MAX_PAYMENT_ATTEMPTS;

  return {
    status,
    activeTransactionId,
    attemptCount,
    maxAttempts: MAX_PAYMENT_ATTEMPTS,
    statusMessage,
    canRetry,
    submitPayment,
    retryPayment,
    startNewPayment,
  };
}
