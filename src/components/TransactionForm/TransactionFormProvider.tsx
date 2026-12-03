'use client';

import { useOverlayState, type UseOverlayStateReturn } from '@heroui/react';
import React, { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionMode } from '@/components/TransactionModeSelector';
import { RecurringTransactionResponse, TransactionResponse } from '@/types/dto';

interface TransactionFormContextProps {
  overlayState: UseOverlayStateReturn;
  showTransactionForm: (transaction?: TransactionResponse) => void;
  showRecurringTransactionForm: (recurrence?: RecurringTransactionResponse) => void;
  clearForm: () => void;
  formMode: TransactionMode;
  transactionFormData: TransactionResponse | undefined;
  recurringFormData: RecurringTransactionResponse | undefined;
}

const TransactionFormContext = createContext<TransactionFormContextProps | undefined>(undefined);

export const TransactionFormProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const overlayState = useOverlayState();
  const [transactionFormData, setTransactionFormData] = useState<TransactionResponse | undefined>();
  const [recurringFormData, setRecurringFormData] = useState<RecurringTransactionResponse | undefined>();
  const [formMode, setFormMode] = useState<TransactionMode>(TransactionMode.ONE_TIME);

  const showTransactionForm = useMemo(
    () => (transaction?: TransactionResponse) => {
      setFormMode(TransactionMode.ONE_TIME);
      setRecurringFormData(undefined);
      setTransactionFormData(transaction);
      overlayState.open();
    },
    [setTransactionFormData]
  );

  const showRecurringTransactionForm = useMemo(
    () => (recurrence?: RecurringTransactionResponse) => {
      setFormMode(TransactionMode.RECURRING);
      setTransactionFormData(undefined);
      setRecurringFormData(recurrence);
      overlayState.open();
    },
    [setRecurringFormData]
  );

  const clearForm = useMemo(
    () => () => {
      setTransactionFormData(undefined);
      setRecurringFormData(undefined);
      setFormMode(TransactionMode.ONE_TIME);
    },
    [setTransactionFormData, setRecurringFormData]
  );

  return (
    <TransactionFormContext.Provider
      value={{
        showTransactionForm,
        showRecurringTransactionForm,
        clearForm,
        formMode,
        transactionFormData,
        recurringFormData,
        overlayState,
      }}
    >
      {children}
      {overlayState.isOpen && <TransactionForm />}
    </TransactionFormContext.Provider>
  );
};

export const useTransactionForm = (): TransactionFormContextProps => {
  const context = useContext(TransactionFormContext);

  if (!context) {
    throw new Error('useTransactionForm must be used within a TransactionFormProvider');
  }

  return context;
};
