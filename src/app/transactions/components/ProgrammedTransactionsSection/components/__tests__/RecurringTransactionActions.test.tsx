import { toast } from '@heroui/react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import React from 'react';
import { RecurringTransactionActions } from '@/app/transactions/components/ProgrammedTransactionsSection/components/RecurringTransactionActions';
import { useTransactionForm } from '@/components/TransactionForm/TransactionFormProvider';
import {
  cancelRecurringTransaction,
  deleteRecurringTransactionById,
  pauseRecurringTransaction,
  resumeRecurringTransaction,
} from '@/lib/actions/recurringTransactions';
import { RecurrenceStatus } from '@/types/enums/recurrenceStatus';
import { buildRecurrence } from '@/utils/testFixtures/buildRecurrence';

jest.mock('next-intl', () => ({
  useTranslations: (namespace?: string) => (key: string) => (namespace ? `${namespace}.${key}` : key),
}));

jest.mock('@/components', () => ({
  Button: jest.requireActual('@/components/Button').Button,
}));

jest.mock('@/components/TransactionForm/TransactionFormProvider', () => ({
  useTransactionForm: jest.fn(),
}));

jest.mock('@/lib/actions/recurringTransactions', () => ({
  cancelRecurringTransaction: jest.fn(),
  deleteRecurringTransactionById: jest.fn(),
  pauseRecurringTransaction: jest.fn(),
  resumeRecurringTransaction: jest.fn(),
}));

jest.mock('@heroui/react', () => {
  const actual = jest.requireActual('@heroui/react');
  return { ...actual, toast: { success: jest.fn(), danger: jest.fn() } };
});

const mockedUseTransactionForm = useTransactionForm as jest.Mock;
const mockedCancelRecurringTransaction = cancelRecurringTransaction as jest.Mock;
const mockedDeleteRecurringTransaction = deleteRecurringTransactionById as jest.Mock;
const mockedPauseRecurringTransaction = pauseRecurringTransaction as jest.Mock;
const mockedResumeRecurringTransaction = resumeRecurringTransaction as jest.Mock;

describe('RecurringTransactionActions', () => {
  beforeEach(() => {
    mockedCancelRecurringTransaction.mockReset();
    mockedDeleteRecurringTransaction.mockReset();
    mockedPauseRecurringTransaction.mockReset();
    mockedResumeRecurringTransaction.mockReset();
    (toast.danger as jest.Mock).mockReset();
    mockedUseTransactionForm.mockReturnValue({ showRecurringTransactionForm: jest.fn() });
  });

  it('opens the recurring form and pauses an active recurrence', async () => {
    const showRecurringTransactionForm = jest.fn();
    const onChanged = jest.fn();
    const recurrence = buildRecurrence({ status: RecurrenceStatus.ACTIVE });
    mockedUseTransactionForm.mockReturnValue({ showRecurringTransactionForm });
    mockedPauseRecurringTransaction.mockResolvedValue(undefined);

    render(<RecurringTransactionActions recurrence={recurrence} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    fireEvent.click(screen.getByRole('button', { name: /pause/i }));

    await waitFor(() => expect(mockedPauseRecurringTransaction).toHaveBeenCalledWith(recurrence.id));
    expect(showRecurringTransactionForm).toHaveBeenCalledWith(recurrence);
    expect(onChanged).toHaveBeenCalled();
  });

  it('resumes a paused recurrence', async () => {
    const recurrence = buildRecurrence({ status: RecurrenceStatus.PAUSED });
    const onChanged = jest.fn();
    mockedResumeRecurringTransaction.mockResolvedValue(undefined);

    render(<RecurringTransactionActions recurrence={recurrence} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole('button', { name: /resume/i }));

    await waitFor(() => expect(mockedResumeRecurringTransaction).toHaveBeenCalledWith(recurrence.id));
    expect(onChanged).toHaveBeenCalled();
  });

  it('cancels the recurrence only after confirmation', async () => {
    const recurrence = buildRecurrence({ status: RecurrenceStatus.ACTIVE });
    const onChanged = jest.fn();
    mockedCancelRecurringTransaction.mockResolvedValue(undefined);

    render(<RecurringTransactionActions recurrence={recurrence} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole('button', { name: 'RecurringTransactions.actions.cancel' }));
    expect(mockedCancelRecurringTransaction).not.toHaveBeenCalled();

    const dialog = await screen.findByRole('alertdialog');
    fireEvent.click(within(dialog).getAllByRole('button')[1]);

    await waitFor(() => expect(mockedCancelRecurringTransaction).toHaveBeenCalledWith(recurrence.id));
    expect(onChanged).toHaveBeenCalled();
  });

  it('deletes the recurrence only after confirmation and keeps the dialog open on failure', async () => {
    const recurrence = buildRecurrence({ status: RecurrenceStatus.CANCELLED });
    mockedDeleteRecurringTransaction.mockRejectedValue(new Error('network down'));

    render(<RecurringTransactionActions recurrence={recurrence} onChanged={jest.fn()} />);
    expect(screen.queryByRole('button', { name: /pause|resume/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'RecurringTransactions.actions.cancel' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'RecurringTransactions.actions.delete' }));

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText('RecurringTransactions.deleteConfirm.title')).toBeInTheDocument();
    fireEvent.click(within(dialog).getAllByRole('button')[1]);

    await waitFor(() => expect(toast.danger).toHaveBeenCalledWith('network down'));
    expect(mockedDeleteRecurringTransaction).toHaveBeenCalledWith(recurrence.id);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });
});
