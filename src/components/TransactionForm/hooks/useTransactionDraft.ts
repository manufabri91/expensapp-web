import { zodResolver } from '@hookform/resolvers/zod';
import { isFuture } from 'date-fns';
import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Resolver, useForm, useWatch } from 'react-hook-form';
import { TransactionMode } from '@/components/TransactionModeSelector';
import { useAccounts } from '@/lib/providers/AccountsProvider';
import { oneTimeTransactionSchema, recurringTransactionSchema } from '@/schemas/transaction';
import { TransactionType } from '@/types/enums/transactionType';
import { useAmountCalculator } from './useAmountCalculator';
import { useTransactionDefaults } from './useTransactionDefaults';
import { useTransactionForm } from '../TransactionFormProvider';
import { TransactionFormValues } from '../types';

export const useTransactionDraft = () => {
  const locale = useLocale();
  const { transactionFormData, recurringFormData, formMode } = useTransactionForm();
  const { accounts } = useAccounts();
  const defaults = useTransactionDefaults(accounts[0]?.id);
  const [initialValues] = useState(() => {
    if (transactionFormData) {
      return defaults.buildOneTimeDefaultsFromTransaction(transactionFormData);
    }

    if (recurringFormData) {
      return defaults.buildRecurringDefaultsFromRecurrence(recurringFormData);
    }

    if (formMode === TransactionMode.RECURRING) {
      return defaults.buildRecurringDefaults();
    }

    return defaults.buildOneTimeDefaults();
  });
  const [mode, setMode] = useState<TransactionMode>(formMode);
  const [step, setStep] = useState<'amount' | 'details'>(() =>
    transactionFormData || recurringFormData ? 'details' : 'amount'
  );
  const [modeChanged, setModeChanged] = useState(false);
  const [currencyNotice, setCurrencyNotice] = useState('');
  const touchedTotals = useRef(Boolean(transactionFormData || recurringFormData));
  const calculator = useAmountCalculator(locale, initialValues.amount);
  const form = useForm<TransactionFormValues>({
    resolver: ((values, context, options) =>
      zodResolver(mode === TransactionMode.RECURRING ? recurringTransactionSchema : oneTimeTransactionSchema)(
        values as never,
        context,
        options as never
      )) as Resolver<TransactionFormValues>,
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: initialValues,
  });
  const [type, accountId, destinationId, eventDate] = useWatch({
    control: form.control,
    name: ['type', 'account', 'destinationAccount', 'eventDate'],
  });
  const isEditing = !!transactionFormData || !!recurringFormData;
  const selectedAccount = accounts.find((account) => account.id === accountId);
  const destination = accounts.find((account) => account.id === destinationId);
  useEffect(() => {
    if (mode === TransactionMode.ONE_TIME && !isEditing && !touchedTotals.current && eventDate) {
      form.setValue('excludeFromTotals', isFuture(eventDate));
    }
  }, [eventDate, mode, isEditing, form]);

  const changeMode = (next: TransactionMode) => {
    if (next === mode) {
      return;
    }

    setMode(next);
    setModeChanged(true);

    if (next === TransactionMode.RECURRING && type === TransactionType.TRANSFER) {
      changeType(TransactionType.EXPENSE);
    }
  };
  const changeType = (next: TransactionType) => {
    if (type === next) {
      return;
    }

    form.setValue('type', next, { shouldDirty: true });
    form.setValue('category', undefined, { shouldDirty: true });
    form.setValue('subcategory', undefined, { shouldDirty: true });
    form.setValue('destinationAccount', undefined, { shouldDirty: true });
  };
  const changeAccount = (next?: number) => {
    const currency = accounts.find((account) => account.id === next)?.currency;

    if (selectedAccount && currency && currency !== selectedAccount.currency) {
      calculator.reset(Number(calculator.state.entry));
      setCurrencyNotice(currency);
    }

    form.setValue('account', next, { shouldDirty: true });

    if (destinationId === next || (destination && destination.currency !== currency)) {
      form.setValue('destinationAccount', undefined, { shouldDirty: true });
    }
  };
  const accountsValid =
    !!selectedAccount &&
    (type !== TransactionType.TRANSFER ||
      (!!destination && destination.id !== selectedAccount.id && destination.currency === selectedAccount.currency));
  const continueToDetails = () => {
    if (!accountsValid || calculator.result.value === undefined) {
      return;
    }

    const amount = calculator.result.value;
    form.setValue('amount', amount, { shouldDirty: true });
    calculator.reset(amount);
    setStep('details');
  };
  const resetForAnother = () => {
    const currentValues = form.getValues();

    if (mode === TransactionMode.RECURRING) {
      const defaultsForAnother = defaults.buildRecurringDefaults();
      form.reset({
        ...defaultsForAnother,
        account: currentValues.account,
        startDate: currentValues.startDate ?? defaultsForAnother.startDate ?? new Date(),
      });
    } else {
      const defaultsForAnother = defaults.buildOneTimeDefaults();
      const eventDate = currentValues.eventDate ?? defaultsForAnother.eventDate ?? new Date();
      form.reset({
        ...defaultsForAnother,
        account: currentValues.account,
        eventDate,
        excludeFromTotals: isFuture(eventDate),
      });
    }

    calculator.reset();
    setStep('amount');
    setModeChanged(false);
    setCurrencyNotice('');
    touchedTotals.current = false;
  };
  const dirty =
    form.formState.isDirty ||
    modeChanged ||
    !calculator.state.replace ||
    !!calculator.state.operator ||
    Number(calculator.state.entry) !== form.getValues('amount');
  return {
    form,
    mode,
    setMode,
    step,
    setStep,
    isEditing,
    defaults,
    calculator,
    accounts,
    selectedAccount,
    destination,
    type,
    accountsValid,
    changeMode,
    changeType,
    changeAccount,
    continueToDetails,
    resetForAnother,
    dirty,
    currencyNotice,
    touchedTotals,
  };
};
export type TransactionDraft = ReturnType<typeof useTransactionDraft>;
