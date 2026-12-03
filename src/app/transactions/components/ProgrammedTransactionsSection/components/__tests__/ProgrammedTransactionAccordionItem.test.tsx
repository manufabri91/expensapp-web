import { render, screen } from '@testing-library/react';
import { startOfDay } from 'date-fns';
import React from 'react';
import { RecurringTransactionResponse, UpcomingTransactionItem, UpcomingTransactionSourceType } from '@/types/dto';
import { RecurrenceStatus } from '@/types/enums/recurrenceStatus';
import { TransactionType } from '@/types/enums/transactionType';
import { buildRecurrence } from '@/utils/testFixtures/buildRecurrence';
import { buildUpcomingTransactionItem } from '@/utils/testFixtures/buildUpcomingTransactionItem';
import { ProgrammedTransactionsLookupsProvider } from '../../ProgrammedTransactionsLookupsContext';
import { ProgrammedTransactionAccordionItem } from '../ProgrammedTransactionAccordionItem';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}::${JSON.stringify(values)}` : key,
  useLocale: () => 'en',
  useFormatter: () => ({ dateTime: (date: Date) => date.toISOString().slice(0, 10) }),
}));

jest.mock('use-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

jest.mock('@/components', () => ({
  Icon: () => null,
  Money: ({ amount }: { amount: number }) => <span>{amount}</span>,
  TypeBadge: ({ type }: { type: TransactionType }) => <span>{type}</span>,
}));

jest.mock('../PendingTransactionActions', () => ({
  PendingTransactionActions: () => <button>pending-actions</button>,
}));
jest.mock('../RecurringTransactionActions', () => ({
  RecurringTransactionActions: () => <button>recurrence-actions</button>,
}));

const renderProgrammedTransaction = (
  item: UpcomingTransactionItem,
  recurrences: RecurringTransactionResponse[] = []
) => {
  return render(
    <ProgrammedTransactionsLookupsProvider
      accounts={[{ id: item.accountId, name: 'Checking', currency: 'USD', accountBalance: 0, initialBalance: 0 }]}
      recurrences={recurrences}
    >
      <ProgrammedTransactionAccordionItem item={item} onChanged={jest.fn()} />
    </ProgrammedTransactionsLookupsProvider>
  );
};

describe('ProgrammedTransactionAccordionItem', () => {
  it('renders a one-time transaction with its actions and no recurrence schedule', () => {
    const item = buildUpcomingTransactionItem({
      sourceType: UpcomingTransactionSourceType.ONE_TIME,
      description: 'Coffee',
      date: startOfDay(new Date()).toISOString(),
      frequency: null,
      intervalDays: null,
      daysOfMonth: null,
    });

    renderProgrammedTransaction(item);

    expect(screen.getByText('Coffee')).toBeInTheDocument();
    expect(screen.getByText('dueToday')).toBeInTheDocument();
    expect(screen.queryByText('noEndDate')).not.toBeInTheDocument();
    expect(screen.queryByText(/schedule\./)).not.toBeInTheDocument();
    expect(screen.getByText('pending-actions')).toBeInTheDocument();
  });

  it('renders a recurring summary item without actions when its recurrence is unavailable', () => {
    const item = buildUpcomingTransactionItem({
      sourceType: UpcomingTransactionSourceType.RECURRING,
      description: 'Orphan recurrence',
    });

    renderProgrammedTransaction(item);

    expect(screen.getByText('Orphan recurrence')).toBeInTheDocument();
    expect(screen.getByText(/schedule\.everyNDays/)).toBeInTheDocument();
    expect(screen.queryByText('pending-actions')).not.toBeInTheDocument();
    expect(screen.queryByText('recurrence-actions')).not.toBeInTheDocument();
  });

  it('renders a full recurrence with status, end-date details, and recurrence actions', () => {
    const recurrence = buildRecurrence({
      type: TransactionType.INCOME,
      status: RecurrenceStatus.ACTIVE,
      nextDueDate: startOfDay(new Date()).toISOString(),
    });
    const item = buildUpcomingTransactionItem({ sourceId: recurrence.id });

    renderProgrammedTransaction(item, [recurrence]);

    expect(screen.getByText('Streaming subscription')).toBeInTheDocument();
    expect(screen.getByText('status.ACTIVE')).toBeInTheDocument();
    expect(screen.getByText('noEndDate')).toBeInTheDocument();
    expect(screen.getByText('dueToday')).toBeInTheDocument();
    expect(screen.getByText('recurrence-actions')).toBeInTheDocument();
  });
});
