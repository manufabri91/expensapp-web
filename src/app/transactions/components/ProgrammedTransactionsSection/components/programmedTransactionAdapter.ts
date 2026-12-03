import { RecurringTransactionResponse, UpcomingTransactionItem, UpcomingTransactionSourceType } from '@/types/dto';
import { Icon as IconName } from '@/types/enums/icon';
import { TransactionType } from '@/types/enums/transactionType';

export const ProgrammedTransactionRowKind = {
  RECURRENCE: 'recurrence',
  PENDING: 'pending',
  UNAVAILABLE_RECURRENCE: 'unavailable-recurrence',
} as const;

export type ProgrammedTransactionRowKind =
  (typeof ProgrammedTransactionRowKind)[keyof typeof ProgrammedTransactionRowKind];

type RecurrenceSchedule = Pick<RecurringTransactionResponse, 'frequency' | 'intervalDays' | 'daysOfMonth'>;

interface ProgrammedTransactionRowBase {
  id: string;
  description: string;
  categoryIconName: IconName;
  categoryColor?: string;
  schedule: RecurrenceSchedule | null;
  signedAmount: number;
  dueDate: string | null;
}

export type ProgrammedTransactionRow =
  | (ProgrammedTransactionRowBase & {
      kind: typeof ProgrammedTransactionRowKind.RECURRENCE;
      recurrence: RecurringTransactionResponse;
    })
  | (ProgrammedTransactionRowBase & {
      kind: typeof ProgrammedTransactionRowKind.PENDING;
      transactionId: number;
    })
  | (ProgrammedTransactionRowBase & {
      kind: typeof ProgrammedTransactionRowKind.UNAVAILABLE_RECURRENCE;
    });

const adaptRecurrence = (recurrence: RecurringTransactionResponse): ProgrammedTransactionRow => ({
  kind: ProgrammedTransactionRowKind.RECURRENCE,
  id: `RECURRING-${recurrence.id}`,
  description: recurrence.description,
  categoryIconName: recurrence.category.iconName,
  categoryColor: recurrence.category.color ?? undefined,
  schedule: recurrence,
  signedAmount: recurrence.type === TransactionType.INCOME ? recurrence.amount : -recurrence.amount,
  dueDate: recurrence.nextDueDate,
  recurrence,
});

const adaptSummaryItem = (item: UpcomingTransactionItem): ProgrammedTransactionRow => {
  let schedule: RecurrenceSchedule | null = null;

  if (item.sourceType === UpcomingTransactionSourceType.RECURRING && item.frequency !== null) {
    schedule = {
      frequency: item.frequency,
      intervalDays: item.intervalDays,
      daysOfMonth: item.daysOfMonth ?? [],
    };
  }

  const rowBase: ProgrammedTransactionRowBase = {
    id: `${item.sourceType}-${item.sourceId}`,
    description: item.description,
    categoryIconName: item.categoryIconName as IconName,
    categoryColor: item.categoryColor,
    schedule,
    signedAmount: item.signedAmount,
    dueDate: item.date,
  };

  if (item.sourceType === UpcomingTransactionSourceType.ONE_TIME) {
    return { ...rowBase, kind: ProgrammedTransactionRowKind.PENDING, transactionId: item.sourceId };
  }

  return { ...rowBase, kind: ProgrammedTransactionRowKind.UNAVAILABLE_RECURRENCE };
};

export const adaptProgrammedTransaction = (
  item: UpcomingTransactionItem,
  recurrence?: RecurringTransactionResponse
): ProgrammedTransactionRow => {
  if (recurrence !== undefined) {
    return adaptRecurrence(recurrence);
  }

  return adaptSummaryItem(item);
};
