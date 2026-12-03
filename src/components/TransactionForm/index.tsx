'use client';

import { Sheet, Spinner } from '@heroui/react';
import { useLocale, useTranslations } from 'next-intl';
import { type SubmitEvent, useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { HiArrowLeft } from 'react-icons/hi2';
import { Button } from '@/components/Button';
import { TransactionType } from '@/types/enums/transactionType';
import { DiscardTransactionDialog } from './components/DiscardTransactionDialog';
import { TransactionAmountStep } from './components/TransactionAmountStep';
import { TransactionDetailsFields } from './components/TransactionDetailsFields';
import { useTransactionDraft } from './hooks/useTransactionDraft';
import { useTransactionSubmit } from './hooks/useTransactionSubmit';
import { useTransactionForm } from './TransactionFormProvider';

const transactionTypeTranslationKeys: Record<TransactionType, string> = {
  [TransactionType.EXPENSE]: 'expense',
  [TransactionType.INCOME]: 'income',
  [TransactionType.TRANSFER]: 'transfer',
};

export const TransactionForm = () => {
  const t = useTranslations();
  const locale = useLocale();
  const { overlayState, clearForm } = useTransactionForm();
  const draft = useTransactionDraft();
  const { onValid, saveError, setSaveError } = useTransactionSubmit({
    form: draft.form,
    mode: draft.mode,
    setMode: draft.setMode,
    buildOneTimeDefaults: draft.defaults.buildOneTimeDefaults,
    resetForAnother: draft.resetForAnother,
  });
  const [discardOpen, setDiscardOpen] = useState(false);
  const { form, mode, step, setStep, calculator } = draft;
  const { isSubmitting } = form.formState;

  const canContinue = draft.accountsValid && calculator.result.value !== undefined;
  const amount = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: draft.selectedAccount?.currency ?? 'USD',
  }).format(form.getValues('amount'));
  const accountSummary = [draft.selectedAccount?.name, draft.destination?.name].filter(Boolean).join(' → ');
  const transactionSummary =
    draft.type === TransactionType.TRANSFER
      ? accountSummary
      : `${t(`Generics.${transactionTypeTranslationKeys[draft.type]}.singular`)} · ${accountSummary}`;

  const closeForm = () => {
    clearForm();
    overlayState.close();
  };

  const requestClose = (open: boolean) => {
    if (open || isSubmitting) {
      return;
    }

    if (draft.dirty) {
      setDiscardOpen(true);
    } else {
      closeForm();
    }
  };

  const isSaveAndAddAnother = (event: SubmitEvent<HTMLFormElement>) => {
    const nativeEvent = event.nativeEvent;

    if (!('submitter' in nativeEvent)) {
      return false;
    }

    const submitter = nativeEvent.submitter;
    return submitter instanceof HTMLButtonElement && submitter.value === 'add-another';
  };

  const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    if (isSubmitting) {
      event.preventDefault();
      return;
    }

    if (step === 'amount') {
      event.preventDefault();
      draft.continueToDetails();
      return;
    }

    if (!draft.accountsValid) {
      event.preventDefault();
      setStep('amount');
      return;
    }

    setSaveError('');
    const addAnother = isSaveAndAddAnother(event);
    void form.handleSubmit((data) => onValid(data, addAnother))(event);
  };

  const markTotalsTouched = () => {
    draft.touchedTotals.current = true;
  };

  return (
    <Sheet isOpen={overlayState.isOpen} onOpenChange={requestClose} isDismissable={!isSubmitting}>
      <Sheet.Backdrop variant="blur">
        <Sheet.Content className="mx-auto max-w-sm">
          <Sheet.Dialog>
            <Sheet.Handle />
            <Sheet.CloseTrigger isDisabled={isSubmitting} aria-label={t('AmountFlow.close')} />
            <Sheet.Header className="shrink-0">
              <div className="mb-2 flex items-center gap-2 pr-8">
                {step === 'details' && (
                  <Button
                    type="button"
                    variant="ghost"
                    isIconOnly
                    aria-label={t('AmountFlow.editAmount')}
                    isDisabled={isSubmitting}
                    onPress={() => setStep('amount')}
                  >
                    <HiArrowLeft />
                  </Button>
                )}
                <Sheet.Heading className="text-2xl font-semibold">
                  {step === 'amount' ? (
                    t(draft.isEditing ? 'AmountFlow.editTransaction' : 'AmountFlow.newTransaction')
                  ) : (
                    <>
                      <p className="text-md font-semibold break-all tabular-nums">{amount}</p>
                      <p className="text-muted text-sm wrap-break-word">{transactionSummary}</p>
                    </>
                  )}
                </Sheet.Heading>
              </div>
            </Sheet.Header>
            <FormProvider {...form}>
              <form noValidate className="flex min-h-0 flex-1 flex-col" onSubmit={handleFormSubmit}>
                <Sheet.Body className="flex min-h-0 flex-1 flex-col gap-4">
                  {step === 'amount' ? (
                    <TransactionAmountStep draft={draft} />
                  ) : (
                    <fieldset disabled={isSubmitting} className="flex min-w-0 flex-col gap-4">
                      <TransactionDetailsFields mode={mode} onTotalsChange={markTotalsTouched} />
                    </fieldset>
                  )}
                  {saveError && (
                    <p role="alert" className="text-danger text-sm">
                      {saveError}
                    </p>
                  )}
                </Sheet.Body>
                <Sheet.Footer className="shrink-0 flex-col items-stretch">
                  {step === 'amount' ? (
                    <Button
                      key="continue"
                      type="button"
                      variant="primary"
                      fullWidth
                      isDisabled={!canContinue}
                      onPress={draft.continueToDetails}
                    >
                      {t('AmountFlow.continue')} →
                    </Button>
                  ) : (
                    <>
                      {!draft.isEditing && (
                        <Button
                          key="save-and-add-another"
                          type="submit"
                          name="transactionFormAction"
                          value="add-another"
                          variant="secondary"
                          fullWidth
                          isDisabled={isSubmitting}
                        >
                          {t('AmountFlow.saveAndAddAnother')}
                        </Button>
                      )}
                      <Button
                        key="save"
                        type="submit"
                        name="transactionFormAction"
                        value="save"
                        variant="primary"
                        fullWidth
                        isDisabled={isSubmitting}
                      >
                        {isSubmitting && <Spinner size="sm" />}
                        {isSubmitting
                          ? t('Generics.saving')
                          : t(draft.isEditing ? 'Generics.edit' : 'AmountFlow.saveTransaction')}
                      </Button>
                    </>
                  )}
                </Sheet.Footer>
              </form>
            </FormProvider>
          </Sheet.Dialog>
        </Sheet.Content>
      </Sheet.Backdrop>
      <DiscardTransactionDialog open={discardOpen} onKeep={() => setDiscardOpen(false)} onDiscard={closeForm} />
    </Sheet>
  );
};
