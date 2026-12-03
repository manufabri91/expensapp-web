import { UpcomingTransactionSourceType } from '@/types/dto';
import { RecurrenceStatus } from '@/types/enums/recurrenceStatus';
import { TransactionType } from '@/types/enums/transactionType';
import { buildRecurrence } from '@/utils/testFixtures/buildRecurrence';
import { buildUpcomingTransactionItem } from '@/utils/testFixtures/buildUpcomingTransactionItem';
import { adaptProgrammedTransaction, ProgrammedTransactionRowKind } from '../programmedTransactionAdapter';

describe('adaptProgrammedTransaction', () => {
  it('adapts a full recurrence into the shared row shape while preserving its action data', () => {
    const recurrence = buildRecurrence({
      type: TransactionType.INCOME,
      status: RecurrenceStatus.ACTIVE,
      nextDueDate: '2024-06-15T00:00:00.000Z',
    });
    const item = buildUpcomingTransactionItem({ sourceId: recurrence.id });

    const row = adaptProgrammedTransaction(item, recurrence);

    expect(row).toMatchObject({
      kind: ProgrammedTransactionRowKind.RECURRENCE,
      id: 'RECURRING-1',
      description: recurrence.description,
      categoryIconName: recurrence.category.iconName,
      categoryColor: recurrence.category.color,
      schedule: recurrence,
      signedAmount: recurrence.amount,
      dueDate: recurrence.nextDueDate,
      recurrence,
    });
  });

  it('adapts a one-time summary item with its pending transaction action identifier', () => {
    const item = buildUpcomingTransactionItem({
      sourceType: UpcomingTransactionSourceType.ONE_TIME,
      sourceId: 12,
      frequency: null,
      intervalDays: null,
      daysOfMonth: null,
    });

    const row = adaptProgrammedTransaction(item);

    expect(row).toMatchObject({
      kind: ProgrammedTransactionRowKind.PENDING,
      id: 'ONE_TIME-12',
      transactionId: 12,
      schedule: null,
      signedAmount: item.signedAmount,
      dueDate: item.date,
    });
  });

  it('adapts a recurring summary without recurrence details and retains its schedule without actions', () => {
    const item = buildUpcomingTransactionItem({ sourceId: 24 });

    const row = adaptProgrammedTransaction(item);

    expect(row).toMatchObject({
      kind: ProgrammedTransactionRowKind.UNAVAILABLE_RECURRENCE,
      id: 'RECURRING-24',
      schedule: {
        frequency: item.frequency,
        intervalDays: item.intervalDays,
        daysOfMonth: item.daysOfMonth,
      },
    });
  });
});
