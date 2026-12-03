import { render, screen } from '@testing-library/react';
import { startOfDay } from 'date-fns';
import { UpcomingTransactionSourceType } from '@/types/dto';
import { buildUpcomingTransactionItem } from '@/utils/testFixtures/buildUpcomingTransactionItem';
import { UpcomingTransactionRow } from '../UpcomingTransactionRow';

jest.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}::${JSON.stringify(values)}` : key,
  useLocale: () => 'en',
  useFormatter: () => ({ dateTime: (date: Date) => date.toISOString().slice(0, 10) }),
}));

describe('UpcomingTransactionRow', () => {
  it('renders the description and due date for a one-time transaction', () => {
    const item = buildUpcomingTransactionItem({
      sourceType: UpcomingTransactionSourceType.ONE_TIME,
      description: 'Coffee',
      date: startOfDay(new Date()).toISOString(),
      frequency: null,
      intervalDays: null,
      daysOfMonth: null,
    });

    render(<UpcomingTransactionRow item={item} currency="USD" />);

    expect(screen.getByText('Coffee')).toBeInTheDocument();
    expect(screen.getByText('dueToday')).toBeInTheDocument();
    expect(screen.queryByText(/schedule\./)).not.toBeInTheDocument();
  });

  it('renders the schedule description for a recurring transaction', () => {
    const item = buildUpcomingTransactionItem({
      sourceType: UpcomingTransactionSourceType.RECURRING,
      intervalDays: 45,
    });

    render(<UpcomingTransactionRow item={item} currency="USD" />);

    expect(screen.getByText(/schedule\.everyNDays::/)).toBeInTheDocument();
  });
});
