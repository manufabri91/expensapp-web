'use client';

import { isToday, parseISO } from 'date-fns';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Icon } from '@/components/Icon';
import { Money } from '@/components/Money';
import { UpcomingTransactionItem, UpcomingTransactionSourceType } from '@/types/dto';
import { Icon as IconName } from '@/types/enums/icon';
import { RecurrenceFrequency } from '@/types/enums/recurrenceFrequency';
import { formatScheduleDescription } from '@/utils/recurrenceSchedule';

interface UpcomingTransactionRowProps {
  item: UpcomingTransactionItem;
  currency: string;
}

export const UpcomingTransactionRow = ({ item, currency }: UpcomingTransactionRowProps) => {
  const translateUpcoming = useTranslations('Dashboard.summary.upcoming');
  const translateSchedule = useTranslations('RecurringTransactions');
  const formatter = useFormatter();
  const locale = useLocale();

  const dueDate = item.date ? parseISO(item.date) : null;

  let dueDateLabel: string;

  if (dueDate === null) {
    dueDateLabel = translateSchedule('ended');
  } else if (isToday(dueDate)) {
    dueDateLabel = translateUpcoming('dueToday');
  } else {
    dueDateLabel = translateUpcoming('dueOn', {
      date: formatter.dateTime(dueDate, { month: 'short', day: 'numeric' }),
    });
  }

  return (
    <div className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
      <div className="flex items-center gap-2">
        <Icon iconName={item.categoryIconName as IconName} color={item.categoryColor} className="size-6" />
        <div className="flex flex-col">
          <span className="font-medium">{item.description}</span>
          {item.sourceType === UpcomingTransactionSourceType.RECURRING && (
            <span className="text-muted text-xs">
              {formatScheduleDescription(
                {
                  // at this point, frequency is guaranteed to be non-null
                  frequency: item.frequency as RecurrenceFrequency,
                  intervalDays: item.intervalDays,
                  daysOfMonth: item.daysOfMonth ?? [],
                },
                translateSchedule,
                locale
              )}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-muted text-xs">{dueDateLabel}</span>
        <Money amount={item.signedAmount} currency={currency} locale={locale} />
      </div>
    </div>
  );
};
