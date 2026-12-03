import { parseISO } from 'date-fns';
import { useCallback } from 'react';
import { SYSTEM_TRANSLATION_KEY } from '@/constants';
import { RecurringTransactionResponse, TransactionResponse } from '@/types/dto';
import { RecurrenceFrequency } from '@/types/enums/recurrenceFrequency';
import { TransactionType } from '@/types/enums/transactionType';
import { TransactionFormValues } from '../types';

const getTransactionAccountDefaults = (
  transaction: TransactionResponse
): Pick<TransactionFormValues, 'account' | 'destinationAccount'> => {
  if (transaction.type !== TransactionType.TRANSFER) {
    return { account: transaction.accountId, destinationAccount: undefined };
  }

  if (transaction.subcategory.name === SYSTEM_TRANSLATION_KEY.TRANSFER_IN_SUBCATEGORY) {
    return {
      account: transaction.linkedTransaction?.accountId,
      destinationAccount: transaction.accountId,
    };
  }

  return {
    account: transaction.accountId,
    destinationAccount: transaction.linkedTransaction?.accountId,
  };
};

const getDefaultScheduleValues = () => ({
  frequency: RecurrenceFrequency.INTERVAL_DAYS,
  intervalDays: 1,
  daysOfMonth: [],
  startDate: new Date(),
  endDate: new Date(),
  hasEndDate: false,
});

export const useTransactionDefaults = (accountId?: number) => {
  const buildOneTimeDefaults = useCallback(
    (): TransactionFormValues => ({
      id: undefined,
      amount: 0,
      type: TransactionType.EXPENSE,
      account: accountId,
      destinationAccount: undefined,
      category: undefined,
      subcategory: undefined,
      description: '',
      excludeFromTotals: false,
      eventDate: new Date(),
      ...getDefaultScheduleValues(),
    }),
    [accountId]
  );

  const buildRecurringDefaults = useCallback(
    (): TransactionFormValues => ({
      ...buildOneTimeDefaults(),
      eventDate: undefined,
    }),
    [buildOneTimeDefaults]
  );

  const buildOneTimeDefaultsFromTransaction = useCallback((transaction: TransactionResponse): TransactionFormValues => {
    const isTransfer = transaction.type === TransactionType.TRANSFER;
    const categoryDefaults = isTransfer
      ? { category: undefined, subcategory: undefined }
      : { category: transaction.category.id, subcategory: transaction.subcategory.id };

    return {
      id: transaction.id,
      amount: Number(Math.abs(transaction.amount).toFixed(2)),
      type: transaction.type,
      ...getTransactionAccountDefaults(transaction),
      ...categoryDefaults,
      description: transaction.description,
      excludeFromTotals: transaction.excludeFromTotals,
      eventDate: parseISO(transaction.eventDate),
      ...getDefaultScheduleValues(),
    };
  }, []);

  const buildRecurringDefaultsFromRecurrence = useCallback(
    (recurrence: RecurringTransactionResponse): TransactionFormValues => ({
      id: recurrence.id,
      amount: recurrence.amount,
      type: recurrence.type,
      account: recurrence.accountId,
      destinationAccount: undefined,
      category: recurrence.category.id,
      subcategory: recurrence.subcategory.id,
      description: recurrence.description,
      excludeFromTotals: recurrence.excludeFromTotals,
      eventDate: undefined,
      frequency: recurrence.frequency,
      intervalDays: recurrence.intervalDays ?? 1,
      daysOfMonth: recurrence.daysOfMonth ?? [],
      startDate: parseISO(recurrence.startDate),
      endDate: recurrence.endDate ? parseISO(recurrence.endDate) : new Date(),
      hasEndDate: !!recurrence.endDate,
    }),
    []
  );

  return {
    buildOneTimeDefaults,
    buildRecurringDefaults,
    buildOneTimeDefaultsFromTransaction,
    buildRecurringDefaultsFromRecurrence,
  };
};
