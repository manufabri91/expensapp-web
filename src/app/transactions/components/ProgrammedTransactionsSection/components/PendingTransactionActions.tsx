'use client';

import { AlertDialog, Spinner, toast } from '@heroui/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { HiCheck, HiPencil, HiTrash } from 'react-icons/hi2';
import { Button } from '@/components';
import { useTransactionForm } from '@/components/TransactionForm/TransactionFormProvider';
import { confirmTransaction, deleteTransactionById, getTransactionById } from '@/lib/actions/transactions';

interface PendingTransactionActionsProps {
  transactionId: number;
  onChanged: () => void;
}

export const PendingTransactionActions = ({ transactionId, onChanged }: PendingTransactionActionsProps) => {
  const translate = useTranslations('ProgrammedTransactions');
  const translateActions = useTranslations('ProgrammedTransactions.actions');
  const translateGenerics = useTranslations('Generics');
  const translateGlobal = useTranslations();
  const { showTransactionForm } = useTransactionForm();
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isConfirmingTransaction, setIsConfirmingTransaction] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isRemovingTransaction, setIsRemovingTransaction] = useState(false);

  const handleEdit = async () => {
    setIsEditLoading(true);

    try {
      const transaction = await getTransactionById(transactionId);
      showTransactionForm(transaction);
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : translateGlobal('TransactionForm.unexpectedError'));
    } finally {
      setIsEditLoading(false);
    }
  };

  const handleConfirmTransaction = async () => {
    setIsConfirmingTransaction(true);

    try {
      await confirmTransaction(transactionId);
      onChanged();
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : translateGlobal('TransactionForm.unexpectedError'));
    } finally {
      setIsConfirmingTransaction(false);
    }
  };

  const handleRemoveTransaction = async () => {
    setIsRemovingTransaction(true);

    try {
      await deleteTransactionById(transactionId);
      onChanged();
      setIsRemoveDialogOpen(false);
    } catch (error) {
      toast.danger(error instanceof Error ? error.message : translate('unexpectedError'));
    } finally {
      setIsRemovingTransaction(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="secondary" onPress={handleEdit} isDisabled={isEditLoading}>
        {isEditLoading ? <Spinner className="size-5" /> : <HiPencil className="size-5" />}
        <span className="hidden md:block">{translateGenerics('edit')}</span>
      </Button>
      <Button size="sm" variant="secondary" onPress={handleConfirmTransaction} isDisabled={isConfirmingTransaction}>
        {isConfirmingTransaction ? <Spinner className="size-5" /> : <HiCheck className="size-5" />}
        <span className="hidden md:block">{translateActions('confirm')}</span>
      </Button>
      <Button size="sm" variant="danger" onPress={() => setIsRemoveDialogOpen(true)}>
        <HiTrash className="size-5" />
        <span className="hidden md:block">{translateActions('remove')}</span>
      </Button>
      <AlertDialog.Backdrop isOpen={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <AlertDialog.Container>
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>{translate('removeConfirm.title')}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>{translate('removeConfirm.body')}</AlertDialog.Body>
            <AlertDialog.Footer>
              <Button variant="secondary" onPress={() => setIsRemoveDialogOpen(false)} isDisabled={isRemovingTransaction}>
                {translateGenerics('cancel')}
              </Button>
              <Button variant="danger" onPress={handleRemoveTransaction} isDisabled={isRemovingTransaction}>
                {isRemovingTransaction ? `${translateGenerics('deleting')}...` : translateActions('remove')}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </>
  );
};
