import type { Transaction } from '../types/payment';
import { formatAmount, formatTimestamp, shortenId } from '../utils/format';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelect: (id: string) => void;
  onClear: () => void;
}

export function TransactionHistory({
  transactions,
  onSelect,
  onClear,
}: TransactionHistoryProps) {
  return (
    <section className="history-card" aria-labelledby="history-heading">
      <div className="history-header">
        <div>
          <h2 id="history-heading">Transaction history</h2>
          <p className="history-subtitle">
            Stored locally in your browser. Click any row for full details.
          </p>
        </div>
        {transactions.length > 0 && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClear}
          >
            Clear history
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <p className="history-empty">
          No transactions yet. Submit a payment above to populate your history.
        </p>
      ) : (
        <div className="history-list" role="list">
          {transactions.map((tx) => (
            <button
              key={tx.id}
              type="button"
              className="history-item"
              onClick={() => onSelect(tx.id)}
            >
              <div className="history-item__main">
                <code className="history-item__id">{shortenId(tx.id)}</code>
                <span className={`pill pill--${tx.status}`}>{tx.status}</span>
              </div>
              <div className="history-item__meta">
                <strong>{formatAmount(tx.amount, tx.currency)}</strong>
                <span className="history-item__time">
                  {formatTimestamp(tx.updatedAt)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
