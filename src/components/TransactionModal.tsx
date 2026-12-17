import { useEffect, useRef } from 'react';
import type { Transaction } from '../types/payment';
import { getCardTypeLabel } from '../utils/card';
import { formatAmount, formatTimestamp } from '../utils/format';

interface TransactionModalProps {
  transaction: Transaction;
  onClose: () => void;
}

export function TransactionModal({
  transaction,
  onClose,
}: TransactionModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal__header">
          <h3 id="modal-title">Transaction details</h3>
          <button
            ref={closeButtonRef}
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            aria-label="Close transaction details"
          >
            Close
          </button>
        </div>

        <dl className="detail-list">
          <div>
            <dt>Transaction ID</dt>
            <dd>
              <code>{transaction.id}</code>
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`pill pill--${transaction.status}`}>
                {transaction.status}
              </span>
            </dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>{formatAmount(transaction.amount, transaction.currency)}</dd>
          </div>
          <div>
            <dt>Cardholder</dt>
            <dd>{transaction.cardholderName}</dd>
          </div>
          <div>
            <dt>Card</dt>
            <dd>
              {getCardTypeLabel(transaction.cardType)} ending in {transaction.last4}
            </dd>
          </div>
          <div>
            <dt>Attempts</dt>
            <dd>
              {transaction.attempts} of {transaction.maxAttempts}
            </dd>
          </div>
          {transaction.reason && (
            <div>
              <dt>Reason</dt>
              <dd>{transaction.reason}</dd>
            </div>
          )}
          <div>
            <dt>Created</dt>
            <dd>{formatTimestamp(transaction.createdAt)}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatTimestamp(transaction.updatedAt)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
