import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PaymentStatus, Transaction } from '../types/payment';

export const MAX_PAYMENT_ATTEMPTS = 3;

interface PaymentStoreState {
  status: PaymentStatus;
  activeTransactionId: string | null;
  attemptCount: number;
  statusMessage: string | null;
  selectedTransactionId: string | null;
  history: Transaction[];

  startAttempt: (transaction: Omit<Transaction, 'status' | 'updatedAt' | 'createdAt'>) => void;
  resolveTransaction: (
    id: string,
    status: 'success' | 'failed' | 'timeout',
    message: string,
    reason?: string
  ) => void;
  resetFlow: () => void;
  setSelectedTransactionId: (id: string | null) => void;
  clearHistory: () => void;
}

export const usePaymentStore = create<PaymentStoreState>()(
  persist(
    (set) => ({
      status: 'idle',
      activeTransactionId: null,
      attemptCount: 0,
      statusMessage: null,
      selectedTransactionId: null,
      history: [],

      startAttempt: (tx) =>
        set((state) => {
          const now = new Date().toISOString();
          const existingIndex = state.history.findIndex((item) => item.id === tx.id);
          let nextHistory: Transaction[];

          if (existingIndex >= 0) {
            // Idempotent update: reuse existing row on retry instead of duplicating.
            nextHistory = state.history.map((item) =>
              item.id === tx.id
                ? {
                    ...item,
                    status: 'processing',
                    attempts: tx.attempts,
                    reason: undefined,
                    updatedAt: now,
                  }
                : item
            );
          } else {
            const newRecord: Transaction = {
              ...tx,
              status: 'processing',
              createdAt: now,
              updatedAt: now,
            };
            nextHistory = [newRecord, ...state.history];
          }

          return {
            status: 'processing',
            activeTransactionId: tx.id,
            attemptCount: tx.attempts,
            statusMessage: 'Contacting payment gateway…',
            history: nextHistory,
          };
        }),

      resolveTransaction: (id, status, message, reason) =>
        set((state) => {
          const now = new Date().toISOString();
          return {
            status,
            statusMessage: message,
            history: state.history.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status,
                    reason,
                    updatedAt: now,
                  }
                : item
            ),
          };
        }),

      resetFlow: () =>
        set({
          status: 'idle',
          activeTransactionId: null,
          attemptCount: 0,
          statusMessage: null,
        }),

      setSelectedTransactionId: (id) => set({ selectedTransactionId: id }),

      clearHistory: () => set({ history: [], selectedTransactionId: null }),
    }),
    {
      name: 'payflow-payment-history',
      // Only persist transaction history; lifecycle resets cleanly on page reload.
      partialize: (state) => ({ history: state.history }),
    }
  )
);
