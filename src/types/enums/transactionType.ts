export const TransactionType = {
  EXPENSE: 'EXPENSE',
  INCOME: 'INCOME',
  TRANSFER: 'TRANSFER',
} as const;

export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType];
