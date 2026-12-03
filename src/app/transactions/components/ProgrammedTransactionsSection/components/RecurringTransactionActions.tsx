'use client';

import { AlertDialog, Spinner, toast } from '@heroui/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { HiPause, HiPencil, HiPlay, HiTrash, HiXMark } from 'react-icons/hi2';
import { Button } from '@/components';
import { useTransactionForm } from '@/components/TransactionForm/TransactionFormProvider';
import {
  cancelRecurringTransaction,
  deleteRecurringTransactionById,
  pauseRecurringTransaction,
  resumeRecurringTransaction,
} from '@/lib/actions/recurringTransactions';
import { RecurringTransactionResponse } from '@/types/dto';
import { RecurrenceStatus } from '@/types/enums/recurrenceStatus';

type ConfirmationAction = 'cancel' | 'delete';

interface RecurringTransactionActionsProps {
  recurrence: RecurringTransactionResponse;
  onChanged: () => void;
}

export const RecurringTransactionActions = ({ recurrence, onChanged }: RecurringTransactionActionsProps) => {
  const translate = useTranslations('RecurringTransactions');
  const translateActions = useTranslations('RecurringTransactions.actions');
  const translateGenerics = useTranslations('Generics');
  const { showRecurringTransactionForm } = useTransactionForm();
  const [isPauseSubmitting, setIsPauseSubmitting] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState<ConfirmationAction | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const isPaused = recurrence.status === RecurrenceStatus.PAUSED;
  const PauseResumeIcon = isPaused ? HiPlay : HiPause;
  const confirmationDetails = {
    cancel: {
      label: translateActions('cancel'),
      title: translate('cancelConfirm.title'),
      body: translate('cancelConfirm.body'),
    },
    delete: {
      label: translateActions('delete'),
      title: translate('deleteConfirm.title'),
      body: translate('deleteConfirm.body'),
    },
  };
  const activeConfirmation = confirmationAction ? confirmationDetails[confirmationAction] : null;

  const handlePauseResume = async () => {
    setIsPauseSubmitting(true);

    try {
      if (isPaused) {
        await resumeRecurringTransaction(recurrence.id);
      } else {
        await pauseRecurringTransaction(recurrence.id);
      }

      onChanged();
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : translateGenerics('TransactionForm.unexpectedError'));
    } finally {
      setIsPauseSubmitting(false);
    }
  };

  const handleConfirm = async () => {
    if (confirmationAction === null) {
      return;
    }

    setIsConfirming(true);

    try {
      if (confirmationAction === 'cancel') {
        await cancelRecurringTransaction(recurrence.id);
      } else {
        await deleteRecurringTransactionById(recurrence.id);
      }

      onChanged();
      setConfirmationAction(null);
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : translate('unexpectedError'));
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <>
      <Button
        size="sm"
        variant="secondary"
        onPress={() => showRecurringTransactionForm(recurrence)}
      >
        <HiPencil className="size-5" />
        <span className="hidden md:block">{translateGenerics('edit')}</span>
      </Button>
      {recurrence.status !== RecurrenceStatus.CANCELLED && (
        <>
          <Button size="sm" variant="secondary" onPress={handlePauseResume} isDisabled={isPauseSubmitting}>
            {isPauseSubmitting ? <Spinner className="size-5" /> : <PauseResumeIcon className="size-5" />}
            <span className="hidden md:block">{translateActions(isPaused ? 'resume' : 'pause')}</span>
          </Button>
          <Button size="sm" variant="danger" onPress={() => setConfirmationAction('cancel')}>
            <HiXMark className="size-5" />
            <span className="hidden md:block">{translateActions('cancel')}</span>
          </Button>
        </>
      )}
      <Button size="sm" variant="danger" onPress={() => setConfirmationAction('delete')}>
        <HiTrash className="size-5" />
        <span className="hidden md:block">{translateActions('delete')}</span>
      </Button>
      <AlertDialog.Backdrop
        isOpen={confirmationAction !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setConfirmationAction(null);
          }
        }}
      >
        <AlertDialog.Container>
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>{activeConfirmation?.title}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>{activeConfirmation?.body}</AlertDialog.Body>
            <AlertDialog.Footer>
              <Button variant="secondary" onPress={() => setConfirmationAction(null)} isDisabled={isConfirming}>
                {translateGenerics('cancel')}
              </Button>
              <Button variant="danger" onPress={handleConfirm} isDisabled={isConfirming}>
                {isConfirming ? `${translateGenerics('deleting')}...` : activeConfirmation?.label}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </>
  );
};
