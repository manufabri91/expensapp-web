'use client';

import { createContext, ReactNode, useContext, useMemo } from 'react';
import { AccountResponse, RecurringTransactionResponse } from '@/types/dto';

export interface ProgrammedTransactionLookups {
  accountsById: Map<number, AccountResponse>;
  recurrencesById: Map<number, RecurringTransactionResponse>;
}

interface ProgrammedTransactionsLookupsProviderProps {
  accounts: AccountResponse[];
  children: ReactNode;
  recurrences?: RecurringTransactionResponse[];
}

const ProgrammedTransactionsLookupsContext = createContext<ProgrammedTransactionLookups | null>(null);

export const ProgrammedTransactionsLookupsProvider = ({
  accounts,
  children,
  recurrences,
}: ProgrammedTransactionsLookupsProviderProps) => {
  const accountsById = useMemo(() => new Map(accounts.map((account) => [account.id, account])), [accounts]);
  const recurrencesById = useMemo(
    () => new Map((recurrences ?? []).map((recurrence) => [recurrence.id, recurrence])),
    [recurrences]
  );
  const lookups = useMemo(() => ({ accountsById, recurrencesById }), [accountsById, recurrencesById]);

  return (
    <ProgrammedTransactionsLookupsContext.Provider value={lookups}>
      {children}
    </ProgrammedTransactionsLookupsContext.Provider>
  );
};

export const useProgrammedTransactionLookups = (): ProgrammedTransactionLookups => {
  const lookups = useContext(ProgrammedTransactionsLookupsContext);

  if (lookups === null) {
    throw new Error('useProgrammedTransactionLookups must be used within a ProgrammedTransactionsLookupsProvider');
  }

  return lookups;
};
