import { toast } from '@heroui/react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import React from 'react';
import { PendingTransactionActions } from '@/app/transactions/components/ProgrammedTransactionsSection/components/PendingTransactionActions';
import { useTransactionForm } from '@/components/TransactionForm/TransactionFormProvider';
import { confirmTransaction, deleteTransactionById, getTransactionById } from '@/lib/actions/transactions';

jest.mock('next-intl', () => ({
  useTranslations: (namespace?: string) => (key: string) => (namespace ? `${namespace}.${key}` : key),
}));

jest.mock('@/components', () => ({
  Button: jest.requireActual('@/components/Button').Button,
}));

jest.mock('@/components/TransactionForm/TransactionFormProvider', () => ({
  useTransactionForm: jest.fn(),
}));

jest.mock('@/lib/actions/transactions', () => ({
  confirmTransaction: jest.fn(),
  deleteTransactionById: jest.fn(),
  getTransactionById: jest.fn(),
}));

jest.mock('@heroui/react', () => {
  const actual = jest.requireActual('@heroui/react');
  return { ...actual, toast: { success: jest.fn(), danger: jest.fn() } };
});

const mockedUseTransactionForm = useTransactionForm as jest.Mock;
const mockedConfirmTransaction = confirmTransaction as jest.Mock;
const mockedDeleteTransactionById = deleteTransactionById as jest.Mock;
const mockedGetTransactionById = getTransactionById as jest.Mock;

describe('PendingTransactionActions', () => {
  beforeEach(() => {
    mockedConfirmTransaction.mockReset();
    mockedDeleteTransactionById.mockReset();
    mockedGetTransactionById.mockReset();
    (toast.danger as jest.Mock).mockReset();
    mockedUseTransactionForm.mockReturnValue({ showTransactionForm: jest.fn() });
  });

  it('loads the full transaction before opening the edit form', async () => {
    const showTransactionForm = jest.fn();
    const transaction = { id: 55, description: 'Rent' };
    mockedUseTransactionForm.mockReturnValue({ showTransactionForm });
    mockedGetTransactionById.mockResolvedValue(transaction);

    render(<PendingTransactionActions transactionId={55} onChanged={jest.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));

    await waitFor(() => expect(mockedGetTransactionById).toHaveBeenCalledWith(55));
    expect(showTransactionForm).toHaveBeenCalledWith(transaction);
  });

  it('confirms the transaction immediately and notifies the caller', async () => {
    const onChanged = jest.fn();
    mockedConfirmTransaction.mockResolvedValue({ id: 42 });

    render(<PendingTransactionActions transactionId={42} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole('button', { name: 'ProgrammedTransactions.actions.confirm' }));

    await waitFor(() => expect(mockedConfirmTransaction).toHaveBeenCalledWith(42));
    expect(onChanged).toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('shows an error when editing fails without opening the form', async () => {
    const showTransactionForm = jest.fn();
    mockedUseTransactionForm.mockReturnValue({ showTransactionForm });
    mockedGetTransactionById.mockRejectedValue(new Error('network down'));

    render(<PendingTransactionActions transactionId={55} onChanged={jest.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));

    await waitFor(() => expect(toast.danger).toHaveBeenCalledWith('network down'));
    expect(showTransactionForm).not.toHaveBeenCalled();
  });

  it('removes the transaction only after confirmation and uses programmed transaction copy', async () => {
    const onChanged = jest.fn();
    mockedDeleteTransactionById.mockResolvedValue({ success: true, message: 'deleted' });

    render(<PendingTransactionActions transactionId={7} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole('button', { name: 'ProgrammedTransactions.actions.remove' }));
    expect(mockedDeleteTransactionById).not.toHaveBeenCalled();

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText('ProgrammedTransactions.removeConfirm.title')).toBeInTheDocument();
    expect(within(dialog).getByText('ProgrammedTransactions.removeConfirm.body')).toBeInTheDocument();
    fireEvent.click(within(dialog).getAllByRole('button')[1]);

    await waitFor(() => expect(mockedDeleteTransactionById).toHaveBeenCalledWith(7));
    expect(onChanged).toHaveBeenCalled();
  });
});
