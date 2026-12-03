import { toast } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { useSWRConfig } from 'swr';
import { TransactionMode } from '@/components/TransactionModeSelector';
import { getRecentTransactionsCacheKey } from '@/components/TransactionsTable/useInfiniteTransactions';
import { createRecurringTransaction, editRecurringTransaction } from '@/lib/actions/recurringTransactions';
import { createTransaction, editTransaction } from '@/lib/actions/transactions';
import { useTransactionsFilters } from '@/lib/providers/TransactionFiltersProvider';
import { RecurringTransactionRequest, TransactionRequest, TransactionResponse } from '@/types/dto';
import { PagedResponse } from '@/types/dto/pageable';
import { useTransactionForm } from '../TransactionFormProvider';
import { TransactionFormValues } from '../types';

export const useTransactionSubmit = ({
  form,
  mode,
  setMode,
  buildOneTimeDefaults,
  resetForAnother,
}: {
  form: UseFormReturn<TransactionFormValues>;
  mode: TransactionMode;
  setMode: (mode: TransactionMode) => void;
  buildOneTimeDefaults: () => TransactionFormValues;
  resetForAnother: () => void;
}) => {
  const { mutate } = useSWRConfig();
  const t = useTranslations();
  const router = useRouter();
  const { filters } = useTransactionsFilters();
  const { overlayState, clearForm, transactionFormData, recurringFormData } = useTransactionForm();
  const [saveError, setSaveError] = useState('');
  const { reset } = form;

  const revalidateTransactions = () =>
    mutate((key) => typeof key === 'string' && key.startsWith('/api/transaction'), undefined, { revalidate: true });

  const revalidateRecurringTransactions = () =>
    mutate((key) => typeof key === 'string' && key.startsWith('/api/recurring-transaction'), undefined, {
      revalidate: true,
    });

  const insertIntoRecentTransactions = (transaction: TransactionResponse) => {
    mutate<PagedResponse<TransactionResponse>[]>(
      getRecentTransactionsCacheKey(filters),
      (pages) => {
        if (!pages || pages.length === 0) {
          return pages;
        }

        const [firstPage, ...rest] = pages;
        return [
          { ...firstPage, content: [transaction, ...firstPage.content], totalElements: firstPage.totalElements + 1 },
          ...rest,
        ];
      },
      { revalidate: true }
    );
  };

  const updateRecentTransactions = (transaction: TransactionResponse) => {
    mutate<PagedResponse<TransactionResponse>[]>(
      getRecentTransactionsCacheKey(filters),
      (pages) =>
        pages?.map((page) => ({
          ...page,
          content: page.content.map((item) => (item.id === transaction.id ? transaction : item)),
        })),
      { revalidate: true }
    );
  };

  const finishSuccessfully = (message: string, revalidate: () => void, addAnother = false) => {
    toast.success(message);

    if (addAnother) {
      resetForAnother();
    } else {
      clearForm();
      reset(buildOneTimeDefaults());
      setMode(TransactionMode.ONE_TIME);
    }

    revalidate();
    router.refresh();

    if (!addAnother) {
      overlayState.close();
    }
  };

  const saveRecurringTransaction = async (rawData: TransactionFormValues, addAnother: boolean) => {
    const data = rawData as unknown as RecurringTransactionRequest;

    if (!recurringFormData) {
      const created = await createRecurringTransaction(data);
      finishSuccessfully(
        t('TransactionForm.recurringCreatedSuccess', { id: created.id }),
        () => {
          revalidateRecurringTransactions();
          revalidateTransactions();
        },
        addAnother
      );
      return;
    }

    const updated = await editRecurringTransaction({ ...data, id: recurringFormData.id });
    finishSuccessfully(
      t('TransactionForm.recurringEditedSuccess', { id: updated.id }),
      revalidateRecurringTransactions
    );
  };

  const saveOneTimeTransaction = async (rawData: TransactionFormValues, addAnother: boolean) => {
    const data = rawData as unknown as TransactionRequest;

    if (!transactionFormData) {
      const created = await createTransaction(data);
      finishSuccessfully(t('TransactionForm.createdSuccess', { id: created.id }), revalidateTransactions, addAnother);
      insertIntoRecentTransactions(created);
      return;
    }

    const updated = await editTransaction({ ...data, id: transactionFormData.id });
    finishSuccessfully(t('TransactionForm.editedSuccess', { id: updated.id }), revalidateTransactions);
    updateRecentTransactions(updated);
  };

  const onValid = async (rawData: TransactionFormValues, addAnother: boolean) => {
    try {
      if (mode === TransactionMode.RECURRING) {
        await saveRecurringTransaction(rawData, addAnother);
        return;
      }

      await saveOneTimeTransaction(rawData, addAnother);
    } catch (error) {
      const message = error instanceof Error ? error.message : t('TransactionForm.unexpectedError');
      setSaveError(message);
      toast.danger(message);
    }
  };

  return { onValid, saveError, setSaveError };
};
