import { useEffect, useRef } from 'react';
import type { PaymentStatus, Transaction } from '../types/payment';
import { formatAmount, shortenId } from '../utils/format';

interface StatusScreenProps {
  status: Exclude<PaymentStatus, 'idle'>;
  transaction?: Transaction;
  attemptCount: number;
  maxAttempts: number;
  message: string | null;
  canRetry: boolean;
  onRetry: () => void;
  onNewPayment: () => void;
}

export function StatusScreen({
  status,
  transaction,
  attemptCount,
  maxAttempts,
  message,
  canRetry,
  onRetry,
  onNewPayment,
}: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the status heading on state transition for keyboard/screen reader users.
  useEffect(() => {
    headingRef.current?.focus();
  }, [status]);

  const isExhausted =
    (status === 'failed' || status === 'timeout') && attemptCount >= maxAttempts;

  return (
    <section
      className={`status-screen status-screen--${status}`}
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="status-icon" aria-hidden="true">
        {status === 'processing' && <span className="spinner" />}
        {status === 'success' && '✓'}
        {status === 'failed' && '✕'}
        {status === 'timeout' && '⏱'}
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="status-title">
        {status === 'processing' && 'Processing payment…'}
        {status === 'success' && 'Payment successful'}
        {status === 'failed' && 'Payment failed'}
        {status === 'timeout' && 'Request timed out'}
      </h2>

      <p className="status-subtitle">
        {status === 'processing' &&
          'Please keep this tab open while we confirm your transaction.'}
        {status !== 'processing' &&
          (message ?? 'Your transaction status has been updated.')}
      </p>

      {transaction?.reason && status !== 'success' && status !== 'processing' && (
        <p className="status-reason">{transaction.reason}</p>
      )}

      {transaction && (
        <dl className="status-details">
          <div>
            <dt>Transaction ID</dt>
            <dd title={transaction.id}>
              <code>{shortenId(transaction.id)}</code>
            </dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>{formatAmount(transaction.amount, transaction.currency)}</dd>
          </div>
          <div>
            <dt>Attempt</dt>
            <dd>
              Attempt {attemptCount} of {maxAttempts}
            </dd>
          </div>
        </dl>
      )}

      {isExhausted && (
        <p className="status-final-warning" role="alert">
          Maximum of {maxAttempts} attempts reached for this transaction. Retry is
          disabled — please start a new payment or use a different card.
        </p>
      )}

      {status !== 'processing' && (
        <div className="status-actions">
          {(status === 'failed' || status === 'timeout') && (
            <button
              type="button"
              className="btn btn--primary"
              disabled={!canRetry}
              onClick={onRetry}
            >
              {canRetry
                ? `Retry payment (Attempt ${attemptCount + 1} of ${maxAttempts})`
                : 'Retry limit reached'}
            </button>
          )}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onNewPayment}
          >
            Start new payment
          </button>
        </div>
      )}
    </section>
  );
}
