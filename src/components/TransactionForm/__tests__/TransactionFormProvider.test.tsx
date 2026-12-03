import { fireEvent, render, screen } from '@testing-library/react';
import { TransactionMode } from '@/components/TransactionModeSelector';
import { TransactionFormProvider, useTransactionForm } from '../TransactionFormProvider';

jest.mock('@/components/TransactionForm', () => ({
  TransactionForm: () => <div data-testid="transaction-form" />,
}));
const Controls = () => {
  const form = useTransactionForm();
  return (
    <>
      <output>{`${form.formMode}:${form.overlayState.isOpen}`}</output>
      <button onClick={() => form.showTransactionForm()}>New</button>
      <button onClick={() => form.showRecurringTransactionForm()}>Recurring</button>
      <button onClick={() => form.clearForm()}>Clear</button>
      <button onClick={() => form.overlayState.close()}>Close</button>
    </>
  );
};

describe('transaction form provider', () => {
  it('opens each creation mode and resets to one-time mode when cleared', () => {
    render(
      <TransactionFormProvider>
        <Controls />
      </TransactionFormProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'New' }));
    expect(screen.getByRole('status')).toHaveTextContent(`${TransactionMode.ONE_TIME}:true`);
    fireEvent.click(screen.getByRole('button', { name: 'Recurring' }));
    expect(screen.getByRole('status')).toHaveTextContent(`${TransactionMode.RECURRING}:true`);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('status')).toHaveTextContent(`${TransactionMode.ONE_TIME}:true`);
  });

  it('mounts the form only while open so each opening starts a fresh session', () => {
    render(
      <TransactionFormProvider>
        <Controls />
      </TransactionFormProvider>
    );

    expect(screen.queryByTestId('transaction-form')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'New' }));
    expect(screen.getByTestId('transaction-form')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByTestId('transaction-form')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'New' }));
    expect(screen.getByTestId('transaction-form')).toBeInTheDocument();
  });
});
