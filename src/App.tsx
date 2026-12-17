import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionHistory } from './components/TransactionHistory';
import { TransactionModal } from './components/TransactionModal';
import { usePaymentFlow } from './hooks/usePaymentFlow';
import { usePaymentStore } from './store/usePaymentStore';

export default function App() {
  const {
    status,
    activeTransactionId,
    attemptCount,
    maxAttempts,
    statusMessage,
    canRetry,
    submitPayment,
    retryPayment,
    startNewPayment,
  } = usePaymentFlow();

  const history = usePaymentStore((s) => s.history);
  const selectedTransactionId = usePaymentStore((s) => s.selectedTransactionId);
  const setSelectedTransactionId = usePaymentStore((s) => s.setSelectedTransactionId);
  const clearHistory = usePaymentStore((s) => s.clearHistory);

  const activeTransaction = history.find((item) => item.id === activeTransactionId);
  const selectedTransaction = history.find(
    (item) => item.id === selectedTransactionId
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">P</span>
          <div>
            <h1>PayFlow Checkout</h1>
            <p>Simulated React &amp; TypeScript Payment Gateway</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <section className="checkout-card" aria-label="Payment checkout">
          {status === 'idle' ? (
            <PaymentForm
              onSubmit={submitPayment}
              isSubmitting={false}
            />
          ) : (
            <StatusScreen
              status={status}
              transaction={activeTransaction}
              attemptCount={attemptCount}
              maxAttempts={maxAttempts}
              message={statusMessage}
              canRetry={canRetry}
              onRetry={retryPayment}
              onNewPayment={startNewPayment}
            />
          )}
        </section>

        <TransactionHistory
          transactions={history}
          onSelect={setSelectedTransactionId}
          onClear={clearHistory}
        />
      </main>

      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransactionId(null)}
        />
      )}
    </div>
  );
}
